#!/usr/bin/env bun
// verify-contrast.mjs — runs every contrast part and the spend census
// (contrast-parts.mjs, contrast-census.mjs) and prints their counts.
// Text pairs hold a fatal 4.5:1, non-text families 3:1. Exit 1 on any failure.

import {
  buttonChecked, buttonFailures, checked, contentChecked,
  contentFailures, failures, solidChecked, solidFailures,
  tintChecked, tintFailures,
} from "./contrast-parts.mjs";
import {
  borderSpendKeys6, censusFailures6, componentFiles6,
  focusSpends6, mix6Checked, mix6Failures, mixCensusFailures6,
  mixSpendsClassified6, ntChecked, ntFailures, outlineNoneCount6,
} from "./contrast-census.mjs";

console.log(
  `verify-contrast: ${checked} status-text/surface pairs checked, ` +
    `${contentChecked} content/surface pairs checked, ` +
    `${failures + contentFailures} failure(s)`,
);
console.log(
  `verify-contrast: ${tintChecked} text-on-tint pairs checked (Part 3), ` +
    `${tintFailures} failure(s)`,
);
console.log(
  `verify-contrast: ${solidChecked} text-on-solid pairs checked (Part 4), ` +
    `${solidFailures} failure(s)`,
);
console.log(
  `verify-contrast: ${buttonChecked} button-state pairs checked (Part 5), ` +
    `${buttonFailures} failure(s)`,
);
console.log(
  `verify-contrast: ${ntChecked} non-text pairs checked (Part 6), ` +
    `${ntFailures} failure(s)`,
);
console.log(
  `verify-contrast: spend census (Part 6): ${componentFiles6.length} files scanned, ` +
    `${focusSpends6} focus spends, ${outlineNoneCount6} outline-none classified, ` +
    `${borderSpendKeys6.size} border spends classified, ${censusFailures6} failure(s)`,
);
console.log(
  `verify-contrast: ${mix6Checked} composite text pairs checked (Part 6), ` +
    `${mix6Failures} failure(s)`,
);
console.log(
  `verify-contrast: color-mix census (Part 6): ${componentFiles6.length} files scanned, ` +
    `${mixSpendsClassified6} color-mix spends classified, ${mixCensusFailures6} failure(s)`,
);
process.exit(
  failures ||
    contentFailures ||
    tintFailures ||
    solidFailures ||
    buttonFailures ||
    ntFailures ||
    censusFailures6 ||
    mix6Failures ||
    mixCensusFailures6
    ? 1
    : 0,
);

