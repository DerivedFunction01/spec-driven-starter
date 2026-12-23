#!/usr/bin/env node
// Scanner: nav-form
// Rule: NAV-FORM.
//
// A <nav> landmark without an accessible name (aria-label or
// aria-labelledby) is flagged (notice): with more than one
// navigation landmark in a shell, an unnamed one cannot be
// told from the others. Part of the TSX accessibility set,
// with component-roles and duplicate-labels; the same intent
// as the Python registry's a11y_static leg, over TSX source
// rather than served HTML. The component directories scanned
// are project data:
//
//   tools/gate/data/nav-form.json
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

export const META = { name: "nav-form", rule: "NAV-FORM" };
const DEFAULT_SCOPES = ["src/shell", "src/surfaces", "src/components"];
const NAV_RE = /<nav\b([^>]*)>/g;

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
  let navs = 0;
  for (const full of files) {
    const code = stripComments(fs.readFileSync(full, "utf8"));
    let m;
    NAV_RE.lastIndex = 0;
    while ((m = NAV_RE.exec(code)) !== null) {
      navs += 1;
      if (!/aria-label|aria-labelledby/.test(m[1] || "")) {
        findings.push(makeFinding({
          rule: META.rule,
          path: relPath(root, full),
          severity: "notice",
          category: "unlabeled-nav",
          detail: "<nav> element lacks aria-label or aria-labelledby",
        }));
      }
    }
  }
  return formatResult({
    name: META.name,
    population: { files: files.length, navs },
    findings,
  });
}

export function selfTest() {
  return withTempDir("gate_nav_", (dir) => {
    writeFile(dir, "src/shell/ok.tsx", "<nav aria-label=\"Main\">a</nav>\n");
    assert.equal(scan(dir).notices, 0);
    writeFile(dir, "src/shell/bad.tsx", "<nav>a</nav>\n");
    assert.equal(scan(dir).notices, 1);
    return true;
  });
}

if (import.meta.url === `file://${process.argv[1]}`) {
  runScannerCli(META, scan, selfTest);
}
