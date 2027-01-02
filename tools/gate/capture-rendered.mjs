#!/usr/bin/env node
// Reference capture for the rendered snapshot family, under
// the contract in rendered-contract.md (see its capture
// section for the invocation and the discovery order).
import { spawn } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { sha256Hex } from "./common.mjs";

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// Candidate browsers in preference order: a named binary, the
// headless shells, then full builds and system paths. Launch
// tries each until one announces a DevTools socket.
function findBrowsers() {
  const candidates = [];
  for (const env of ["CHROMIUM_PATH", "CHROME_PATH"]) {
    if (process.env[env]) candidates.push(process.env[env]);
  }
  const cache = path.join(os.homedir(), ".cache", "ms-playwright");
  if (fs.existsSync(cache)) {
    const dirs = fs.readdirSync(cache).sort().reverse();
    for (const d of dirs) {
      candidates.push(
        path.join(cache, d, "chrome-headless-shell-linux64", "chrome-headless-shell"),
      );
    }
    for (const d of dirs) {
      candidates.push(path.join(cache, d, "chrome-linux", "chrome"));
    }
  }
  candidates.push(
    "/opt/meta-chromium/chrome", // portability-exception: /opt/meta-chromium/chrome — a browser discovery candidate; system install locations are the mechanism
    "/usr/bin/chromium", // portability-exception: /usr/bin/chromium — a browser discovery candidate; system install locations are the mechanism
    "/usr/bin/chromium-browser", // portability-exception: /usr/bin/chromium-browser — a browser discovery candidate; system install locations are the mechanism
    "/usr/bin/google-chrome", // portability-exception: /usr/bin/google-chrome — a browser discovery candidate; system install locations are the mechanism
  );
  return [...new Set(candidates)].filter((p) => fs.existsSync(p));
}

class Cdp {
  constructor(ws) {
    this.ws = ws;
    this.nextId = 1;
    this.pending = new Map();
    this.listeners = [];
    ws.addEventListener("message", (ev) => {
      const msg = JSON.parse(ev.data);
      if (msg.id && this.pending.has(msg.id)) {
        const { resolve, reject } = this.pending.get(msg.id);
        this.pending.delete(msg.id);
        if (msg.error) reject(new Error(`${msg.error.message}`));
        else resolve(msg.result);
      } else if (msg.method) {
        for (const l of this.listeners) {
          if (l.method === msg.method && (!l.sessionId || l.sessionId === msg.sessionId))
            l.fn(msg.params);
        }
      }
    });
  }
  static async connect(url) {
    const ws = new WebSocket(url);
    await new Promise((resolve, reject) => {
      ws.addEventListener("open", resolve, { once: true });
      ws.addEventListener("error", reject, { once: true });
    });
    return new Cdp(ws);
  }
  send(method, params = {}, sessionId = null) {
    const id = this.nextId++;
    const payload = { id, method, params };
    if (sessionId) payload.sessionId = sessionId;
    return new Promise((resolve, reject) => {
      this.pending.set(id, { resolve, reject });
      this.ws.send(JSON.stringify(payload));
    });
  }
  on(method, sessionId, fn) {
    this.listeners.push({ method, sessionId, fn });
  }
  waitFor(method, sessionId, timeoutMs = 20000) {
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => reject(new Error(`timeout waiting for ${method}`)), timeoutMs);
      this.on(method, sessionId, (params) => {
        clearTimeout(timer);
        resolve(params);
      });
    });
  }
}

async function launchOne(bin) {
  const proc = spawn(
    bin,
    [
      "--remote-debugging-port=0",
      "--disable-gpu",
      "--no-sandbox",
      "--disable-dev-shm-usage",
      "about:blank",
    ],
    { stdio: ["ignore", "ignore", "pipe"] },
  );
  const wsUrl = await new Promise((resolve, reject) => {
    let buf = "";
    const timer = setTimeout(
      () => reject(new Error("browser did not announce a DevTools socket")),
      20000,
    );
    proc.stderr.on("data", (chunk) => {
      buf += chunk;
      const m = buf.match(/DevTools listening on (ws:\/\/\S+)/);
      if (m) {
        clearTimeout(timer);
        resolve(m[1]);
      }
    });
    proc.on("exit", (code) => reject(new Error(`browser exited early (${code})`)));
  });
  return { proc, cdp: await Cdp.connect(wsUrl) };
}

