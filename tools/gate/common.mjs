// Shared base for the Node gate's scanner suite (tools/gate/).
// Pure Node stdlib only; no third-party dependencies.
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import os from "node:os";
import { execFileSync } from "node:child_process";

// One skip set for every walk: VCS internals, installed
// dependencies, tool caches, and runtime state (var/).
export const SKIP_DIRS = new Set([
  ".git",
  "node_modules",
  "__pycache__",
  ".pytest_cache",
  ".mypy_cache",
  ".ruff_cache",
  "var",
]);

export function sha256Hex(buf) {
  return crypto.createHash("sha256").update(buf).digest("hex");
}

export function relPath(root, target) {
  return path.relative(root, target).split(path.sep).join("/");
}

// Every file under base (optionally filtered by suffix), in
// stable sorted order, under the one skip discipline.
export function walkFiles(base, suffixes = null) {
  if (!fs.existsSync(base)) return [];
  const out = [];
  function visit(dir) {
    let entries;
    try {
      entries = fs
        .readdirSync(dir, { withFileTypes: true })
        .sort((a, b) => a.name.localeCompare(b.name));
    } catch {
      return;
    }
    for (const ent of entries) {
      if (SKIP_DIRS.has(ent.name)) continue;
      const full = path.join(dir, ent.name);
      if (ent.isDirectory()) {
        visit(full);
      } else if (ent.isFile()) {
        if (!suffixes || suffixes.some((s) => ent.name.endsWith(s))) {
          out.push(full);
        }
      }
    }
  }
  visit(base);
  return out;
}

// A walked file that cannot be read (permissions, a race
// with a writer) reads as null, never as a thrown error:
// the calling scanner skips it with a notice.
export function readTextSafe(full) {
  try {
    return fs.readFileSync(full, "utf8");
  } catch {
    return null;
  }
}

export function readBytesSafe(full) {
  try {
    return fs.readFileSync(full);
  } catch {
    return null;
  }
}

// Tracked files when the target is a git tree; the walk is the
// fallback for an untracked tree.
export function listTrackedFiles(root) {
  try {
    const stdout = execFileSync("git", ["-C", root, "ls-files"], {
      encoding: "utf8",
      stdio: ["ignore", "pipe", "ignore"],
    });
    return stdout
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter((l) => l.length > 0 && fs.existsSync(path.join(root, l)));
  } catch {
    return walkFiles(root).map((p) => relPath(root, p));
  }
}

export function stripComments(text) {
  let out = text.replace(/\/\*[\s\S]*?\*\//g, "");
  out = out.replace(/^\s*\/\/.*$/gm, "");
  out = out.replace(/(?<![/"'`])\/\/[^\n"'`]*/g, "");
  return out;
}

export function readJsonSafe(filePath) {
  try {
    return { ok: true, data: JSON.parse(fs.readFileSync(filePath, "utf8")) };
  } catch (err) {
    return { ok: false, error: String(err.message || err) };
  }
}

// The one finding record form every scanner returns.
export function makeFinding({
  rule,
  path: filePath,
  line = null,
  severity = "error",
  category = null,
  detail = "",
}) {
  return { rule, path: filePath, line, severity, category, detail };
}

// The one result form: errors fail the leg, notices never do.
export function formatResult({ name, population, findings, extra = {} }) {
  const errors = findings.filter((f) => f.severity === "error").length;
  const notices = findings.filter((f) => f.severity === "notice").length;
  const verdict = errors === 0 ? "PASS" : "FAIL";
  return { name, verdict, errors, notices, population, findings, ...extra };
}

export function printResult(res) {
  const popStr = Object.entries(res.population || {})
    .map(([k, v]) => `${k}=${v}`)
    .join(" ");
  console.log(
    `[${res.verdict}] ${res.name} | ${popStr} errors=${res.errors} notices=${res.notices}`,
  );
  for (const f of res.findings) {
    const loc =
      f.line !== null && f.line !== undefined ? `${f.path}:${f.line}` : f.path;
    const cat = f.category ? ` category=${f.category}` : "";
    const det = f.detail ? `: ${f.detail}` : "";
    console.log(`  ${f.severity.toUpperCase()} [${f.rule}] ${loc}${cat}${det}`);
  }
}

export function withTempDir(prefix, fn) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), prefix));
  try {
    return fn(dir);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
}

export function writeFile(root, rel, content) {
  const full = path.join(root, rel);
  fs.mkdirSync(path.dirname(full), { recursive: true });
  fs.writeFileSync(full, content, "utf8");
  return full;
}

// The scanner registration form: name, scan function, self-test.
// A module without a self-test fails its self-check leg rather
// than skipping it.
export function runScannerCli(moduleMeta, scanFn, selfTestFn) {
  const args = process.argv.slice(2);
  if (args.includes("--self-check") || args.includes("--self-test")) {
    if (typeof selfTestFn !== "function") {
      console.log(
        `[FAIL] ${moduleMeta.name} --self-check: no self-test registered`,
      );
      process.exit(1);
    }
    const r = selfTestFn();
    const ok = r === true || (r && r.verdict === "PASS");
    console.log(`[${ok ? "PASS" : "FAIL"}] ${moduleMeta.name} --self-check`);
    process.exit(ok ? 0 : 1);
  }
  const targetIdx = args.indexOf("--target");
  const root =
    targetIdx >= 0 && args[targetIdx + 1]
      ? path.resolve(args[targetIdx + 1])
      : path.resolve(process.cwd());
  const res = scanFn(root);
  if (args.includes("--json")) {
    console.log(JSON.stringify(res, null, 2));
  } else {
    printResult(res);
  }
  process.exit(res.verdict === "PASS" ? 0 : 1);
}
