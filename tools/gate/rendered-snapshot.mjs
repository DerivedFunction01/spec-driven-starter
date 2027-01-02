// Shared base for the rendered snapshot family: load,
// validate, and grade one family's evidence snapshot under
// the capture contract (rendered-contract.md). Pure stdlib.

import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  formatResult,
  makeFinding,
  readJsonSafe,
  sha256Hex,
  withTempDir,
  writeFile,
} from "./common.mjs";

const GATE_DIR = path.dirname(fileURLToPath(import.meta.url));
export const SNAPSHOT_SCHEMA = JSON.parse(
  fs.readFileSync(path.join(GATE_DIR, "rendered-snapshot-schema.json"), "utf8"),
);
const FIXTURES_DIR = path.join(GATE_DIR, "fixtures", "rendered");

function typeOk(value, type) {
  switch (type) {
    case "string":
      return typeof value === "string";
    case "integer":
      return Number.isInteger(value);
    case "number":
      return typeof value === "number" && Number.isFinite(value);
    case "object":
      return value !== null && typeof value === "object" && !Array.isArray(value);
    case "array":
      return Array.isArray(value);
    case "boolean":
      return typeof value === "boolean";
    default:
      return false;
  }
}

function checkFields(obj, spec, where, problems) {
  for (const [field, type] of Object.entries(spec || {})) {
    if (!(field in obj)) {
      problems.push(`${where}: missing required field "${field}"`);
    } else if (!typeOk(obj[field], type)) {
      problems.push(`${where}: field "${field}" is not a ${type}`);
    }
  }
}

// Validate one parsed snapshot against the schema data file:
// envelope, scanner identity, per-family facts, violation form.
export function validateSnapshot(familyName, data) {
  const fam = SNAPSHOT_SCHEMA.families[familyName];
  const problems = [];
  if (!fam) return [`unknown rendered family "${familyName}"`];
  if (!data || typeof data !== "object" || Array.isArray(data)) {
    return ["snapshot is not a JSON object"];
  }
  checkFields(data, SNAPSHOT_SCHEMA.envelope.required, "envelope", problems);
  for (const [field, type] of Object.entries(SNAPSHOT_SCHEMA.envelope.optional)) {
    if (field in data && !typeOk(data[field], type)) {
      problems.push(`envelope: field "${field}" is not a ${type}`);
    }
  }
  if (data.schema !== SNAPSHOT_SCHEMA.schema_id) {
    problems.push(
      `envelope: schema is ${JSON.stringify(data.schema)}, expected "${SNAPSHOT_SCHEMA.schema_id}"`,
    );
  }
  if (data.scanner !== familyName) {
    problems.push(`envelope: scanner is ${JSON.stringify(data.scanner)}, expected "${familyName}"`);
  }
  if (data.facts && typeof data.facts === "object") {
    checkFields(data.facts, fam.facts_required, "facts", problems);
    if (fam.items_field && Array.isArray(data.facts[fam.items_field])) {
      const items = data.facts[fam.items_field];
      if (items.length < (fam.min_items || 0)) {
        problems.push(
          `facts.${fam.items_field}: ${items.length} item(s), minimum is ${fam.min_items}`,
        );
      }
      items.forEach((item, i) => {
        if (item && typeof item === "object") {
          checkFields(item, fam.item_required, `facts.${fam.items_field}[${i}]`, problems);
        } else {
          problems.push(`facts.${fam.items_field}[${i}]: not an object`);
        }
      });
    }
  }
  if (Array.isArray(data.violations)) {
    data.violations.forEach((v, i) => {
      if (typeof v === "string") return;
      if (v && typeof v === "object" && typeof v.message === "string") return;
      problems.push(`violations[${i}]: neither a string nor an object with a message`);
    });
  }
  return problems;
}

export function snapshotRel(familyName) {
  return path.posix.join(SNAPSHOT_SCHEMA.snapshot_dir, SNAPSHOT_SCHEMA.families[familyName].file);
}

