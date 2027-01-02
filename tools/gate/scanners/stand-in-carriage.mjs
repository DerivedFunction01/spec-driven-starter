// Scanner: stand-in-carriage (rule STAND-IN-CARRIAGE). A notice-only
// census of stand-in markers in core source; full mechanism and
// adaptation in tools/gate/scanners.md.

import assert from "node:assert/strict";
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

export const META = { name: "stand-in-carriage", rule: "STAND-IN-CARRIAGE" };

const DEFAULTS = {
  roots: ["src"],
  extensions: [".ts", ".tsx", ".js", ".jsx", ".mjs", ".py"],
  markers: ["PLACEHOLDER", "TBD", "STAND-IN", "STUB_DATA", "LOREM IPSUM"],
};

function loadData(root) {
  const p = path.join(root, "tools", "gate", "data", "stand-in-carriage.json");
  if (!fs.existsSync(p)) return { data: { ...DEFAULTS }, badData: null };
  const parsed = readJsonSafe(p);
  if (!parsed.ok) return { data: { ...DEFAULTS }, badData: parsed.error };
  return { data: { ...DEFAULTS, ...parsed.data }, badData: null };
}

function markerRe(markers) {
  const parts = markers
    .map((m) => m.replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replace(/\s+/g, "\\s+"))
    .filter((m) => m.length > 0);
  if (parts.length === 0) return null;
  return new RegExp(`\\b(?:${parts.join("|")})\\b`, "i");
}

export function scan(root) {
  const { data, badData } = loadData(root);
  const findings = [];
  if (badData) {
    findings.push(
      makeFinding({
        rule: META.rule,
        path: "tools/gate/data/stand-in-carriage.json",
        severity: "error",
        category: "invalid-data",
        detail: `data file does not parse: ${badData}`,
      }),
    );
    return formatResult({ name: META.name, population: { files: 0, lines: 0 }, findings });
  }
  const re = markerRe(data.markers);
  const files = data.roots.flatMap((r) => walkFiles(path.join(root, r), data.extensions));
  let lines = 0;
  if (re) {
    for (const full of files) {
      const rawText = readTextSafe(full);
      if (rawText === null) {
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
      const text = rawText.split(/\r?\n/);
      for (let i = 0; i < text.length; i += 1) {
        lines += 1;
        if (re.test(text[i])) {
          findings.push(
            makeFinding({
              rule: META.rule,
              path: relPath(root, full),
              line: i + 1,
              severity: "notice",
              category: "stand-in-marker",
              detail: "provisional/stand-in marker present in core source",
            }),
          );
        }
      }
    }
  }
  return formatResult({
    name: META.name,
    population: { files: files.length, lines },
    findings,
  });
}

export function selfTest() {
  return withTempDir("gate_standin_", (dir) => {
    writeFile(dir, "src/core/ok.ts", "export const verified = true;\n");
    assert.equal(scan(dir).notices, 0);
    assert.equal(scan(dir).verdict, "PASS");
    writeFile(dir, "src/core/bad.ts", "export const note = 'PLACEHOLDER value';\n");
    const res = scan(dir);
    assert.equal(res.notices, 1);
    // The census never fails the leg: a marker is a declaration.
    assert.equal(res.verdict, "PASS");
    // A declared marker list replaces the default vocabulary.
    writeFile(
      dir,
      "tools/gate/data/stand-in-carriage.json",
      JSON.stringify({ markers: ["WIBBLE"] }),
    );
    writeFile(dir, "src/core/bad.ts", "export const note = 'WIBBLE value';\n");
    assert.equal(scan(dir).notices, 1);
    writeFile(dir, "src/core/bad.ts", "export const note = 'PLACEHOLDER value';\n");
    assert.equal(scan(dir).notices, 0);
    return true;
  });
}

if (import.meta.url === `file://${process.argv[1]}`) runScannerCli(META, scan, selfTest);
