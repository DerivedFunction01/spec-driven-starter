#!/usr/bin/env node
// The Node gate: one entry, one verdict. A parse guard refuses
// the run up front if any gate file does not parse; the legs then
// run aggregate-then-verdict and record a JSON verdict face.
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { relPath, walkFiles } from "./common.mjs";

const GATE_DIR = dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = resolve(GATE_DIR, "..", "..");
const SCANNERS_DIR = join(GATE_DIR, "scanners");

function parseArgs(argv) {
  let target = REPO_ROOT;
  let jsonOut = "";
  let selfCheck = false;
  for (let i = 0; i < argv.length; i += 1) {
    const a = argv[i];
    if (a === "--target" && argv[i + 1]) {
      target = resolve(process.cwd(), argv[++i]);
    } else if (a.startsWith("--target=")) {
      target = resolve(process.cwd(), a.slice("--target=".length));
    } else if (a === "--json-out" && argv[i + 1]) {
      jsonOut = resolve(process.cwd(), argv[++i]);
    } else if (a === "--self-check" || a === "--self-test") {
      selfCheck = true;
    } else if (!a.startsWith("-")) {
      target = resolve(process.cwd(), a);
    }
  }
  return { target, jsonOut, selfCheck };
}

function runCmd(cmd, args, cwd) {
  const t0 = Date.now();
  const r = spawnSync(cmd, args, {
    cwd,
    encoding: "utf8",
    maxBuffer: 24 * 1024 * 1024,
  });
  return {
    rc: typeof r.status === "number" ? r.status : 1,
    stdout: (r.stdout || "").trim(),
    stderr: (r.stderr || "").trim(),
    error: r.error ? String(r.error.message || r.error) : "",
    ms: Date.now() - t0,
  };
}

// The parse guard, per file kind: modules by the interpreter's
// own parser, JSON data by parsing it, Python by compiling it
// (compile(), not py_compile, so no bytecode is written).
function parseCheck(file) {
  if (file.endsWith(".mjs") || file.endsWith(".js")) {
    const r = runCmd(process.execPath, ["--check", file], GATE_DIR);
    return { ok: r.rc === 0, kind: "node--check", detail: r.stderr };
  }
  if (file.endsWith(".json")) {
    try {
      JSON.parse(readFileSync(file, "utf8"));
      return { ok: true, kind: "json-parse", detail: "" };
    } catch (err) {
      return {
        ok: false,
        kind: "json-parse",
        detail: String(err.message || err),
      };
    }
  }
  const r = runCmd(
    "python3",
    ["-c", "import sys; compile(open(sys.argv[1]).read(), sys.argv[1], 'exec')", file],
    GATE_DIR,
  );
  return { ok: r.rc === 0, kind: "py-compile", detail: r.stderr };
}

function preflight() {
  const files = [
    ...walkFiles(GATE_DIR, [".mjs", ".js"]),
    ...walkFiles(GATE_DIR, [".json"]),
    ...walkFiles(GATE_DIR, [".py"]),
  ].sort();
  const checked = files.map((f) => {
    const r = parseCheck(f);
    return {
      file: relPath(GATE_DIR, f),
      kind: r.kind,
      ok: r.ok,
      detail: r.detail,
    };
  });
  return { checked, failures: checked.filter((c) => !c.ok) };
}

// Error/notice counts ride the base's result line; a scanner
// printing another form is counted by its exit code alone.
function extractCounts(stdout) {
  const m = stdout.match(/errors=(\d+)\s+notices=(\d+)/);
  if (m) return { errors: Number(m[1]), notices: Number(m[2]) };
  return { errors: null, notices: null };
}

function runScannerLegs(target, selfCheck) {
  const scanners = walkFiles(SCANNERS_DIR, [".mjs"]);
  const legs = [];
  for (const f of scanners) {
    const rel = relPath(GATE_DIR, f);
    const args = selfCheck ? [f, "--self-check"] : [f, "--target", target];
    const r = runCmd(process.execPath, args, target);
    const counts = extractCounts(r.stdout);
    const summary = (
      r.stdout.split("\n").find((l) => l.trim()) ||
      r.stderr.split("\n")[0] ||
      r.error ||
      ""
    ).slice(0, 140);
    legs.push({
      name: rel,
      kind: selfCheck ? "self-check" : "scanner",
      status: r.rc === 0 ? "PASS" : "FAIL",
      rc: r.rc,
      ms: r.ms,
      errors: counts.errors,
      notices: counts.notices,
      summary,
    });
  }
  return { scanners, legs };
}

