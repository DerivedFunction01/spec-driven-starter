// Rendered snapshot consumer: block-separation. Grades the family's
// recorded evidence under the capture contract; see
// tools/gate/rendered-contract.md for the family form.
import { gradeRendered, renderedSelfTest } from "../../rendered-snapshot.mjs";
import { runScannerCli } from "../../common.mjs";

export const META = {
  name: "block-separation",
  rule: "RENDERED-BLOCK-SEPARATION",
  blurb: "Section and card separation check on the rendered surface",
};

export function scan(root) {
  return gradeRendered(root, META);
}

export function selfTest() {
  return renderedSelfTest(META);
}

if (import.meta.url === `file://${process.argv[1]}`) runScannerCli(META, scan, selfTest);
