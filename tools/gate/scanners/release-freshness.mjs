// Scanner: release-freshness (rule RELEASE-FRESHNESS). A release
// manifest's artifact claims checked against the artifacts; full
// mechanism and adaptation in tools/gate/scanners.md.

import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import {
  formatResult,
  makeFinding,
  readJsonSafe,
  runScannerCli,
  sha256Hex,
  withTempDir,
  writeFile,
} from "../common.mjs";

export const META = { name: "release-freshness", rule: "RELEASE-FRESHNESS" };

const DEFAULTS = { manifests: ["RELEASE-MANIFEST.json"], requiredFields: [] };

function loadData(root) {
  const p = path.join(root, "tools", "gate", "data", "release-freshness.json");
  if (!fs.existsSync(p)) return { data: { ...DEFAULTS }, armed: false, badData: null };
  const parsed = readJsonSafe(p);
  if (!parsed.ok) return { data: { ...DEFAULTS }, armed: true, badData: parsed.error };
  return { data: { ...DEFAULTS, ...parsed.data }, armed: true, badData: null };
}

export function scan(root) {
  const { data, armed, badData } = loadData(root);
  const findings = [];
  if (badData) {
    findings.push(
      makeFinding({
        rule: META.rule,
        path: "tools/gate/data/release-freshness.json",
        severity: "error",
        category: "invalid-data",
        detail: `data file does not parse: ${badData}`,
      }),
    );
    return formatResult({ name: META.name, population: { manifests: 0, artifacts: 0 }, findings });
  }
  let manifests = 0;
  let artifacts = 0;
  for (const rel of data.manifests) {
    const mp = path.join(root, rel);
    if (!fs.existsSync(mp)) {
      if (armed) {
        findings.push(
          makeFinding({
            rule: META.rule,
            path: rel,
            severity: "error",
            category: "manifest-missing",
            detail: "data declares this release manifest; it does not stand",
          }),
        );
      }
      continue;
    }
    manifests += 1;
    const parsed = readJsonSafe(mp);
    if (!parsed.ok || !parsed.data || typeof parsed.data !== "object") {
      findings.push(
        makeFinding({
          rule: META.rule,
          path: rel,
          severity: "error",
          category: "manifest-parse",
          detail: `release manifest does not parse: ${parsed.error || "not an object"}`,
        }),
      );
      continue;
    }
    const manifest = parsed.data;
    for (const field of data.requiredFields) {
      if (typeof manifest[field] !== "string" || manifest[field].trim() === "") {
        findings.push(
          makeFinding({
            rule: META.rule,
            path: rel,
            severity: "error",
            category: "manifest-field",
            detail: `missing or empty scalar field: ${field}`,
          }),
        );
      }
    }
    const map = manifest.artifacts;
    if (!map || typeof map !== "object" || Array.isArray(map) || Object.keys(map).length === 0) {
      findings.push(
        makeFinding({
          rule: META.rule,
          path: rel,
          severity: "error",
          category: "artifacts-empty",
          detail: "artifacts map missing or empty",
        }),
      );
      continue;
    }
    for (const [key, entry] of Object.entries(map)) {
      artifacts += 1;
      if (
        !entry ||
        typeof entry.path !== "string" ||
        typeof entry.bytes !== "number" ||
        typeof entry.sha256 !== "string"
      ) {
        findings.push(
          makeFinding({
            rule: META.rule,
            path: rel,
            severity: "error",
            category: "entry-invalid",
            detail: `artifact "${key}" must declare path, bytes, and sha256`,
          }),
        );
        continue;
      }
      const full = path.join(root, entry.path);
      if (!fs.existsSync(full)) {
        findings.push(
          makeFinding({
            rule: META.rule,
            path: rel,
            severity: "error",
            category: "artifact-missing",
            detail: `artifact "${key}" names a file that does not stand: ${entry.path}`,
          }),
        );
        continue;
      }
      const buf = fs.readFileSync(full);
      if (buf.length !== entry.bytes) {
        findings.push(
          makeFinding({
            rule: META.rule,
            path: rel,
            severity: "error",
            category: "bytes-stale",
            detail: `artifact "${key}" (${entry.path}): manifest declares ${entry.bytes} bytes, tree carries ${buf.length}`,
          }),
        );
      }
      const actualSha = sha256Hex(buf);
      if (actualSha !== entry.sha256) {
        findings.push(
          makeFinding({
            rule: META.rule,
            path: rel,
            severity: "error",
            category: "sha256-stale",
            detail: `artifact "${key}" (${entry.path}): manifest hash does not match the file in tree`,
          }),
        );
      }
    }
  }
  return formatResult({
    name: META.name,
    population: { manifests, artifacts },
    findings,
  });
}

export function selfTest() {
  return withTempDir("gate_relfresh_", (dir) => {
    const html = "<!doctype html><title>ok</title>";
    writeFile(dir, "app.html", html);
    const sha = sha256Hex(Buffer.from(html, "utf8"));
    writeFile(
      dir,
      "RELEASE-MANIFEST.json",
      JSON.stringify({
        version: "1.0.0",
        artifacts: { app: { path: "app.html", bytes: Buffer.byteLength(html), sha256: sha } },
      }),
    );
    assert.equal(scan(dir).verdict, "PASS");
    // A rebuilt artifact with an unrefreshed manifest convicts.
    writeFile(dir, "app.html", `${html} `);
    assert.equal(scan(dir).verdict, "FAIL");
    // An armed leg whose manifest is missing fails closed.
    writeFile(
      dir,
      "tools/gate/data/release-freshness.json",
      JSON.stringify({ manifests: ["dist/RELEASE.json"] }),
    );
    assert.equal(scan(dir).verdict, "FAIL");
    return true;
  });
}

if (import.meta.url === `file://${process.argv[1]}`) runScannerCli(META, scan, selfTest);
