# Spec Governance and Hygiene: checklists

The draft-residue scan that runs with the constant parity scan, the census rotation the pass closes on, and the rulings census over a standing ruling corpus, under the governing rules in `SKILL.md`. The rules state the law; these lists are what the pass answers, item by item, on the audited specification's record. An item left unanswered is an item not run, and the audit that rests on it does not stand.

## Draft-residue and prose-sanity scan (per specification, at audit)

- Zero scratchpad debris: no raw thinking text ("Wait:", "let me recompute", stale arithmetic standing before its corrected line) inside verified spec sections.
- Zero unresolved placeholders: no unanchored "TBD", "TODO", or "FIXME" markers and no unlabeled "placeholder" tags remaining in closed specs; a locked default reads as a locked baseline default, never as a placeholder.
- Quantifier precision: load-bearing constants and bounds carry exact values or explicit [min, max] intervals rather than vague hedges ("roughly", "approx", "around") on a value other text computes from.
- Single terminal EOF sentinel: any EOF marker appears strictly at the true end of its file, never mid-file with later sections stranded below it.
- Sequential section numbering: zero duplicate section numbers, no restarted numbering artifacts, and no skipped required section labels after merges.
- Replaced terminology carries its marker: a term a ruling has replaced carries an inline marker naming its replacement at every remaining legacy mention; an unmarked legacy mention is residue.
- Banned separator hygiene: zero banned formatting characters per the programme instance declaration (em-dash, en-dash, middot, Unicode bullet, vertical pipe, triple-dash rule where banned); the banned set is instance-declared, never stated in this core list.
- Restated dynamic facts: zero restatements of an enumeration, a count, or a dynamic value whose owner is a module, a register, or a check's output, in any contract or living document, except a restatement whose site states its need; a dated record quoting the value as evidence is a record, not a restatement, and stands.

## Census rotation (per pass, answered from the scan-state record at close)

- Scan set computed from the record: the touched batch, union the never-scanned modules, union the oldest-scanned modules in ascending `last_scanned_cycle` order, in the count the declared rotation window requires so no module's scan age exceeds the window.
- Zero displacement under capacity: when the pass cannot scan the full selected set, never-scanned modules and the oldest-scanned modules hold their places; a touched-batch module never displaces a never-scanned module.
- Coverage debt computed, not narrated: a selected set that falls short of the window's required count stands as a coverage-debt finding naming the modules left past the window and the count short.
- Closing act performed: every module scanned in this pass stands in the record with this pass's cycle identifier and its outcome, written before the pass closes; no state entered by hand and none reconstructed from prose audit reports.
- Record recompute clean: exactly one state row per module in the inventory, the row count equal to the inventory count, and the never-scanned count read from the rows.

## Rulings census (per cycle, answered from the rulings-census record at close)

- Enumeration recomputed from the corpus text: the section count and the ruling count read from the corpus's own headings and blocks at this cycle, one census row per ruling, and no ruling carried into the record from a prior cycle's list.
- Classification complete: every row carries one class from the closed set (measure-carrying, gate-carrying, prose-only), its basis pointer, its mechanism home, and its apparatus (general, or the apparatus named); a row missing any of the four stands unclassified, and a census with an unclassified row does not stand.
- Both-carrying rulings take the gate class: a ruling naming a measure and a clearance stands gate-carrying, never split across classes and never counted twice.
- Counts sum: the class counts recomputed from the record's rows sum to the ruling count; a census whose counts do not sum stands as a finding against itself.
- Prose-only findings carried as follow-ons: every prose-only ruling past the declared age bound stands in the record as a follow-on carrying a named owner, its record home, and its trigger; a prose-only ruling past the bound with no follow-on standing is a census gap.
- Discharge by mechanism or retirement only: a follow-on closes when the ruling gains a mechanism, its row taking a mechanism class at the next recompute, or when a retirement ruling retires it; a follow-on closed by rewording alone stands reopened at the next census.

## Reconciliation pass (per firing, answered from the derived-value register at close)

- Register completeness: every derived value the covered surfaces carry stands in the register with its source of truth and its recompute method; a derived value found standing on a covered surface with no row is a finding against the register, entered as a row by this pass.
- Recompute from source: every registered value is re-derived from its named source by its named method in this pass; a value checked against its own standing text or against another copy of itself stands unrecomputed, and the pass does not close over it.
- Counts from sets: every count in the register is re-derived from the set it counts (the rows, the files, the members), never read from the stored figure it verifies.
- Cross-read complete: every fact two or more covered surfaces name is compared across all of them in this pass; a disagreement stands as a finding naming every surface carrying the fact.
- Duplication counted: repeated standing content across the covered surfaces is counted per block, each block's owner surface named, and every undeclared copy beyond the owner stands in the pass's record with the class count.
- Closing act performed: every recomputed value's outcome and this pass's cycle stand in the register before the pass closes; the register's face counts are recomputed from its rows and sum to the row count.
