// Rendered snapshot consumer: geometry. Grades the family's
// recorded evidence under the capture contract; see
// tools/gate/rendered-contract.md for the family form.
import fs from "node:fs";
import assert from "node:assert/strict";
import {
  gradeRendered,
  renderedSelfTest,
  snapshotRel,
} from "../../rendered-snapshot.mjs";
import { runScannerCli, sha256Hex, writeFile } from "../../common.mjs";

export const META = {
  name: "geometry",
  rule: "RENDERED-GEOMETRY",
  blurb: "Bounding-box, overlap, and overflow geometry check on the rendered surface",
};

export function scan(root) {
  return gradeRendered(root, META);
}

// Beyond the family cases: a fingerprint that no longer
// matches the artifact in the tree convicts as stale, and a
// matching fingerprint clears the freshness finding.
function staleCases(dir, meta) {
  const rel = snapshotRel(meta.name);
  const fixture = JSON.parse(
    fs.readFileSync(
      new URL("../../fixtures/rendered/geometry.stale.json", import.meta.url),
      "utf8",
    ),
  );
  writeFile(dir, "artifact.html", "<!doctype html><title>stale case</title>\n");
  writeFile(dir, rel, JSON.stringify(fixture));
  const stale = gradeRendered(dir, meta);
  assert.equal(stale.verdict, "FAIL");
  assert.ok(stale.findings.some((f) => f.category === "stale-snapshot"));
  const fresh = { ...fixture, artifact_sha256: sha256Hex(fs.readFileSync(`${dir}/artifact.html`)) };
  writeFile(dir, rel, JSON.stringify(fresh));
  const ok = gradeRendered(dir, meta);
  assert.equal(ok.verdict, "PASS");
  assert.ok(!ok.findings.some((f) => f.category === "stale-snapshot"));
}

export function selfTest() {
  return renderedSelfTest(META, staleCases);
}

if (import.meta.url === `file://${process.argv[1]}`) runScannerCli(META, scan, selfTest);
