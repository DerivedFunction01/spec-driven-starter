// Rendered snapshot consumer: parity. Grades the family's
// recorded evidence under the capture contract; see
// tools/gate/rendered-contract.md for the family form.

import { runScannerCli } from "../../common.mjs";
import { gradeRendered, renderedSelfTest } from "../../rendered-snapshot.mjs";

export const META = {
  name: "parity",
  rule: "RENDERED-PARITY",
  blurb: "Rendered parity check against the declared reference states",
};

export function scan(root) {
  return gradeRendered(root, META);
}

export function selfTest() {
  return renderedSelfTest(META);
}

if (import.meta.url === `file://${process.argv[1]}`) runScannerCli(META, scan, selfTest);
