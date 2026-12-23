// Value slots: a slot that caps its width and clips its
// text is a finding; values wrap or rows stack, never clip.
// The allowlist audits itself: malformed and stale entries
// are findings of their own.
import { readFileSync } from "node:fs";
import { relative } from "node:path";
import { cssBlocks, slotViolation } from "./css.mjs";
import { lineOf, stylesheetFiles } from "./walk.mjs";

export function valueSlotFindings(root, allowlist) {
  const findings = [];
  const matched = new Set();
  for (const entry of allowlist) {
    if (!entry.file || !entry.selector || !entry.reason) {
      findings.push(
        "value-slots allowlist: an entry with an empty file, selector, or reason fails the check — the allowlist audits itself",
      );
    }
  }
  for (const file of stylesheetFiles(root)) {
    const rel = relative(root, file);
    const content = readFileSync(file, "utf8");
    for (const block of cssBlocks(content)) {
      const kind = slotViolation(block.body);
      if (!kind) {
        continue;
      }
      const key = `${rel}|${block.selector}`;
      const exempt = allowlist.some(
        (entry) => entry.file === rel && entry.selector === block.selector,
      );
      if (exempt) {
        matched.add(key);
        continue;
      }
      findings.push(
        `${rel}:${lineOf(content, block.index)}: [${kind}] slot "${block.selector}" clips its text — values wrap or rows stack, never clip`,
      );
    }
  }
  for (const entry of allowlist) {
    if (
      entry.file &&
      entry.selector &&
      !matched.has(`${entry.file}|${entry.selector}`)
    ) {
      findings.push(
        `value-slots allowlist: stale entry ${entry.file} "${entry.selector}" — the slot no longer carries a clipping pattern`,
      );
    }
  }
  return findings;
}
