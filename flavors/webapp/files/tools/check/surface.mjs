// The surface checks composed: raw elements, value slots,
// and dead classes over the project's surfaces, graded
// against the allowlist data in tools/check-data.mjs.
import {
  DEAD_CLASS_ALLOWLIST,
  RAW_ELEMENT_ALLOWLIST,
  VALUE_SLOT_ALLOWLIST,
} from "../check-data.mjs";
import { deadClassFindings } from "./dead-classes.mjs";
import { rawElementFindings } from "./raw-elements.mjs";
import { valueSlotFindings } from "./value-slots.mjs";

export function surfaceChecks(root) {
  console.log("==> surface checks (raw elements, value slots, dead classes)");
  const findings = [
    ...rawElementFindings(root, RAW_ELEMENT_ALLOWLIST),
    ...valueSlotFindings(root, VALUE_SLOT_ALLOWLIST),
    ...deadClassFindings(root, DEAD_CLASS_ALLOWLIST),
  ];
  for (const finding of findings) {
    console.error(`    ${finding}`);
  }
  if (findings.length > 0) {
    console.error(`==> surface checks: ${findings.length} finding(s)`);
    return 1;
  }
  console.log("==> surface checks clean");
  return 0;
}
