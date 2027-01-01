# Probe-State Record

One standing record per falsification register. The record is read at
cycle open, and the cycle that ran the probes writes it at cycle close,
before its verdict issues.

```yaml
register: ""
record_opened_cycle: ""
last_updated_cycle: ""
```

## Probe state

| item_id | last_probed_cycle | probe_count | last_probe_type | last_probe_outcome |
|---|---|---|---|---|
|  |  | 0 |  |  |

- `item_id`: the register item's stable ID.
- `last_probed_cycle`: the cycle that last probed the item; empty while
  the item stands never-probed.
- `probe_count`: the number of cycles that have probed the item.
- `last_probe_type`: boundary, negative, conflicting-constant, or
  stale-reference.
- `last_probe_outcome`: `HELD`, `BROKEN_REOPENED`, or
  `UNVERIFIED_TOOL_BLOCKED`.

## Population and selection

- The population is every register item standing closed or passed and
  eligible for falsification, excluding items standing
  blocked-unverified. An item enters the table at its first cycle open
  after it becomes eligible, with `probe_count` 0.
- The population carries a second stratum: frame claims (census
  criteria, checklist items, and the load-bearing clauses of the
  skills the candidate carries, including the challenger's own text),
  entered under frame item IDs in the same table and selected under
  the same rule.
- Selection reads this table: never-probed items first; within a
  probe-count stratum, least-recently-probed first; ties broken by
  oldest closure as read from the register, then by stable item ID.
- The no-reselection rule across probe-count strata stands in the
  skill's selection rule and is not restated here.
