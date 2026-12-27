# Spec Governance and Hygiene — checklists

The draft-residue scan that runs with the constant parity scan, under the governing rules in `SKILL.md`. The rules state the law; this list is what the scan answers, item by item, on the audited specification's record. An item left unanswered is an item not run, and the audit that rests on it does not stand.

## Draft-residue and prose-sanity scan (per specification, at audit)

- Zero scratchpad debris: no raw thinking text ("Wait:", "let me recompute", stale arithmetic standing before its corrected line) inside verified spec sections.
- Zero unresolved placeholders: no unanchored "TBD", "TODO", or "FIXME" markers and no unlabeled "placeholder" tags remaining in closed specs; a locked default reads as a locked baseline default, never as a placeholder.
- Quantifier precision: load-bearing constants and bounds carry exact values or explicit [min, max] intervals rather than vague hedges ("roughly", "approx", "around") on a value other text computes from.
- Single terminal EOF sentinel: any EOF marker appears strictly at the true end of its file, never mid-file with later sections stranded below it.
- Sequential section numbering: zero duplicate section numbers, no restarted numbering artifacts, and no skipped required section labels after merges.
- Replaced terminology carries its marker: a term a ruling has replaced carries an inline marker naming its replacement at every remaining legacy mention; an unmarked legacy mention is residue.
- Banned separator hygiene: zero banned formatting characters per the programme instance declaration (em-dash, en-dash, middot, Unicode bullet, vertical pipe, triple-dash rule where banned); the banned set is instance-declared, never stated in this core list.