// The runner's own leg: a zero-byte source file is a truncated
// write, not an empty module. __init__.py is exempt — an empty
// package marker is its correct form.
const SOURCE_SUFFIXES = [".ts", ".tsx", ".js", ".mjs", ".css", ".py"];
function zeroByteLeg(target) {
  const t0 = Date.now();
  const zero = walkFiles(target, SOURCE_SUFFIXES)
    .filter((f) => !f.endsWith("__init__.py") && statSync(f).size === 0)
    .map((f) => relPath(target, f));
  const ok = zero.length === 0;
  return {
    name: "zero-byte-source",
    kind: "runner",
    status: ok ? "PASS" : "FAIL",
    rc: ok ? 0 : 1,
    ms: Date.now() - t0,
    errors: zero.length,
    notices: 0,
    summary: ok ? "0 zero-byte source files" : `zero-byte files: ${zero.slice(0, 5).join(", ")}`,
  };
}

// The biome leg: a repo carrying a biome contract (biome.json
// at its root, the pinned binary in its node_modules) is linted
// whole-tree by it; a repo carrying neither has no biome leg.
function biomeLeg(target) {
  const bin = join(target, "node_modules", ".bin", "biome");
  if (!existsSync(join(target, "biome.json")) || !existsSync(bin)) return null;
  const r = runCmd(bin, ["check", ".", "--error-on-warnings"], target);
  const grab = (re) => {
    const m = r.stdout.match(re);
    return m ? Number(m[1]) : 0;
  };
  const files = grab(/Checked (\d+) files?/);
  const errors = grab(/Found (\d+) errors?/);
  const warnings = grab(/Found (\d+) warnings?/);
  const ok = r.rc === 0;
  return {
    name: "biome",
    kind: "runner",
    status: ok ? "PASS" : "FAIL",
    rc: r.rc,
    ms: r.ms,
    errors: ok ? 0 : Math.max(errors, 1),
    notices: warnings,
    summary: `files=${files} errors=${errors} notices=${warnings}`,
  };
}

function main() {
  const { target, jsonOut, selfCheck } = parseArgs(process.argv.slice(2));
  const mode = selfCheck ? "self-check" : "run";
  const { checked, failures } = preflight();

  const face = {
    schema: "node-gate-check",
    target: relative(target, target) || ".",
    mode,
    preflight_checked: checked.length,
    preflight_failed: failures.length,
    preflight_failures: failures.map((f) => ({
      file: f.file,
      kind: f.kind,
      detail: f.detail.slice(0, 400),
    })),
    scanners_discovered: 0,
    legs_run: 0,
    legs_passed: 0,
    legs_failed: 0,
    verdict: "FAIL",
    results: [],
  };

  const outPath = jsonOut || join(target, "var", "gate-verdict.json");
  const writeFace = () => {
    mkdirSync(dirname(outPath), { recursive: true });
    writeFileSync(outPath, JSON.stringify(face, null, 2) + "\n");
  };

  if (failures.length > 0) {
    face.refused = true;
    writeFace();
    console.error(
      `\nCHECK: REFUSED — ${failures.length} gate file(s) do not parse; no leg has run.`,
    );
    for (const f of failures) {
      console.error(`\n--- tools/gate/${f.file} (${f.kind}) ---\n${f.detail}`);
    }
    console.error(
      "\nA gate file that does not parse is a defect in the gate itself: cure the file; do not route around the guard.",
    );
    process.exit(1);
  }

  const { scanners, legs } = runScannerLegs(target, selfCheck);
  face.scanners_discovered = scanners.length;
  if (!selfCheck) legs.push(zeroByteLeg(target));
  if (!selfCheck) {
    const biome = biomeLeg(target);
    if (biome) legs.push(biome);
  }
  face.results = legs;
  face.legs_run = legs.length;
  face.legs_passed = legs.filter((l) => l.status === "PASS").length;
  face.legs_failed = face.legs_run - face.legs_passed;
  face.verdict = face.legs_failed === 0 ? "PASS" : "FAIL";
  writeFace();

  console.log(
    `[${face.verdict}] node-gate-check: preflight=${checked.length - failures.length}/${checked.length} scanners=${scanners.length} legs=${face.legs_passed}/${face.legs_run} mode=${mode}`,
  );
  for (const l of legs) {
    console.log(`  [${l.status}] ${l.name} (${l.ms}ms): ${l.summary}`);
  }
  if (scanners.length === 0) {
    console.log("  note: no scanners registered under tools/gate/scanners/");
  }
  process.exit(face.verdict === "PASS" ? 0 : 1);
}

main();
