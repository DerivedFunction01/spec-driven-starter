# Scan-state record

The standing record of scan state for one specification, opened from this form when a programme adopts `spec_governance_and_hygiene`. One record per specification, kept in the specification's home. The starter's own record stands at `docs/records/spec-scan-state.md`.

## Producer and writing rule

The governance pass is the record's only producer. The pass's closing act writes each scanned module's outcome into the record before the pass closes, so every state in the record is computed from a completed pass's own work. State is never entered by hand and never reconstructed from prose audit reports. A programme whose passes cannot write the record stands blocked-unverified on the census leg.

## Schema

One row per module in the specification's inventory, carrying exactly these fields:

| Field | Definition |
| --- | --- |
| `module_id` | The module's identifier in the specification's inventory; the module's path where the inventory is a file tree. |
| `last_scanned_cycle` | The cycle identifier of the pass that last scanned the module, in the programme's declared snapshot-identifier format; the literal `never` when no pass has scanned the module. |
| `last_scan_outcome` | The outcome of that scan, from the closed set: `clean`, `findings`, `never-scanned`. The value `never-scanned` stands exactly when `last_scanned_cycle` is `never`. |

## Invariants

- Exactly one row per module in the inventory; the row count equals the inventory count at every recompute.
- A module entering the inventory enters the record as `never` / `never-scanned` in the same act that enrolls it; a module leaving the inventory leaves the record in the same act.
- A row's cycle and outcome change only by a pass's closing act, and only for a module that pass scanned.

## Record

| module_id | last_scanned_cycle | last_scan_outcome |
| --- | --- | --- |