async function launchBrowser(candidates) {
  const failures = [];
  for (const bin of candidates) {
    try {
      return await launchOne(bin);
    } catch (err) {
      failures.push(`${bin}: ${String(err.message || err)}`);
    }
  }
  throw new Error(`no candidate browser would start (${failures.join("; ")})`);
}

// Measurement bodies, evaluated in the page. Each is
// self-contained and returns plain JSON-able data.
function axeMeasure() {
  const violations = [];
  if (!document.documentElement.getAttribute("lang"))
    violations.push("html element missing lang attribute");
  const imgs = [...document.querySelectorAll("img")];
  const missingAlt = imgs.filter(
    (i) => !i.hasAttribute("alt") && i.getAttribute("role") !== "presentation",
  );
  if (missingAlt.length > 0)
    violations.push(`${missingAlt.length} <img> element(s) missing alt attribute`);
  const ids = new Map();
  for (const el of document.querySelectorAll("[id]"))
    if (el.id) ids.set(el.id, (ids.get(el.id) || 0) + 1);
  const dupIds = [...ids.entries()].filter(([, c]) => c > 1).map(([id]) => id);
  if (dupIds.length > 0) violations.push(`Duplicate DOM ids: ${dupIds.join(", ")}`);
  const buttons = [...document.querySelectorAll("button")].filter((b) => {
    const r = b.getBoundingClientRect();
    return r.width > 0 && r.height > 0;
  });
  const unlabeled = buttons.filter((b) => {
    const name =
      (b.textContent || "").trim() ||
      (b.getAttribute("aria-label") || "").trim() ||
      (b.getAttribute("title") || "").trim();
    return !name;
  });
  if (unlabeled.length > 0)
    violations.push(`${unlabeled.length} visible button(s) missing accessible name`);
  return {
    checks_run: ["html-lang", "img-alt", "duplicate-ids", "button-accessible-name"],
    counts: { imgs: imgs.length, buttons: buttons.length, ids: ids.size, dup_ids: dupIds.length },
    violations,
  };
}

function separationMeasure(selector) {
  const violations = [];
  const nodes = [...document.querySelectorAll(selector)].filter((el) => {
    const r = el.getBoundingClientRect();
    return r.width > 40 && r.height > 20;
  });
  let overlapPairs = 0;
  for (let i = 0; i < nodes.length; i++) {
    for (let j = i + 1; j < nodes.length; j++) {
      if (nodes[i].contains(nodes[j]) || nodes[j].contains(nodes[i])) continue;
      const a = nodes[i].getBoundingClientRect();
      const b = nodes[j].getBoundingClientRect();
      if (
        a.left < b.right - 2 &&
        a.right > b.left + 2 &&
        a.top < b.bottom - 2 &&
        a.bottom > b.top + 2
      ) {
        overlapPairs += 1;
        violations.push(
          `Sibling sections overlap (${nodes[i].tagName}#${nodes[i].id} vs ${nodes[j].tagName}#${nodes[j].id})`,
        );
      }
    }
  }
  return { sections_checked: nodes.length, overlap_pairs: overlapPairs, violations };
}

function geometryMeasure() {
  return {
    viewport: { width: window.innerWidth, height: window.innerHeight },
    scroll_width: document.documentElement.scrollWidth,
    overflow_x: Math.max(0, document.documentElement.scrollWidth - window.innerWidth),
    body_text_length: (document.body.innerText || "").trim().length,
  };
}

