#!/usr/bin/env node
import assert from "node:assert/strict";
// Scanner: component-roles (rule COMPONENT-ROLES).
// Full mechanism, data contract, and lift notes in
// tools/gate/scanners.md.
import fs from "node:fs";
import path from "node:path";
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
        findings.push(
          makeFinding({
            rule: META.rule,
            path: relPath(root, full),
            severity: "notice",
            category: "clickable-without-role",
            detail: "clickable <div>/<span> lacks an explicit role attribute",
          }),
        );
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
    writeFile(dir, "src/shell/ok.tsx", '<div role="button" onClick={() => {}}>ok</div>\n');
    assert.equal(scan(dir).notices, 0);
    writeFile(dir, "src/shell/bad.tsx", "<div onClick={() => {}}>bad</div>\n");
    assert.equal(scan(dir).notices, 1);
    return true;
  });
}

if (import.meta.url === `file://${process.argv[1]}`) {
  runScannerCli(META, scan, selfTest);
}
