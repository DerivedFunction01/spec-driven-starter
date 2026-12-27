# Spec Governance and Hygiene — checklists

The draft-residue scan that runs with the constant parity scan, and the census rotation the pass closes on, under the governing rules in `SKILL.md`. The rules state the law; these lists are what the pass answers, item by item, on the audited specification's record. An item left unanswered is an item not run, and the audit that rests on it does not stand.

## Draft-residue and prose-sanity scan (per specification, at audit)

- Zero scratchpad debris: no raw thinking text ("Wait:", "let me recompute", stale arithmetic standing before its corrected line) inside verified spec sections.
- Zero unresolved placeholders: no unanchored "TBD", "TODO", or "FIXME" markers and no unlabeled "placeholder" tags remaining in closed specs; a locked default reads as a locked baseline default, never as a placeholder.
- Quantifier precision: load-bearing constants and bounds carry exact values or explicit [min, max] intervals rather than vague hedges ("roughly", "approx", "around") on a value other text computes from.
- Single terminal EOF sentinel: any EOF marker appears strictly at the true end of its file, never mid-file with later sections stranded below it.
- Sequential section numbering: zero duplicate section numbers, no restarted numbering artifacts, and no skipped required section labels after merges.
- Replaced terminology carries its marker: a term a ruling has replaced carries an inline marker naming its replacement at every remaining legacy mention; an unmarked legacy mention is residue.
- Banned separator hygiene: zero banned formatting characters per the programme instance declaration (em-dash, en-dash, middot, Unicode bullet, vertical pipe, triple-dash rule where banned); the banned set is instance-declared, never stated in this core list.

## Census rotation (per pass, answered from the scan-state record at close)

- Scan set computed from the record: the touched batch, union the never-scanned modules, union the oldest-scanned modules in ascending `last_scanned_cycle` order, in the count the declared rotation window requires so no module's scan age exceeds the window.
- Zero displacement under capacity: when the pass cannot scan the full selected set, never-scanned modules and the oldest-scanned modules hold their places; a touched-batch module never displaces a never-scanned module.
- Coverage debt computed, not narrated: a selected set that falls short of the window's required count stands as a coverage-debt finding naming the modules left past the window and the count short.
- Closing act performed: every module scanned in this pass stands in the record with this pass's cycle identifier and its outcome, written before the pass closes; no state entered by hand and none reconstructed from prose audit reports.
- Record recompute clean: exactly one state row per module in the inventory, the row count equal to the inventory count, and the never-scanned count read from the rows.