function growthMeasure() {
  return {
    viewport: { width: window.innerWidth, height: window.innerHeight },
    height: document.documentElement.scrollHeight,
    overflow_x: Math.max(0, document.documentElement.scrollWidth - window.innerWidth),
  };
}

function parityMeasure() {
  const cs = window.getComputedStyle(document.body);
  return {
    body_text_length: (document.body.innerText || "").trim().length,
    background: cs.backgroundColor,
  };
}

function truncationMeasure(selectors) {
  const violations = [];
  const els = [...document.querySelectorAll(selectors.join(", "))].filter((el) => {
    const r = el.getBoundingClientRect();
    return r.width > 0 && r.height > 0;
  });
  let clipped = 0;
  for (const el of els) {
    const style = window.getComputedStyle(el);
    if (el.scrollWidth > el.clientWidth + 4 && style.overflowX === "hidden") {
      clipped += 1;
      violations.push(
        `Clipped label (${el.scrollWidth}px > ${el.clientWidth}px): ${(el.textContent || "").trim().slice(0, 40)}`,
      );
    }
  }
  return { elements_checked: els.length, clipped_count: clipped, violations };
}

function controlsMeasure(selectors) {
  const els = [...document.querySelectorAll(selectors.join(", "))].filter((el) => {
    const r = el.getBoundingClientRect();
    return r.width > 0 && r.height > 0 && !el.disabled;
  });
  return els.map((el) => {
    const r = el.getBoundingClientRect();
    return {
      x: r.left + r.width / 2,
      y: r.top + r.height / 2,
      label: (el.textContent || el.getAttribute("aria-label") || "").trim().slice(0, 40),
    };
  });
}

function parseArgs(argv) {
  const out = { target: process.cwd(), config: null, outDir: null };
  for (let i = 0; i < argv.length; i += 1) {
    if (argv[i] === "--target" && argv[i + 1]) out.target = path.resolve(argv[++i]);
    else if (argv[i] === "--config" && argv[i + 1]) out.config = path.resolve(argv[++i]);
    else if (argv[i] === "--out-dir" && argv[i + 1]) out.outDir = path.resolve(argv[++i]);
  }
  return out;
}

const DEFAULTS = {
  viewports: [
    { width: 1440, height: 900 },
    { width: 390, height: 844 },
  ],
  selectors: {
    sections: "main section, [role='region'], section",
    truncation: ["nav a", "nav button", "header button", "h1", "h2"],
    controls: ["nav button", "header button", "nav a", "header a"],
  },
  min_body_text: 50,
  max_clicks: 4,
  growth_max_ratio: null,
};

