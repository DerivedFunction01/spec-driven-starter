# Autonomous Improvement Loop: telemetry

The loop's telemetry computation, under the governing rules in `SKILL.md`. The producer is the programme's ledger tooling: at every round close it computes the telemetry record from the round ledger and writes the record onto the round's ledger entry. The telemetry record is the only face a round's countable claims read from; a figure the computation does not produce is not a figure the round states.

## Output face and formulas

For a round `r` closing over the round ledger `L`, the telemetry record carries:

- `served_by_axis[a]`: the count of dispatch rows in `L` with axis `a` and `last_served_cycle` equal to `r`.
- `unserved_by_axis[a]`: the count of dispatch rows in `L` with axis `a` that stand pending at the close of round `r` and were not served in round `r`.
- `oldest_unserved_age`: the largest `wait_cycles` among the rows counted in `unserved_by_axis`, over all axes; 0 when no row stands unserved.
- `violation_rate[rule]`: for each checklist or gate rule the ledger records outcomes for, the rule's findings divided by the rule's answered items, summed over every round in `L`; 0 when the rule's answered count is 0.
- `configuration_fingerprint`: the SHA-256 hex digest of the canonical declaration string: the declarations in force rendered as `key=value` lines, keys sorted, joined by single newlines, with no trailing newline.
- `retirement_count`: the number of transitions into the state `retired` recorded in round `r`'s ledger entry, under the retirement form `memory.md` defines.

## Fixture

The fixture below is fictional and fixed. The computation over it produces the stated results, and the skill's test reproduces them from the fixture alone.

```json
{
 "round": 5,
 "declarations": {
  "aging_rate": "2",
  "debt_unit": "10",
  "forced_gate_every_n_rounds": "6"
 },
 "dispatch_rows": [
  {"item_id": "i1", "axis": "alpha", "enqueue_cycle": 1, "last_served_cycle": 5, "wait_cycles": 0, "pending": false},
  {"item_id": "i2", "axis": "alpha", "enqueue_cycle": 2, "last_served_cycle": 3, "wait_cycles": 2, "pending": true},
  {"item_id": "i3", "axis": "beta", "enqueue_cycle": 1, "last_served_cycle": 5, "wait_cycles": 0, "pending": false},
  {"item_id": "i4", "axis": "beta", "enqueue_cycle": 4, "last_served_cycle": 0, "wait_cycles": 1, "pending": true}
 ],
 "rule_outcomes": [
  {"rule": "rule_a", "answered": 10, "findings": 2},
  {"rule": "rule_b", "answered": 4, "findings": 1}
 ],
 "retirement_transitions": 2
}
```

```
served_by_axis.alpha = 1
served_by_axis.beta = 1
unserved_by_axis.alpha = 1
unserved_by_axis.beta = 1
oldest_unserved_age = 2
violation_rate.rule_a = 0.2
violation_rate.rule_b = 0.25
retirement_count = 2
configuration_fingerprint = fa93a35f3d79855d64ca1e4bce6cd472e67ba7c29c95cedbff249f993c94a94c
```
