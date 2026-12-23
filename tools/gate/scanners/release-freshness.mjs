/**
 * Scanner: release-freshness
 * Rule: RELEASE-FRESHNESS
 *
 * Mechanism: a release manifest is a claim about built artifacts,
 * and the claim is checked against the artifacts themselves. The
 * manifest declares an artifacts map — each entry a path, a byte
 * count, and a sha256 — and every entry must name a file that
 * exists with exactly those bytes and that hash. A stale manifest
 * (an artifact rebuilt, a hash unrefreshed) fails closed: the
 * release face is wrong until the manifest is regenerated.
 *
 * Data (target-supplied, tools/gate/data/release-freshness.json):
 *   { "manifests": ["RELEASE-MANIFEST.json"],
 *     "requiredFields": [] }
 * With no data file, a manifest standing at a default path is
 * checked (a tree carrying one claims the discipline); with a data
 * file, every manifest it names must stand and be fresh — an armed
 * leg whose manifest is missing fails. requiredFields names the
 * scalar fields each manifest must carry as non-empty strings;
 * the field list is the project's release vocabulary, so the
 * default is empty and the artifacts contract is the mechanism.
 *
 * Adaptation (from the tracker gate's release-manifest-freshness):
 * Keeps: the artifacts contract (path, bytes, sha256 per entry),
 * hash-and-bytes freshness against the tree, and the fail-closed
 * posture.
 * Drops: the hardcoded scalar field list (release_id, version,
 * generated_at, built_at, base_candidate) — release vocabulary,
 * now data; the single fixed manifest filename — a project may
 * carry several release faces, named in data; and the tracker's
 * bespoke CLI and JSON output form — the generic leg rides the
 * gate's one registration and result form.
 *
 * Seam: the overhaul plan's step 3 names a "manifest-freshness"
 * lift and step 5 names this release-manifest form; on inspection
 * of the tracker gate they are one mechanism — the tracker carries
 * exactly one freshness scanner, this one's source. This module is
 * that mechanism's generic form; a second module built from the
 * same source would be a duplicate, and the seam is named here so
 * the two steps land one scanner between them.
 */
import fs from "node:fs";
import path from "node:path";
import assert from "node:assert/strict";
import {
  formatResult,
  makeFinding,
  readJsonSafe,
  relPath,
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
    findings.push(makeFinding({
      rule: META.rule,
      path: "tools/gate/data/release-freshness.json",
      severity: "error",
      category: "invalid-data",
      detail: `data file does not parse: ${badData}`,
    }));
    return formatResult({ name: META.name, population: { manifests: 0, artifacts: 0 }, findings });
  }
  let manifests = 0;
  let artifacts = 0;
  for (const rel of data.manifests) {
    const mp = path.join(root, rel);
    if (!fs.existsSync(mp)) {
      if (armed) {
        findings.push(makeFinding({
          rule: META.rule,
          path: rel,
          severity: "error",
          category: "manifest-missing",
          detail: "data declares this release manifest; it does not stand",
        }));
      }
      continue;
    }
    manifests += 1;
    const parsed = readJsonSafe(mp);
    if (!parsed.ok || !parsed.data || typeof parsed.data !== "object") {
      findings.push(makeFinding({
        rule: META.rule,
        path: rel,
        severity: "error",
        category: "manifest-parse",
        detail: `release manifest does not parse: ${parsed.error || "not an object"}`,
      }));
      continue;
    }
    const manifest = parsed.data;
    for (const field of data.requiredFields) {
      if (typeof manifest[field] !== "string" || manifest[field].trim() === "") {
        findings.push(makeFinding({
          rule: META.rule,
          path: rel,
          severity: "error",
          category: "manifest-field",
          detail: `missing or empty scalar field: ${field}`,
        }));
      }
    }
    const map = manifest.artifacts;
    if (!map || typeof map !== "object" || Array.isArray(map) || Object.keys(map).length === 0) {
      findings.push(makeFinding({
        rule: META.rule,
        path: rel,
        severity: "error",
        category: "artifacts-empty",
        detail: "artifacts map missing or empty",
      }));
      continue;
    }
    for (const [key, entry] of Object.entries(map)) {
      artifacts += 1;
      if (!entry || typeof entry.path !== "string" || typeof entry.bytes !== "number" || typeof entry.sha256 !== "string") {
        findings.push(makeFinding({
          rule: META.rule,
          path: rel,
          severity: "error",
          category: "entry-invalid",
          detail: `artifact "${key}" must declare path, bytes, and sha256`,
        }));
        continue;
      }
      const full = path.join(root, entry.path);
      if (!fs.existsSync(full)) {
        findings.push(makeFinding({
          rule: META.rule,
          path: rel,
          severity: "error",
          category: "artifact-missing",
          detail: `artifact "${key}" names a file that does not stand: ${entry.path}`,
        }));
        continue;
      }
      const buf = fs.readFileSync(full);
      if (buf.length !== entry.bytes) {
        findings.push(makeFinding({
          rule: META.rule,
          path: rel,
          severity: "error",
          category: "bytes-stale",
          detail: `artifact "${key}" (${entry.path}): manifest declares ${entry.bytes} bytes, tree carries ${buf.length}`,
        }));
      }
      const actualSha = sha256Hex(buf);
      if (actualSha !== entry.sha256) {
        findings.push(makeFinding({
          rule: META.rule,
          path: rel,
          severity: "error",
          category: "sha256-stale",
          detail: `artifact "${key}" (${entry.path}): manifest hash does not match the file in tree`,
        }));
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
    writeFile(dir, "RELEASE-MANIFEST.json", JSON.stringify({
      version: "1.0.0",
      artifacts: { app: { path: "app.html", bytes: Buffer.byteLength(html), sha256: sha } },
    }));
    assert.equal(scan(dir).verdict, "PASS");
    // A rebuilt artifact with an unrefreshed manifest convicts.
    writeFile(dir, "app.html", html + " ");
    assert.equal(scan(dir).verdict, "FAIL");
    // An armed leg whose manifest is missing fails closed.
    writeFile(dir, "tools/gate/data/release-freshness.json", JSON.stringify({ manifests: ["dist/RELEASE.json"] }));
    assert.equal(scan(dir).verdict, "FAIL");
    return true;
  });
}

if (import.meta.url === `file://${process.argv[1]}`) runScannerCli(META, scan, selfTest);
