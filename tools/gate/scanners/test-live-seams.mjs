#!/usr/bin/env node
// Scanner: test-live-seams (rule TEST-LIVE-SEAMS).
// Convicts live seams in test sources: real sleeps, live
// servers, socket connects, network calls; see scanners.md.
import fs from "node:fs";
import path from "node:path";
import assert from "node:assert/strict";
import {
  formatResult,
  makeFinding,
  readJsonSafe,
  readTextSafe,
  relPath,
  runScannerCli,
  walkFiles,
  withTempDir,
  writeFile,
} from "../common.mjs";

export const META = { name: "test-live-seams", rule: "TEST-LIVE-SEAMS" };

const EXTENSIONS = [".py", ".js", ".mjs", ".cjs", ".ts", ".tsx", ".jsx"];
const SKIP_SEGMENTS = new Set(["tools/gate", "var", "served", "__pycache__"]);

const CLASSES = [
  { name: "real-sleep", py: [/\btime\.sleep\s*\(/, /(^|[^\w.])sleep\s*\(/], js: [] },
  {
    name: "live-server",
    py: [/ThreadingHTTPServer/, /BaseHTTPRequestHandler/, /\bHTTPServer\s*\(/, /serve_forever/],
    js: [/createServer\s*\(/],
  },
  {
    name: "socket-connect",
    py: [/socket\.socket\s*\(/, /create_connection\s*\(/],
    js: [/\.connect\s*\(/],
  },
  { name: "network-call", py: [/\burlopen\s*\(/], js: [/\bfetch\s*\(/] },
];

function isTestFile(rel) {
  const base = path.posix.basename(rel);
  return /^test_/.test(base) || /_test\.[^.]+$/.test(base)
    || base === "conftest.py" || /\.test\.[^.]+$/.test(base)
    || /\.spec\.[^.]+$/.test(base);
}

function skipped(rel) {
  const segs = rel.split("/");
  for (let i = 0; i < segs.length; i += 1) {
    if (SKIP_SEGMENTS.has(segs[i])) return true;
    if (i + 1 < segs.length && SKIP_SEGMENTS.has(`${segs[i]}/${segs[i + 1]}`)) return true;
  }
  return false;
}

function loadData(root) {
  const p = path.join(root, "tools", "gate", "data", `${META.name}.json`);
  if (!fs.existsSync(p)) return { data: { allow: [], extra_files: [] }, badData: null };
  const parsed = readJsonSafe(p);
  if (!parsed.ok) return { data: { allow: [], extra_files: [] }, badData: parsed.error };
  return {
    data: { allow: [], extra_files: [], ...parsed.data },
    badData: null,
  };
}

export function scan(root) {
  const { data, badData } = loadData(root);
  const findings = [];
  if (badData) {
    findings.push(makeFinding({
      rule: META.rule,
      path: `tools/gate/data/${META.name}.json`,
      severity: "error",
      category: "invalid-data",
      detail: `data file does not parse: ${badData}`,
    }));
    return formatResult({ name: META.name, population: { files: 0, lines: 0 }, findings });
  }
  const extra = new Set(data.extra_files || []);
  const population = walkFiles(root, EXTENSIONS)
    .map((f) => relPath(root, f))
    .filter((rel) => !skipped(rel) && (isTestFile(rel) || extra.has(rel)));
  const hits = new Map();
  let lines = 0;
  for (const rel of population) {
    const text = readTextSafe(path.join(root, rel));
    if (text === null) {
      findings.push(makeFinding({
        rule: META.rule, path: rel, severity: "notice",
        category: "unreadable-skipped",
        detail: "file could not be read; skipped",
      }));
      continue;
    }
    const fileLines = text.split(/\r?\n/);
    lines += fileLines.length;
    const lang = rel.endsWith(".py") ? "py" : "js";
    for (const cls of CLASSES) {
      const patterns = cls[lang] || [];
      fileLines.forEach((line, idx) => {
        if (patterns.some((re) => re.test(line))) {
          const key = `${rel}${cls.name}`;
          if (!hits.has(key)) hits.set(key, []);
          hits.get(key).push(idx + 1);
        }
      });
    }
    if (lang === "py" && text.includes("socket")) {
      fileLines.forEach((line, idx) => {
        if (/\.connect\s*\(/.test(line)) {
          const key = `${rel}socket-connect`;
          if (!hits.has(key)) hits.set(key, []);
          if (!hits.get(key).includes(idx + 1)) hits.get(key).push(idx + 1);
        }
      });
    }
  }
  const allowances = new Map();
  for (const a of data.allow || []) {
    allowances.set(`${a.file}${a.class}`, a);
  }
  for (const [key, lineNos] of hits) {
    const cut = key.lastIndexOf("");
    const rel = key.slice(0, cut);
    const clsName = key.slice(cut + 1);
    const allowance = allowances.get(key);
    const allowed = allowance ? allowance.count : 0;
    lineNos.forEach((lineNo, i) => {
      if (i < allowed) return;
      findings.push(makeFinding({
        rule: META.rule, path: rel, line: lineNo, severity: "error",
        category: clsName,
        detail: `live seam (${clsName}) in a test source; tests run offline on fakes, live seams belong to a named tooling layer or a declared allowance`,
      }));
    });
    if (allowance && lineNos.length < allowance.count) {
      findings.push(makeFinding({
        rule: META.rule, path: rel, severity: "error",
        category: "stale-allowance",
        detail: `allowance declares ${allowance.count} ${clsName} hit(s) but ${lineNos.length} stand; the register is shrink-only, lower the count`,
      }));
    }
    allowances.delete(key);
  }
  for (const [key, a] of allowances) {
    findings.push(makeFinding({
      rule: META.rule, path: a.file, severity: "error",
      category: "stale-allowance",
      detail: `allowance declares ${a.count} ${a.class} hit(s) but none stand; the register is shrink-only, remove the entry`,
    }));
  }
  return formatResult({
    name: META.name,
    population: { files: population.length, lines },
    findings,
  });
}

export function selfTest() {
  return withTempDir("gate_testseams_", (dir) => {
    writeFile(dir, "tests/test_demo.py", "import time\ntime.sleep(1)\n");
    let res = scan(dir);
    assert.equal(res.verdict, "FAIL");
    assert.equal(res.errors, 1);
    writeFile(dir, "tools/gate/data/test-live-seams.json", JSON.stringify({
      allow: [{ file: "tests/test_demo.py", class: "real-sleep", count: 1 }],
    }));
    assert.equal(scan(dir).verdict, "PASS");
    writeFile(dir, "tools/gate/data/test-live-seams.json", JSON.stringify({
      allow: [{ file: "tests/test_demo.py", class: "real-sleep", count: 2 }],
    }));
    res = scan(dir);
    assert.equal(res.verdict, "FAIL");
    assert.ok(res.findings.some((f) => f.category === "stale-allowance"));
    writeFile(dir, "tests/helper.py", "import time\ntime.sleep(1)\n");
    writeFile(dir, "tests/served/test_live.py",
      "from http.server import ThreadingHTTPServer\n");
    writeFile(dir, "tools/gate/data/test-live-seams.json", JSON.stringify({
      allow: [{ file: "tests/test_demo.py", class: "real-sleep", count: 1 }],
    }));
    assert.equal(scan(dir).verdict, "PASS");
    return true;
  });
}

if (import.meta.url === `file://${process.argv[1]}`) runScannerCli(META, scan, selfTest);
