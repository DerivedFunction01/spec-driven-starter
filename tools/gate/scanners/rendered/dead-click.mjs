// Rendered snapshot consumer: dead-click. Grades the family's
// recorded evidence under the capture contract; see
// tools/gate/rendered-contract.md for the family form.

import { runScannerCli } from "../../common.mjs";
import { gradeRendered, renderedSelfTest } from "../../rendered-snapshot.mjs";

export const META = {
  name: "dead-click",
  rule: "RENDERED-DEAD-CLICK",
  blurb: "Interactive control dead-click audit on the rendered surface",
};

export function scan(root) {
  return gradeRendered(root, META);
}

export function selfTest() {
  return renderedSelfTest(META);
}

if (import.meta.url === `file://${process.argv[1]}`) runScannerCli(META, scan, selfTest);
