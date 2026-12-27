# Autonomous Improvement Loop: memory architecture

The loop's memory architecture, under the governing rules in `SKILL.md`. The core states that the memory stands in three tiers and that retirement is a counted state transition; this module carries the tier map, the consolidation trigger, the enumerated round-open read set, and the retirement form.

## Tiers

- **Working record.** The current round's own record: its read-set citations, its selection and dispatch figures as the round takes them, its open items, and its findings in progress. The working record is the only tier a round writes freely, and it stands open for exactly one round.
- **Round ledger.** The append-only ledger of executed rounds: one entry per round carrying the proof-of-work fields the core names, the dispatch ledger's per-item figures after the round's updates, the memory transitions the round recorded, and the telemetry record the round closed with. Entries are never edited after the round closes; a correction stands as a later entry that cites the entry it corrects.
- **Archive.** The immutable store: promoted checkpoints, the regression set, the tried ledger, and retired memory items. The archive is read at round open and written only by promotion, by the amendment gate, and by retirement.

## Memory items and their states

A memory item is a unit any tier holds on the loop's behalf: a finding in progress, a parked item, a standing rule's basis note, a read-set artifact, a regression case. Every memory item carries an `item_id` and a state from the closed state set: `active` (held in the working record or standing open in the ledger), `consolidated` (folded into its owning baseline module, checkpoint, or register at a consolidation, with the working copy closed), and `retired` (removed from every working surface, held in the archive by pointer only). A state change is a transition, and every transition stands recorded in the round ledger entry of the round that made it, with the item's ID and its from-state and to-state.

Retirement is the transition into `retired`. The retirement count of a round is the number of transitions into `retired` recorded in that round's ledger entry, counted from the entry's transition list and from nothing else. The count stands on the round record at close and on the telemetry face `telemetry.md` defines.

## Consolidation trigger

Consolidation runs at every forced-gate consolidation round, on the cadence `declared_bounds` declares, and at the close of any round that closed a memory item. A consolidation act moves each closed item in the working record to `consolidated`, folds its content into the owning baseline module, checkpoint, or register, and transitions to `retired` each consolidated item whose basis a later entry has replaced or whose retention bound, declared in `declared_bounds`, has expired. A consolidation that runs and transitions nothing records that count, zero included, on the round's ledger entry.

## Round-open read set

Every round opens by reading the read set, and the round record cites each artifact by name; a citation missing stands the read set incomplete, and selection does not proceed on an incomplete read set. The read set is:

- `round_ledger_latest_entry`: the round ledger's latest closed entry, with its disposition and telemetry record.
- `tried_ledger`: the amendment tried ledger, read for the lineage of every target the round may touch.
- `regression_failure_entries`: the regression set's failure entries, read before any amendment or dispatch that shares their target.
- `latest_audit_verdicts`: the latest landed audit verdicts, read against the generated views for the sync-lag check.
- `instance_declarations`: the programme's instance declarations in force, resolved for every bound the round acts under.
- `dispatch_ledger_figures`: the dispatch ledger's per-item figures, read at round open as the dispatch recompute's input.
- `latest_telemetry_record`: the telemetry record of the latest closed round, read for the coverage and violation figures the round opens under.
