#!/usr/bin/env node
// Scanner: chrome-membership
// Rule: CHROME-MEMBERSHIP.
//
// One home per surface, and retired homes stay retired. Which
// homes are required and which are retired is project data:
//
//   tools/gate/data/chrome-membership.json
//   { "required": ["src/shell"],
//     "retired": ["src/app/App.tsx", "src/themes"] }
//
// A required home that does not stand is an error; a retired
// home that stands again is an error. With no data file the
// leg runs unconfigured and records a notice.
import fs from "node:fs";
import path from "node:path";
import assert from "node:assert/strict";
import {
  formatResult,
  makeFinding,
  readJsonSafe,
  runScannerCli,
  withTempDir,
  writeFile,
} from "../../common.mjs";

export const META = { name: "chrome-membership", rule: "CHROME-MEMBERSHIP" };

function loadConfig(root) {
  const p = path.join(root, "tools", "gate", "data", `${META.name}.json`);
  if (!fs.existsSync(p)) return { config: null, error: null };
  const r = readJsonSafe(p);
  if (!r.ok) return { config: null, error: r.error };
  return { config: r.data, error: null };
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
    return formatResult({ name: META.name, population: { checks: 0 }, findings });
  }
  const required = config && Array.isArray(config.required) ? config.required : [];
  const retired = config && Array.isArray(config.retired) ? config.retired : [];
  if (required.length === 0 && retired.length === 0) {
    findings.push(makeFinding({
      rule: META.rule,
      path: ".",
      severity: "notice",
      category: "no-config",
      detail: "no required or retired homes provisioned; leg ran unconfigured",
    }));
    return formatResult({ name: META.name, population: { checks: 0 }, findings });
  }
  for (const rel of required) {
    if (!fs.existsSync(path.join(root, rel))) {
      findings.push(makeFinding({
        rule: META.rule,
        path: rel,
        severity: "error",
        category: "missing-home",
        detail: `required surface home ${rel} does not stand`,
      }));
    }
  }
  for (const rel of retired) {
    if (fs.existsSync(path.join(root, rel))) {
      findings.push(makeFinding({
        rule: META.rule,
        path: rel,
        severity: "error",
        category: "retired-home",
        detail: `retired surface home ${rel} stands again`,
      }));
    }
  }
  return formatResult({
    name: META.name,
    population: { checks: required.length + retired.length },
    findings,
  });
}

export function selfTest() {
  return withTempDir("gate_chrome_", (dir) => {
    writeFile(
      dir,
      "tools/gate/data/chrome-membership.json",
      JSON.stringify({ required: ["src/shell"], retired: ["src/app/App.tsx", "src/themes"] }),
    );
    writeFile(dir, "src/shell/App.tsx", "export const App = () => null;\n");
    assert.equal(scan(dir).verdict, "PASS");
    writeFile(dir, "src/app/App.tsx", "export const App = () => null;\n");
    const res = scan(dir);
    assert.equal(res.verdict, "FAIL");
    assert.ok(res.findings.some((f) => f.category === "retired-home"));
    return true;
  });
}

if (import.meta.url === `file://${process.argv[1]}`) {
  runScannerCli(META, scan, selfTest);
}
