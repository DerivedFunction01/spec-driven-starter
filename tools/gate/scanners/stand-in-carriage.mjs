/**
 * Scanner: stand-in-carriage
 * Rule: STAND-IN-CARRIAGE
 *
 * Mechanism: provisional data is declared, never silent. The
 * scanner censuses stand-in markers (PLACEHOLDER, TBD, and kin) in
 * the tree's core source and reports every one as a notice — the
 * census is the deliverable, so a marker never fails the leg; what
 * fails a programme is a stand-in nobody can enumerate. The marker
 * list is data: a marker vocabulary is a project's own language for
 * "this is not the real thing yet."
 *
 * Data (target-supplied, tools/gate/data/stand-in-carriage.json):
 *   { "roots": ["src"],
 *     "extensions": [".ts", ".tsx", ".js", ".jsx", ".mjs", ".py"],
 *     "markers": ["PLACEHOLDER", "TBD", "STAND-IN", "STUB_DATA",
 *                 "LOREM IPSUM"] }
 * Defaults are as shown; a data file overrides any subset.
 *
 * Adaptation (from the tracker gate's stand-in-carriage):
 * Keeps: the notice-only census and the marker set the tracker
 * implemented (its header also named TODO/FIXME/MOCK; the
 * implemented form governs, and a project that wants those words
 * declares them in data).
 * Drops: the hardcoded scope (the tracker's src/core tree and its
 * pack manifests) — the census's ruling is that the pack-manifest
 * scope does not cross; the generic form scans the roots the
 * target declares, defaulting to src/. The PROV-STAND-IN rule id
 * and its provenance citation are the tracker's programme record.
 */
import fs from "node:fs";
import path from "node:path";
import assert from "node:assert/strict";
import {
  formatResult,
  makeFinding,
  readJsonSafe,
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
    findings.push(makeFinding({
      rule: META.rule,
      path: "tools/gate/data/stand-in-carriage.json",
      severity: "error",
      category: "invalid-data",
      detail: `data file does not parse: ${badData}`,
    }));
    return formatResult({ name: META.name, population: { files: 0, lines: 0 }, findings });
  }
  const re = markerRe(data.markers);
  const files = data.roots.flatMap((r) => walkFiles(path.join(root, r), data.extensions));
  let lines = 0;
  if (re) {
    for (const full of files) {
      const text = fs.readFileSync(full, "utf8").split(/\r?\n/);
      for (let i = 0; i < text.length; i += 1) {
        lines += 1;
        if (re.test(text[i])) {
          findings.push(makeFinding({
            rule: META.rule,
            path: relPath(root, full),
            line: i + 1,
            severity: "notice",
            category: "stand-in-marker",
            detail: "provisional/stand-in marker present in core source",
          }));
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
    writeFile(dir, "tools/gate/data/stand-in-carriage.json", JSON.stringify({ markers: ["WIBBLE"] }));
    writeFile(dir, "src/core/bad.ts", "export const note = 'WIBBLE value';\n");
    assert.equal(scan(dir).notices, 1);
    writeFile(dir, "src/core/bad.ts", "export const note = 'PLACEHOLDER value';\n");
    assert.equal(scan(dir).notices, 0);
    return true;
  });
}

if (import.meta.url === `file://${process.argv[1]}`) runScannerCli(META, scan, selfTest);
