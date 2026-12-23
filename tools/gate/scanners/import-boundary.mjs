#!/usr/bin/env node
// Scanner: import-boundary
// Rule: IMPORT-BOUNDARY.
//
// Whole-tree unidirectional layer boundaries for TypeScript and
// JavaScript trees: the tree is divided into zones (directory
// subtrees), and each zone declares the zones it may not import.
// Relative import specifiers are resolved against the tree and
// judged zone to zone; bare package specifiers are out of scope,
// and path aliases are not resolved (a tree that routes imports
// through aliases declares its zones over the aliased layout or
// accepts the blind spot). The zone map is project data, supplied
// by the target tree:
//
//   tools/gate/data/import-boundary.json
//   { "zones": [
//       { "name": "models", "dir": "src/models",
//         "mayNotImport": ["*"] },
//       { "name": "core", "dir": "src/core",
//         "mayNotImport": ["shell", "adapters"] }
//     ],
//     "extensions": [".ts", ".tsx"] }
//
// A zone whose directory is missing or holds no source files is
// a fail-closed error: a declared boundary over nothing is a
// defect in the declaration. With no data file the leg runs
// unconfigured and records a notice; it convicts nothing.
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

export const META = { name: "import-boundary", rule: "IMPORT-BOUNDARY" };

const DEFAULT_EXTENSIONS = [".ts", ".tsx", ".js", ".jsx", ".mjs", ".cjs"];
const SPECIFIER_RE =
  /(?:\bfrom\s+|\bimport\s*\(?\s*|\brequire\s*\(\s*)["']([^"']+)["']/g;

function loadConfig(root) {
  const p = path.join(root, "tools", "gate", "data", `${META.name}.json`);
  if (!fs.existsSync(p)) return { config: null, error: null };
  const r = readJsonSafe(p);
  if (!r.ok) return { config: null, error: r.error };
  return { config: r.data, error: null };
}

function zoneOf(zones, rel) {
  let best = null;
  for (const z of zones) {
    const dir = z.dir.replace(/\/+$/, "");
    if (rel === dir || rel.startsWith(dir + "/")) {
      if (!best || dir.length > best.dir.length) best = { ...z, dir };
    }
  }
  return best;
}

function resolveSpecifier(fromRel, spec) {
  const base = path.posix.dirname(fromRel);
  let resolved = path.posix.normalize(path.posix.join(base, spec));
  resolved = resolved.replace(/\.(ts|tsx|js|jsx|mjs|cjs)$/, "");
  resolved = resolved.replace(/\/index$/, "");
  return resolved;
}

export function scan(root) {
  const findings = [];
  const { config, error } = loadConfig(root);
  if (error) {
    findings.push(makeFinding({
      rule: META.rule,
      path: `tools/gate/data/${META.name}.json`,
      severity: "error",
      category: "config-parse",
      detail: `data file does not parse: ${error}`,
    }));
    return formatResult({ name: META.name, population: { zones: 0, files: 0 }, findings });
  }
  const zones = config && Array.isArray(config.zones) ? config.zones : [];
  if (zones.length === 0) {
    findings.push(makeFinding({
      rule: META.rule,
      path: ".",
      severity: "notice",
      category: "no-config",
      detail: "no zone map provisioned at tools/gate/data/import-boundary.json; leg ran unconfigured",
    }));
    return formatResult({ name: META.name, population: { zones: 0, files: 0 }, findings });
  }
  const exts = Array.isArray(config.extensions) ? config.extensions : DEFAULT_EXTENSIONS;

  let filesScanned = 0;
  let importsChecked = 0;
  for (const zone of zones) {
    const zoneDir = path.join(root, zone.dir);
    if (!fs.existsSync(zoneDir)) {
      findings.push(makeFinding({
        rule: META.rule,
        path: zone.dir,
        severity: "error",
        category: "fail-closed",
        detail: `declared zone "${zone.name}" directory does not exist`,
      }));
      continue;
    }
    const files = walkFiles(zoneDir, exts);
    if (files.length === 0) {
      findings.push(makeFinding({
        rule: META.rule,
        path: zone.dir,
        severity: "error",
        category: "fail-closed",
        detail: `declared zone "${zone.name}" holds no source files`,
      }));
      continue;
    }
    const forbidden = new Set(Array.isArray(zone.mayNotImport) ? zone.mayNotImport : []);
    if (forbidden.size === 0) continue;
    for (const full of files) {
      filesScanned += 1;
      const fromRel = relPath(root, full);
      const lines = fs.readFileSync(full, "utf8").split(/\r?\n/);
      for (let i = 0; i < lines.length; i++) {
        const line = lines[i];
        if (line.trim().startsWith("//")) continue;
        SPECIFIER_RE.lastIndex = 0;
        let m;
        while ((m = SPECIFIER_RE.exec(line)) !== null) {
          const spec = m[1];
          if (!spec.startsWith(".")) continue;
          importsChecked += 1;
          const target = zoneOf(zones, resolveSpecifier(fromRel, spec));
          if (!target || target.name === zone.name) continue;
          if (forbidden.has("*") || forbidden.has(target.name)) {
            findings.push(makeFinding({
              rule: META.rule,
              path: fromRel,
              line: i + 1,
              severity: "error",
              category: "cross-boundary",
              detail: `zone "${zone.name}" imports zone "${target.name}" via "${spec}"`,
            }));
          }
        }
      }
    }
  }
  return formatResult({
    name: META.name,
    population: { zones: zones.length, files: filesScanned, imports: importsChecked },
    findings,
  });
}

export function selfTest() {
  return withTempDir("gate_boundary_", (td) => {
    const cfg = {
      zones: [
        { name: "models", dir: "src/models", mayNotImport: ["*"] },
        { name: "core", dir: "src/core", mayNotImport: ["shell", "adapters"] },
        { name: "adapters", dir: "src/adapters", mayNotImport: ["shell"] },
        { name: "shell", dir: "src/shell", mayNotImport: [] },
      ],
    };
    const writeCfg = (dir) =>
      writeFile(dir, "tools/gate/data/import-boundary.json", JSON.stringify(cfg));

    // Unconfigured: notice only, no conviction.
    const bare = path.join(td, "bare");
    writeFile(bare, "src/models/a.ts", "export const a = 1;\n");
    const bareRes = scan(bare);
    assert.equal(bareRes.verdict, "PASS");
    assert.equal(bareRes.notices, 1);

    // Clean tree: imports flow in the allowed direction only.
    const clean = path.join(td, "clean");
    writeCfg(clean);
    writeFile(clean, "src/models/a.ts", "export const a = 1;\n");
    writeFile(clean, "src/core/b.ts", "import { a } from \"../models/a\";\nexport const b = a;\n");
    writeFile(clean, "src/adapters/c.ts", "import { b } from \"../core/b\";\nexport const c = b;\n");
    writeFile(clean, "src/shell/d.ts", "import { c } from \"../adapters/c\";\nexport const d = c;\n");
    assert.equal(scan(clean).verdict, "PASS");

    // Seeded violations: a leaf importing up, and core importing shell.
    const dirty = path.join(td, "dirty");
    writeCfg(dirty);
    writeFile(dirty, "src/models/a.ts", "import { x } from \"../shell/x\";\nexport const a = x;\n");
    writeFile(dirty, "src/core/b.ts", "import { x } from \"../shell/x\";\nexport const b = x;\n");
    writeFile(dirty, "src/adapters/c.ts", "export const c = 1;\n");
    writeFile(dirty, "src/shell/x.ts", "export const x = 1;\n");
    const dirtyRes = scan(dirty);
    assert.equal(dirtyRes.verdict, "FAIL");
    assert.equal(dirtyRes.errors, 2);

    // Fail-closed: a declared zone with no directory.
    const hollow = path.join(td, "hollow");
    writeCfg(hollow);
    writeFile(hollow, "src/models/a.ts", "export const a = 1;\n");
    const hollowRes = scan(hollow);
    assert.equal(hollowRes.verdict, "FAIL");
    assert.ok(hollowRes.findings.some((f) => f.category === "fail-closed"));
    return true;
  });
}

if (import.meta.url === `file://${process.argv[1]}`) {
  runScannerCli(META, scan, selfTest);
}
