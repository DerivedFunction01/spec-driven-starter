# Derived-Value Register

The standing register of a programme's derived values, opened from this form when a programme adopts the reconciliation act in `spec_governance_and_hygiene`. One register per programme, kept in the programme's records home.

## Producer and writing rule

The reconciliation pass is the register's only producer of outcomes. The pass's closing act writes each value's recompute outcome into the register before the pass closes, so every outcome in the register is computed from a completed pass's own work. A value's declaration (its source and method) is written by the act that first carries the value; its outcome is never entered by hand and never reconstructed from prose reports. A programme whose passes cannot write the register stands blocked-unverified on the reconciliation leg.

## Schema

One row per derived value, carrying exactly these fields:

| Field | Definition |
| --- | --- |
| `value_id` | The value's stable identifier in the programme's records. |
| `value_and_surfaces` | What the value is, and every surface carrying it (files, payloads, external documents), each named. A surface carrying the value as a declared copy (a generated view, a mirror under a byte-identity rule) is marked as such here. |
| `source_of_truth` | The set, content, or record the value derives from. |
| `recompute_method` | How the pass re-derives the value from its source: the script, check, or stated procedure. A value whose method reads the standing value is not registered until its method derives from the source. |
| `last_recomputed_cycle` | The cycle identifier of the pass that last recomputed the value; the literal `never` when no pass has. |
| `last_outcome` | The outcome of that recompute, from the closed set: `agrees`, `disagrees`, `never-recomputed`. The value `never-recomputed` stands exactly when `last_recomputed_cycle` is `never`. A `disagrees` outcome stands with its finding in the pass's record until a later pass recomputes it to `agrees`. |

## Invariants

- Exactly one row per derived value the covered surfaces carry; a value entering a covered surface enters the register in the same act, and a value leaving every surface leaves the register in the same act.
- A row's cycle and outcome change only by a pass's closing act, and only for a value that pass recomputed.
- The register's face counts (rows, agrees, disagrees, never-recomputed) are computed from its rows at every pass close and sum to the row count.

## Record

| value_id | value_and_surfaces | source_of_truth | recompute_method | last_recomputed_cycle | last_outcome |
| --- | --- | --- | --- | --- | --- |
