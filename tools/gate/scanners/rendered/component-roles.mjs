#!/usr/bin/env node
// Scanner: component-roles
// Rule: COMPONENT-ROLES.
//
// A clickable element that is not a button must say what it is:
// a <div> or <span> carrying onClick without an explicit role
// attribute is flagged (notice). Part of the TSX accessibility
// set, with duplicate-labels and nav-form. The component
// directories scanned are project data:
//
//   tools/gate/data/component-roles.json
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

export const META = { name: "component-roles", rule: "COMPONENT-ROLES" };
const DEFAULT_SCOPES = ["src/shell", "src/surfaces", "src/components"];
const CLICK_RE = /<(?:div|span)\b([^>]*onClick[^>]*)>/g;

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
  let matches = 0;
  for (const full of files) {
    const code = stripComments(fs.readFileSync(full, "utf8"));
    let m;
    CLICK_RE.lastIndex = 0;
    while ((m = CLICK_RE.exec(code)) !== null) {
      matches += 1;
      if (!/\brole=/.test(m[1] || "")) {
        findings.push(makeFinding({
          rule: META.rule,
          path: relPath(root, full),
          severity: "notice",
          category: "clickable-without-role",
          detail: "clickable <div>/<span> lacks an explicit role attribute",
        }));
      }
    }
  }
  return formatResult({
    name: META.name,
    population: { files: files.length, clickable_non_button: matches },
    findings,
  });
}

export function selfTest() {
  return withTempDir("gate_roles_", (dir) => {
    writeFile(dir, "src/shell/ok.tsx", "<div role=\"button\" onClick={() => {}}>ok</div>\n");
    assert.equal(scan(dir).notices, 0);
    writeFile(dir, "src/shell/bad.tsx", "<div onClick={() => {}}>bad</div>\n");
    assert.equal(scan(dir).notices, 1);
    return true;
  });
}

if (import.meta.url === `file://${process.argv[1]}`) {
  runScannerCli(META, scan, selfTest);
}
