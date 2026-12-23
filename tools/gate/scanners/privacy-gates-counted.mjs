/**
 * Scanner: privacy-gates-counted
 * Rule: PRIVACY-GATES-COUNTED
 *
 * Mechanism: every collection manifest in the tree declares its
 * privacy exclusions in counted form, and no asset carried beside a
 * manifest is a zero-byte file. A declaration is counted when it is
 * a list (its length is the count) or an object {count, items} whose
 * count equals the length of items; any other shape is a declaration
 * that cannot be counted and fails. A manifest with no declaration,
 * or an empty one, is a notice: the absence is on the record, never
 * silent. An asset file of zero bytes beside a manifest is an error:
 * an empty asset is a stand-in wearing an asset's name.
 *
 * Data (target-supplied, tools/gate/data/privacy-gates-counted.json):
 *   { "manifestName": "manifest.json", "field": "privacy_exclusions",
 *     "assetDirs": ["assets"] }
 * Defaults are as shown; a data file overrides any subset.
 *
 * Adaptation (from the tracker gate's privacy-gate-counted):
 * Keeps: the counted-declaration check, the missing/empty
 * declaration as a notice, and the zero-byte asset as an error.
 * Drops: pack discovery (the tracker's packs/<pack>/manifest.json
 * layout) — collection layout is the target's, so the generic form
 * finds manifests by name anywhere in the tree; the field name
 * privacy_exclusions_enforced — the tracker's manifest vocabulary,
 * now data with a generic default; and the MAKING-PLAN provenance
 * citation, which is the tracker's programme record, not a rule.
 * Adds: the {count, items} declaration shape with count verified
 * against items — the declared-count-matches-enumerated-count
 * kernel the tracker family carries in its register-drift leg.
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
  walkFiles,
  withTempDir,
  writeFile,
} from "../common.mjs";

export const META = { name: "privacy-gates-counted", rule: "PRIVACY-GATES-COUNTED" };

const DEFAULTS = {
  manifestName: "manifest.json",
  field: "privacy_exclusions",
  assetDirs: ["assets"],
};

function loadData(root) {
  const p = path.join(root, "tools", "gate", "data", "privacy-gates-counted.json");
  if (!fs.existsSync(p)) return { data: { ...DEFAULTS }, badData: null };
  const parsed = readJsonSafe(p);
  if (!parsed.ok) return { data: { ...DEFAULTS }, badData: parsed.error };
  return { data: { ...DEFAULTS, ...parsed.data }, badData: null };
}

export function scan(root) {
  const { data, badData } = loadData(root);
  const findings = [];
  if (badData) {
    findings.push(makeFinding({
      rule: META.rule,
      path: "tools/gate/data/privacy-gates-counted.json",
      severity: "error",
      category: "invalid-data",
      detail: `data file does not parse: ${badData}`,
    }));
    return formatResult({ name: META.name, population: { manifests: 0, checked: 0, assets: 0 }, findings });
  }
  const manifests = walkFiles(root, [".json"]).filter(
    (f) => path.basename(f) === data.manifestName,
  );
  let checked = 0;
  let assets = 0;
  for (const mp of manifests) {
    const rel = relPath(root, mp);
    const parsed = readJsonSafe(mp);
    if (!parsed.ok || !parsed.data || typeof parsed.data !== "object") {
      findings.push(makeFinding({
        rule: META.rule,
        path: rel,
        severity: "error",
        category: "invalid-manifest",
        detail: `manifest does not parse, so its privacy declaration cannot be verified: ${parsed.error || "not an object"}`,
      }));
      continue;
    }
    checked += 1;
    const decl = parsed.data[data.field];
    if (decl === undefined) {
      findings.push(makeFinding({
        rule: META.rule,
        path: rel,
        severity: "notice",
        category: "no-declaration",
        detail: `manifest declares no ${data.field}; the absence is recorded, not assumed`,
      }));
    } else if (Array.isArray(decl)) {
      if (decl.length === 0) {
        findings.push(makeFinding({
          rule: META.rule,
          path: rel,
          severity: "notice",
          category: "empty-declaration",
          detail: `${data.field} is declared as an empty list`,
        }));
      }
    } else if (typeof decl === "object" && decl !== null && Array.isArray(decl.items)) {
      if (typeof decl.count !== "number" || decl.count !== decl.items.length) {
        findings.push(makeFinding({
          rule: META.rule,
          path: rel,
          severity: "error",
          category: "count-mismatch",
          detail: `declared count ${JSON.stringify(decl.count)} disagrees with enumerated items ${decl.items.length}`,
        }));
      } else if (decl.items.length === 0) {
        findings.push(makeFinding({
          rule: META.rule,
          path: rel,
          severity: "notice",
          category: "empty-declaration",
          detail: `${data.field} is declared with a count of zero`,
        }));
      }
    } else {
      findings.push(makeFinding({
        rule: META.rule,
        path: rel,
        severity: "error",
        category: "uncounted-declaration",
        detail: `${data.field} is declared in a form that cannot be counted (a list, or {count, items})`,
      }));
    }
    const dir = path.dirname(mp);
    for (const ad of data.assetDirs) {
      for (const f of walkFiles(path.join(dir, ad))) {
        assets += 1;
        if (fs.statSync(f).size === 0) {
          findings.push(makeFinding({
            rule: META.rule,
            path: relPath(root, f),
            severity: "error",
            category: "empty-asset",
            detail: "zero-byte asset file beside a manifest",
          }));
        }
      }
    }
  }
  return formatResult({
    name: META.name,
    population: { manifests: manifests.length, checked, assets },
    findings,
  });
}

export function selfTest() {
  return withTempDir("gate_privcount_", (dir) => {
    writeFile(dir, "packs/alpha/assets/a.svg", "<svg/>");
    writeFile(dir, "packs/alpha/manifest.json", JSON.stringify({ privacy_exclusions: ["ex-1"] }));
    assert.equal(scan(dir).verdict, "PASS");
    // Counted object form with a lying count convicts.
    writeFile(dir, "packs/alpha/manifest.json", JSON.stringify({ privacy_exclusions: { count: 3, items: ["ex-1"] } }));
    assert.equal(scan(dir).verdict, "FAIL");
    // An uncounted shape convicts.
    writeFile(dir, "packs/alpha/manifest.json", JSON.stringify({ privacy_exclusions: "internal-only" }));
    assert.equal(scan(dir).verdict, "FAIL");
    // A missing declaration is a notice, not a failure.
    writeFile(dir, "packs/alpha/manifest.json", JSON.stringify({ name: "alpha" }));
    const noticed = scan(dir);
    assert.equal(noticed.verdict, "PASS");
    assert.equal(noticed.notices, 1);
    // A zero-byte asset convicts.
    writeFile(dir, "packs/alpha/manifest.json", JSON.stringify({ privacy_exclusions: ["ex-1"] }));
    writeFile(dir, "packs/alpha/assets/empty.svg", "");
    assert.equal(scan(dir).verdict, "FAIL");
    return true;
  });
}

if (import.meta.url === `file://${process.argv[1]}`) runScannerCli(META, scan, selfTest);