// Load and classify one family's snapshot: missing, invalid,
// or ok, with validation problems named for the invalid case.
export function loadRenderedSnapshot(root, familyName) {
  const rel = snapshotRel(familyName);
  const full = path.join(root, rel);
  if (!fs.existsSync(full)) return { state: "missing", rel, snapshot: null, problems: [] };
  const parsed = readJsonSafe(full);
  if (!parsed.ok || !parsed.data) {
    return { state: "invalid", rel, snapshot: null, problems: [parsed.error || "invalid JSON"] };
  }
  const problems = validateSnapshot(familyName, parsed.data);
  if (problems.length > 0) return { state: "invalid", rel, snapshot: parsed.data, problems };
  return { state: "ok", rel, snapshot: parsed.data, problems: [] };
}

// The family grade, shared by every consumer: fail closed on a
// missing or invalid snapshot, fail on a stale fingerprint,
// and grade the recorded violations as errors.
export function gradeRendered(root, meta) {
  const familyName = meta.name;
  const { state, rel, snapshot, problems } = loadRenderedSnapshot(root, familyName);
  const findings = [];
  if (state === "missing") {
    findings.push(
      makeFinding({
        rule: meta.rule,
        path: rel,
        severity: "error",
        category: "missing-snapshot",
        detail: `${meta.blurb} - FAIL_CLOSED: required rendered evidence snapshot missing; capture and attach ${rel}`,
      }),
    );
    return formatResult({
      name: familyName,
      population: { snapshot: 0, mode: "missing-snapshot" },
      findings,
    });
  }
  if (state === "invalid") {
    for (const p of problems) {
      findings.push(
        makeFinding({
          rule: meta.rule,
          path: rel,
          severity: "error",
          category: "invalid-snapshot",
          detail: p,
        }),
      );
    }
    return formatResult({
      name: familyName,
      population: { snapshot: 1, mode: "invalid-snapshot" },
      findings,
    });
  }
  const fp = snapshot.artifact_sha256;
  const artifactFull = path.join(root, snapshot.artifact);
  if (typeof fp === "string" && fp.length > 0 && fs.existsSync(artifactFull)) {
    const actual = sha256Hex(fs.readFileSync(artifactFull));
    if (actual !== fp) {
      findings.push(
        makeFinding({
          rule: meta.rule,
          path: rel,
          severity: "error",
          category: "stale-snapshot",
          detail: `snapshot fingerprint does not match ${snapshot.artifact}; re-capture the rendered evidence`,
        }),
      );
    }
  } else {
    findings.push(
      makeFinding({
        rule: meta.rule,
        path: rel,
        severity: "notice",
        category: "freshness-unverified",
        detail:
          "snapshot carries no fingerprint for an artifact in this tree; freshness is unverified",
      }),
    );
  }
  for (const v of snapshot.violations) {
    const isObj = v && typeof v === "object";
    findings.push(
      makeFinding({
        rule: meta.rule,
        path: rel,
        severity: "error",
        category: `${familyName}-violation`,
        detail: isObj ? v.message : String(v),
      }),
    );
  }
  return formatResult({
    name: familyName,
    population: { snapshot: 1, violations: snapshot.violations.length, mode: "snapshot" },
    findings,
  });
}

// The family self-test, run over the committed fixtures: a
// missing snapshot fails closed, the clean fixture passes,
// the convicted fixture convicts with its violation count.
export function renderedSelfTest(meta, extraFn = null) {
  return withTempDir(`gate_${meta.name.replace(/-/g, "_")}_`, (dir) => {
    const rel = snapshotRel(meta.name);
    const missing = gradeRendered(dir, meta);
    assert.equal(missing.verdict, "FAIL");
    assert.ok(missing.findings.some((f) => f.category === "missing-snapshot"));
    const clean = fs.readFileSync(path.join(FIXTURES_DIR, `${meta.name}.clean.json`), "utf8");
    writeFile(dir, rel, clean);
    assert.equal(gradeRendered(dir, meta).verdict, "PASS");
    const convictedRaw = fs.readFileSync(
      path.join(FIXTURES_DIR, `${meta.name}.convicted.json`),
      "utf8",
    );
    writeFile(dir, rel, convictedRaw);
    const convicted = gradeRendered(dir, meta);
    assert.equal(convicted.verdict, "FAIL");
    assert.equal(convicted.errors, JSON.parse(convictedRaw).violations.length);
    if (extraFn) extraFn(dir, meta);
    return true;
  });
}
