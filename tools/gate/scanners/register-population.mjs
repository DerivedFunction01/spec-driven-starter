// Scanner: register-population (rule REGISTER-POPULATION).
// Convicts a declared selection key populated under its
// declared share of a register's rows; full mechanism in
// tools/gate/scanners.md.

import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import {
  formatResult,
  makeFinding,
  readJsonSafe,
  readTextSafe,
  runScannerCli,
  withTempDir,
  writeFile,
} from "../common.mjs";

export const META = { name: "register-population", rule: "REGISTER-POPULATION" };

const DEFAULTS = { registers: [] };

function loadData(root) {
  const p = path.join(root, "tools", "gate", "data", "register-population.json");
  if (!fs.existsSync(p)) return { data: { ...DEFAULTS }, badData: null };
  const parsed = readJsonSafe(p);
  if (!parsed.ok) return { data: { ...DEFAULTS }, badData: parsed.error };
  return { data: { ...DEFAULTS, ...parsed.data }, badData: null };
}

function parseRows(text) {
  const trimmed = text.trim();
  if (!trimmed) return [];
  if (trimmed.startsWith("[")) return JSON.parse(trimmed);
  return trimmed
    .split(/\r?\n/)
    .filter((l) => l.trim())
    .map((l) => JSON.parse(l));
}

export function scan(root) {
  const { data, badData } = loadData(root);
  const findings = [];
  if (badData) {
    findings.push(
      makeFinding({
        rule: META.rule,
        path: "tools/gate/data/register-population.json",
        severity: "error",
        category: "invalid-data",
        detail: `data file does not parse: ${badData}`,
      }),
    );
    return formatResult({ name: META.name, population: { files: 0, lines: 0 }, findings });
  }
  let files = 0;
  let lines = 0;
  for (const reg of data.registers) {
    files += 1;
    const full = path.join(root, reg.file);
    const text = readTextSafe(full);
    if (text === null) {
      findings.push(
        makeFinding({
          rule: META.rule,
          path: reg.file,
          severity: "error",
          category: "fail-closed",
          detail: "declared register could not be read",
        }),
      );
      continue;
    }
    let rows;
    try {
      rows = parseRows(text);
    } catch (err) {
      findings.push(
        makeFinding({
          rule: META.rule,
          path: reg.file,
          severity: "error",
          category: "invalid-data",
          detail: `register does not parse as JSON rows: ${err.message}`,
        }),
      );
      continue;
    }
    lines += rows.length;
    const populated = rows.filter((r) => {
      const v = r[reg.key];
      return v !== undefined && v !== null && v !== "";
    }).length;
    const minShare = reg.min_share === undefined ? 1 : reg.min_share;
    const share = rows.length === 0 ? 0 : populated / rows.length;
    if (share < minShare) {
      findings.push(
        makeFinding({
          rule: META.rule,
          path: reg.file,
          severity: "error",
          category: "key-underpopulated",
          detail: `selection key "${reg.key}" is populated on ${populated} of ${rows.length} rows (share ${share.toFixed(3)}), under the declared minimum ${minShare}`,
        }),
      );
    }
  }
  return formatResult({ name: META.name, population: { files, lines }, findings });
}

export function selfTest() {
  return withTempDir("gate_regpop_", (dir) => {
    writeFile(
      dir,
      "ledger.jsonl",
      '{"id": "A", "owner": "narrative"}\n{"id": "B"}\n{"id": "C"}\n{"id": "D"}\n',
    );
    writeFile(
      dir,
      "tools/gate/data/register-population.json",
      JSON.stringify({
        registers: [{ file: "ledger.jsonl", key: "owner" }],
      }),
    );
    const res = scan(dir);
    assert.equal(res.errors, 1);
    assert.equal(res.verdict, "FAIL");
    writeFile(
      dir,
      "tools/gate/data/register-population.json",
      JSON.stringify({
        registers: [{ file: "ledger.jsonl", key: "owner", min_share: 0.25 }],
      }),
    );
    assert.equal(scan(dir).verdict, "PASS");
    return true;
  });
}

if (import.meta.url === `file://${process.argv[1]}`) runScannerCli(META, scan, selfTest);