async function main() {
  const args = parseArgs(process.argv.slice(2));
  const target = args.target;
  const outDir = args.outDir || path.join(target, "evidence");
  const configPath = args.config || path.join(target, "evidence", "capture.json");
  const config = { ...DEFAULTS };
  if (fs.existsSync(configPath)) {
    const declared = JSON.parse(fs.readFileSync(configPath, "utf8"));
    Object.assign(config, declared, {
      selectors: { ...DEFAULTS.selectors, ...(declared.selectors || {}) },
    });
  }
  if (!config.artifact) {
    for (const guess of ["index.html", "frontend/index.html"]) {
      if (fs.existsSync(path.join(target, guess))) {
        config.artifact = guess;
        break;
      }
    }
  }
  if (!config.artifact) {
    console.error(
      "capture-rendered: no artifact declared in the capture configuration and no default artifact found",
    );
    process.exit(1);
  }
  const artifactFull = path.join(target, config.artifact);
  const artifactIsFile = fs.existsSync(artifactFull);
  const artifactUrl = artifactIsFile ? pathToFileURL(artifactFull).href : config.artifact;
  const artifactSha = artifactIsFile ? sha256Hex(fs.readFileSync(artifactFull)) : "";

  const candidates = findBrowsers();
  if (candidates.length === 0) {
    console.error(
      "capture-rendered: no Chromium executable found (CHROMIUM_PATH, the Playwright cache, /opt/meta-chromium and the system browser paths searched); capture is the consuming programme's act with its own instrument",
    ); // portability-exception: /opt/meta-chromium — a discovery root named in the no-browser message
    process.exit(1);
  }
  const { proc, cdp } = await launchBrowser(candidates);
  try {
    const { targetId } = await cdp.send("Target.createTarget", { url: "about:blank" });
    const { sessionId } = await cdp.send("Target.attachToTarget", { targetId, flatten: true });
    const S = sessionId;
    let pageErrors = 0;
    cdp.on("Runtime.exceptionThrown", S, () => {
      pageErrors += 1;
    });
    await cdp.send("Page.enable", {}, S);
    await cdp.send("Runtime.enable", {}, S);
    const version = await cdp.send("Browser.getVersion");
    const instrument = `capture-rendered.mjs (CDP) + ${version.product}`;

    const evaluate = async (fn, ...fnArgs) => {
      const expr = `(${fn.toString()})(${fnArgs.map((a) => JSON.stringify(a)).join(", ")})`;
      const r = await cdp.send(
        "Runtime.evaluate",
        { expression: expr, returnByValue: true, awaitPromise: true },
        S,
      );
      if (r.exceptionDetails)
        throw new Error(`page evaluation failed: ${r.exceptionDetails.text || "unknown"}`);
      return r.result.value;
    };
    const navigate = async () => {
      const loaded = cdp.waitFor("Page.loadEventFired", S, 20000).catch(() => null);
      await cdp.send("Page.navigate", { url: artifactUrl }, S);
      await loaded;
      await sleep(900);
    };
    const setViewport = async (vp) => {
      await cdp.send(
        "Emulation.setDeviceMetricsOverride",
        { width: vp.width, height: vp.height, deviceScaleFactor: 1, mobile: vp.width < 600 },
        S,
      );
      await navigate();
    };

    const [primary, ...restViewports] = config.viewports;
    const allViewports = [primary, ...restViewports];
    await setViewport(primary);

    const axe = await evaluate(axeMeasure);
    const separation = await evaluate(separationMeasure, config.selectors.sections);
    const truncation = await evaluate(truncationMeasure, config.selectors.truncation);

    // Dead-click: sweep the visible controls, then restore the
    // surface for the viewport passes.
    const controls = await evaluate(controlsMeasure, config.selectors.controls);
    const clickTargets = controls.slice(0, config.max_clicks);
    const deadViolations = [];
    const errorsBefore = pageErrors;
    for (let i = 0; i < clickTargets.length; i += 1) {
      const c = clickTargets[i];
      try {
        await cdp.send(
          "Input.dispatchMouseEvent",
          { type: "mousePressed", x: c.x, y: c.y, button: "left", clickCount: 1 },
          S,
        );
        await cdp.send(
          "Input.dispatchMouseEvent",
          { type: "mouseReleased", x: c.x, y: c.y, button: "left", clickCount: 1 },
          S,
        );
        await sleep(150);
      } catch (err) {
        deadViolations.push(
          `Control index ${i} failed click: ${String(err.message || err).slice(0, 100)}`,
        );
      }
    }
    if (pageErrors > errorsBefore)
      deadViolations.push(`Page errors raised during control clicks: ${pageErrors - errorsBefore}`);
    const deadClick = {
      facts: {
        controls_seen: controls.length,
        clicked_count: clickTargets.length,
        page_errors: pageErrors,
      },
      violations: deadViolations,
    };

    const geoCaptures = [];
    const growthCaptures = [];
    const parityStates = [];
    for (const vp of allViewports) {
      await setViewport(vp);
      const g = await evaluate(geometryMeasure);
      geoCaptures.push(g);
      const gr = await evaluate(growthMeasure);
      growthCaptures.push(gr);
      const p = await evaluate(parityMeasure);
      parityStates.push({ state: `${vp.width}x${vp.height}`, ...p });
    }
    const geoViolations = [];
    for (const c of geoCaptures) {
      if (c.overflow_x > 1)
        geoViolations.push(
          `Horizontal overflow at ${c.viewport.width}x${c.viewport.height}: ${c.overflow_x}px`,
        );
      if (c.body_text_length < config.min_body_text) {
        geoViolations.push(
          `Rendered body unexpectedly sparse at ${c.viewport.width}x${c.viewport.height} (${c.body_text_length} chars)`,
        );
      }
    }
    const growthViolations = [];
    for (const c of growthCaptures) {
      if (c.overflow_x > 1)
        growthViolations.push(
          `Horizontal overflow at ${c.viewport.width}x${c.viewport.height}: ${c.overflow_x}px`,
        );
    }
    if (config.growth_max_ratio && growthCaptures.length > 1) {
      const heights = growthCaptures.map((c) => c.height);
      const ratio = Math.max(...heights) / Math.min(...heights);
      if (ratio > config.growth_max_ratio) {
        growthViolations.push(
          `Height growth ratio ${ratio.toFixed(2)} exceeds the declared bar ${config.growth_max_ratio}`,
        );
      }
    }
    // Parity grades agreement across the declared states; a
    // state that drops content the fullest state carries is
    // the parity defect.
    const parityViolations = [];
    const fullest = Math.max(...parityStates.map((s) => s.body_text_length));
    const band = config.parity_text_band ?? 0.5;
    for (const s of parityStates) {
      if (s.body_text_length < config.min_body_text)
        parityViolations.push(
          `Render unexpectedly sparse at ${s.state} (${s.body_text_length} chars)`,
        );
      if (fullest > 0 && s.body_text_length < fullest * band) {
        parityViolations.push(
          `State ${s.state} carries ${s.body_text_length} chars against the fullest state's ${fullest} (band ${band})`,
        );
      }
      if (config.expected_background && s.background !== config.expected_background) {
        parityViolations.push(
          `Computed background at ${s.state} is ${s.background}, expected ${config.expected_background}`,
        );
      }
    }

    const base = {
      schema: "rendered-evidence-v1",
      captured_at: new Date().toISOString(),
      artifact: config.artifact,
      artifact_sha256: artifactSha,
      instrument,
    };
    const files = {
      "axe.json": {
        ...base,
        scanner: "axe",
        facts: { checks_run: axe.checks_run, counts: axe.counts },
        violations: axe.violations,
      },
      "block-separation.json": {
        ...base,
        scanner: "block-separation",
        facts: {
          sections_checked: separation.sections_checked,
          overlap_pairs: separation.overlap_pairs,
        },
        violations: separation.violations,
      },
      "dead-click.json": {
        ...base,
        scanner: "dead-click",
        facts: deadClick.facts,
        violations: deadClick.violations,
      },
      "geometry.json": {
        ...base,
        scanner: "geometry",
        facts: { captures: geoCaptures },
        violations: geoViolations,
      },
      "page-growth.json": {
        ...base,
        scanner: "page-growth",
        facts: { captures: growthCaptures },
        violations: growthViolations,
      },
      "parity.json": {
        ...base,
        scanner: "parity",
        facts: { states: parityStates },
        violations: parityViolations,
      },
      "truncation.json": {
        ...base,
        scanner: "truncation",
        facts: {
          elements_checked: truncation.elements_checked,
          clipped_count: truncation.clipped_count,
        },
        violations: truncation.violations,
      },
    };
    fs.mkdirSync(outDir, { recursive: true });
    for (const [name, data] of Object.entries(files)) {
      fs.writeFileSync(path.join(outDir, name), JSON.stringify(data, null, 2) + "\n");
      console.log(`[CAPTURED] evidence/${name}: violations=${data.violations.length}`);
    }
  } finally {
    try {
      proc.kill("SIGKILL");
    } catch {
      // The browser is already gone; nothing to clean up.
    }
  }
}

main().catch((err) => {
  console.error(`capture-rendered: ${String(err.message || err)}`);
  process.exit(1);
});
