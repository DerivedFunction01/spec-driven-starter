#!/usr/bin/env node
// Scanner: header-actions
// Rule: HEADER-ACTIONS.
//
// A header block carrying more inline actions than the cap is
// flagged (notice): past a handful of actions, a header stops
// reading as a header and the actions belong in an overflow or
// a toolbar. The cap and the component directories scanned
// are project data:
//
//   tools/gate/data/header-actions.json
//   { "scopes": ["src/shell"], "maxActions": 6 }
//
// Defaults: scopes src/shell, src/surfaces, src/components;
// cap 6.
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

export const META = { name: "header-actions", rule: "HEADER-ACTIONS" };
const DEFAULT_SCOPES = ["src/shell", "src/surfaces", "src/components"];
const DEFAULT_MAX_ACTIONS = 6;
const HEADER_RE = /<header\b[\s\S]*?<\/header>/g;

function loadConfig(root) {
  const p = path.join(root, "tools", "gate", "data", `${META.name}.json`);
  if (!fs.existsSync(p)) return {};
  const r = readJsonSafe(p);
  return r.ok && r.data ? r.data : {};
}

export function scan(root) {
  const cfg = loadConfig(root);
  const scopes = Array.isArray(cfg.scopes) ? cfg.scopes : DEFAULT_SCOPES;
  const maxActions =
    typeof cfg.maxActions === "number" ? cfg.maxActions : DEFAULT_MAX_ACTIONS;
  const files = scopes.flatMap((s) => walkFiles(path.join(root, s), [".tsx"]));
  const findings = [];
  let headers = 0;
  for (const full of files) {
    const code = stripComments(fs.readFileSync(full, "utf8"));
    let m;
    HEADER_RE.lastIndex = 0;
    while ((m = HEADER_RE.exec(code)) !== null) {
      headers += 1;
      const btns = (m[0].match(/<(?:button|IconButton|Button)\b/g) || []).length;
      if (btns > maxActions) {
        findings.push(makeFinding({
          rule: META.rule,
          path: relPath(root, full),
          severity: "notice",
          category: "crowded-header",
          detail: `<header> block contains ${btns} button actions (cap ${maxActions})`,
        }));
      }
    }
  }
  return formatResult({
    name: META.name,
    population: { files: files.length, headers },
    findings,
  });
}

export function selfTest() {
  return withTempDir("gate_hdract_", (dir) => {
    writeFile(dir, "src/shell/ok.tsx", "<header><button>1</button><button>2</button></header>\n");
    assert.equal(scan(dir).notices, 0);
    writeFile(dir, "src/shell/crowded.tsx", "<header>" + "<button>x</button>".repeat(7) + "</header>\n");
    assert.equal(scan(dir).notices, 1);
    return true;
  });
}

if (import.meta.url === `file://${process.argv[1]}`) {
  runScannerCli(META, scan, selfTest);
}
