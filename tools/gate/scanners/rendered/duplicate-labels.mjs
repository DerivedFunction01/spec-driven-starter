#!/usr/bin/env node
// Scanner: duplicate-labels
// Rule: DUPLICATE-LABELS.
//
// Two controls in one component file carrying the same literal
// aria-label cannot be told apart by a screen reader user; the
// duplication is flagged (notice). Part of the TSX
// accessibility set, with component-roles and nav-form. The
// component directories scanned are project data:
//
//   tools/gate/data/duplicate-labels.json
//   { "scopes": ["src/shell", "src/surfaces"] }
//
// Defaults: src/shell, src/surfaces, src/components.
import fs from "node:fs";
import path from "node:path";
import assert from "node:assert/strict";
import {
  formatResult,
  makeFinding,
  readJsonSafe,
  relPath,
  runScannerCli,
  stripComments,
  walkFiles,
  withTempDir,
  writeFile,
} from "../../common.mjs";

export const META = { name: "duplicate-labels", rule: "DUPLICATE-LABELS" };
const DEFAULT_SCOPES = ["src/shell", "src/surfaces", "src/components"];
const LABEL_RE = /aria-label="([^"]{3,})"/g;

function loadScopes(root) {
  const p = path.join(root, "tools", "gate", "data", `${META.name}.json`);
  if (!fs.existsSync(p)) return DEFAULT_SCOPES;
  const r = readJsonSafe(p);
  if (r.ok && r.data && Array.isArray(r.data.scopes)) return r.data.scopes;
  return DEFAULT_SCOPES;
}

export function scan(root) {
  const scopes = loadScopes(root);
  const files = scopes.flatMap((s) => walkFiles(path.join(root, s), [".tsx"]));
  const findings = [];
  let labels = 0;
  for (const full of files) {
    const code = stripComments(fs.readFileSync(full, "utf8"));
    const counts = new Map();
    let m;
    LABEL_RE.lastIndex = 0;
    while ((m = LABEL_RE.exec(code)) !== null) {
      labels += 1;
      const lbl = m[1].trim();
      counts.set(lbl, (counts.get(lbl) || 0) + 1);
    }
    for (const [lbl, cnt] of counts.entries()) {
      if (cnt > 1) {
        findings.push(makeFinding({
          rule: META.rule,
          path: relPath(root, full),
          severity: "notice",
          category: "duplicate-aria-label",
          detail: `aria-label "${lbl}" appears ${cnt} times in one file`,
        }));
      }
    }
  }
  return formatResult({
    name: META.name,
    population: { files: files.length, labels },
    findings,
  });
}

export function selfTest() {
  return withTempDir("gate_duplbl_", (dir) => {
    writeFile(dir, "src/shell/ok.tsx", "<button aria-label=\"Open menu\"/><button aria-label=\"Close menu\"/>\n");
    assert.equal(scan(dir).notices, 0);
    writeFile(dir, "src/shell/dup.tsx", "<button aria-label=\"Close\"/><button aria-label=\"Close\"/>\n");
    assert.equal(scan(dir).notices, 1);
    return true;
  });
}

if (import.meta.url === `file://${process.argv[1]}`) {
  runScannerCli(META, scan, selfTest);
}
