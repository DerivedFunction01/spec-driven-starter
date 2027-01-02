#!/usr/bin/env node
import assert from "node:assert/strict";
// Scanner: adapter-sniff (rule AMBIENT-STATE).
// Full mechanism, data contract, and lift notes in
// tools/gate/scanners.md.
import fs from "node:fs";
import path from "node:path";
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

export const META = { name: "adapter-sniff", rule: "AMBIENT-STATE" };

const DEFAULT_SCOPES = ["src/adapters"];
const DEFAULT_BANNED = [
  { id: "AMBIENT-WINDOW-LOCATION", pattern: "\\bwindow\\s*\\.\\s*location\\b" },
  { id: "AMBIENT-DOCUMENT-LOCATION", pattern: "\\bdocument\\s*\\.\\s*location\\b" },
  { id: "AMBIENT-LOCATION-SEARCH", pattern: "\\blocation\\s*\\.\\s*search\\b" },
  { id: "AMBIENT-LOCATION-HASH", pattern: "\\blocation\\s*\\.\\s*hash\\b" },
  { id: "AMBIENT-URL-SEARCH-PARAMS", pattern: "\\bURLSearchParams\\b" },
];
const EXTENSIONS = [".ts", ".tsx", ".js", ".jsx", ".mjs", ".cjs"];

function loadConfig(root) {
  const p = path.join(root, "tools", "gate", "data", `${META.name}.json`);
  if (!fs.existsSync(p)) return { config: {}, error: null };
  const r = readJsonSafe(p);
  if (!r.ok) return { config: {}, error: r.error };
  return { config: r.data || {}, error: null };
}

// Comment stripping that replaces comment characters with
// spaces, so match offsets and line numbers stay true.
function stripCommentsKeepOffsets(src) {
  return src
    .replace(/\/\*[\s\S]*?\*\//g, (m) => m.replace(/[^\n]/g, " "))
    .replace(/\/\/[^\n]*/g, (m) => " ".repeat(m.length));
}

function lineOfIndex(text, idx) {
  let line = 1;
  for (let i = 0; i < idx; i += 1) {
    if (text.charCodeAt(i) === 10) line += 1;
  }
  return line;
}

export function scan(root) {
  const findings = [];
  const { config: cfg, error } = loadConfig(root);
  if (error) {
    findings.push(
      makeFinding({
        rule: META.rule,
        path: `tools/gate/data/${META.name}.json`,
        severity: "error",
        category: "config-parse",
        detail: `data file does not parse: ${error}`,
      }),
    );
    return formatResult({ name: META.name, population: { files: 0 }, findings });
  }
  const scopes = Array.isArray(cfg.scopes) ? cfg.scopes : DEFAULT_SCOPES;
  const bannedRaw = Array.isArray(cfg.banned) ? cfg.banned : DEFAULT_BANNED;
  const banned = [];
  for (const b of bannedRaw) {
    try {
      banned.push({ id: b.id, re: new RegExp(b.pattern, "g") });
    } catch (err) {
      findings.push(
        makeFinding({
          rule: META.rule,
          path: `tools/gate/data/${META.name}.json`,
          severity: "error",
          category: "config-pattern",
          detail: `banned pattern "${b.id}" does not compile: ${err.message}`,
        }),
      );
    }
  }
  if (findings.length > 0) {
    return formatResult({ name: META.name, population: { files: 0 }, findings });
  }

  let filesScanned = 0;
  let scopesStanding = 0;
  for (const scope of scopes) {
    const dir = path.join(root, scope);
    if (!fs.existsSync(dir)) continue;
    scopesStanding += 1;
    const files = walkFiles(dir, EXTENSIONS);
    if (files.length === 0) {
      findings.push(
        makeFinding({
          rule: META.rule,
          path: scope,
          severity: "error",
          category: "fail-closed",
          detail: "adapter scope stands but holds no source files",
        }),
      );
      continue;
    }
    for (const full of files) {
      filesScanned += 1;
      const raw = readTextSafe(full);
      if (raw === null) {
        findings.push(
          makeFinding({
            rule: META.rule,
            path: relPath(root, full),
            severity: "notice",
            category: "unreadable-skipped",
            detail: "file could not be read; skipped",
          }),
        );
        continue;
      }
      const clean = stripCommentsKeepOffsets(raw);
      for (const p of banned) {
        p.re.lastIndex = 0;
        let m;
        while ((m = p.re.exec(clean)) !== null) {
          findings.push(
            makeFinding({
              rule: p.id,
              path: relPath(root, full),
              line: lineOfIndex(clean, m.index),
              severity: "error",
              category: "ambient-read",
              detail: `adapter code reads ambient state: ${m[0].replace(/\s+/g, "")}`,
            }),
          );
        }
      }
    }
  }
  if (scopesStanding === 0) {
    findings.push(
      makeFinding({
        rule: META.rule,
        path: ".",
        severity: "notice",
        category: "no-scope",
        detail: `no adapter scope stands (looked for: ${scopes.join(", ")}); leg ran unscoped`,
      }),
    );
  }
  return formatResult({
    name: META.name,
    population: { files: filesScanned, scopes: scopesStanding },
    findings,
  });
}

export function selfTest() {
  return withTempDir("gate_sniff_", (td) => {
    // No adapter scope: notice only.
    const bare = path.join(td, "bare");
    writeFile(bare, "src/app/main.ts", "export const x = 1;\n");
    const bareRes = scan(bare);
    assert.equal(bareRes.verdict, "PASS");
    assert.equal(bareRes.notices, 1);

    // Clean adapter passes; banned names in comments are not reads.
    const clean = path.join(td, "clean");
    writeFile(
      clean,
      "src/adapters/clean.ts",
      '// window.location is banned here\n/* URLSearchParams also banned */\nexport const mode = "offline";\n',
    );
    const cleanRes = scan(clean);
    assert.equal(cleanRes.verdict, "PASS");
    assert.equal(cleanRes.population.files, 1);

    // Seeded reads: every default pattern convicts.
    const dirty = path.join(td, "dirty");
    writeFile(
      dirty,
      "src/adapters/dirty.ts",
      [
        "export const a = window.location.href;",
        "export const b = document.location.pathname;",
        "export const c = location.search;",
        "export const d = location.hash;",
        "export const e = new URLSearchParams();",
      ].join("\n") + "\n",
    );
    const dirtyRes = scan(dirty);
    assert.equal(dirtyRes.verdict, "FAIL");
    assert.equal(dirtyRes.errors, 5);

    // Fail-closed: a standing scope with no source files.
    const hollow = path.join(td, "hollow");
    fs.mkdirSync(path.join(hollow, "src", "adapters"), { recursive: true });
    const hollowRes = scan(hollow);
    assert.equal(hollowRes.verdict, "FAIL");
    assert.ok(hollowRes.findings.some((f) => f.category === "fail-closed"));
    return true;
  });
}

if (import.meta.url === `file://${process.argv[1]}`) {
  runScannerCli(META, scan, selfTest);
}
