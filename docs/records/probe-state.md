# Probe-State Record

The starter programme's standing probe-state record, in the form `skills/review/adversarial_challenger/templates/probe_state_record.md` carries; that template states the field definitions and the population and selection rules, and this record carries only the programme's state under them.

```yaml
register: "docs/records/correction-register.md"
record_opened_cycle: "challenge-cure-1"
last_updated_cycle: "challenge-cycle-1"
```

## Probe state

| item_id | last_probed_cycle | probe_count | last_probe_type | last_probe_outcome |
|---|---|---|---|---|
| GAP-01 | challenge-cycle-1 | 1 | stale-reference | HELD |
| GAP-02 | challenge-cycle-1 | 1 | conflicting-constant | BROKEN_REOPENED |
| GAP-03 | challenge-cycle-1 | 1 | boundary | HELD |
| GAP-04 | challenge-cycle-1 | 1 | negative | HELD |
| GAP-05 | challenge-cycle-1 | 1 | boundary | HELD |
| GAP-06 | challenge-cycle-1 | 1 | negative | HELD |
| GAP-08 | challenge-cycle-1 | 1 | stale-reference | HELD |
| GAP-10 | challenge-cycle-1 | 1 | boundary | HELD |
| GAP-11 | challenge-cycle-1 | 1 | conflicting-constant | HELD |
| GAP-12 | challenge-cycle-1 | 1 | negative | HELD |
| GAP-13 | challenge-cycle-1 | 1 | stale-reference | HELD |
| GAP-14 | challenge-cycle-1 | 1 | conflicting-constant | HELD |
| FRAME-01 | challenge-cycle-1 | 1 | conflicting-constant | BROKEN_REOPENED |
| FRAME-02 | challenge-cycle-1 | 1 | conflicting-constant | BROKEN_REOPENED |
| FRAME-03 | challenge-cycle-1 | 1 | conflicting-constant | HELD |
| FRAME-04 | challenge-cycle-1 | 1 | boundary | HELD |
| FRAME-05 | challenge-cycle-1 | 1 | conflicting-constant | HELD |
| FRAME-06 | challenge-cycle-1 | 1 | negative | BROKEN_REOPENED |

Population note: the register's implemented-unverified rows are this record's falsification population: the challenge cycle is the closure-verification act, and a row becomes eligible by standing implemented-unverified, not by standing closed (closure is the probe's product, and a population gated on closure could never be probed). The twelve register rows stood listed from the record's first day so its population was complete before the first cycle opened. Frame-claim rows stand in this same table under frame item IDs, entered by the cycle that first probes the stratum.

Cycle note, challenge-cycle-1: the cycle probed all twelve register items (the closure-verification reading recorded in the verdict artifact's hypotheses matrix, FRAME-01) and entered the frame-claim stratum as FRAME-01 through FRAME-06 in this same table, under the same selection rule. GAP-02 stands BROKEN_REOPENED: the register's face accounting does not recompute from its rows (verdict artifact, `docs/records/run-logs/challenge-verdict-1.md`). The population now stands at 18 items, never-probed count 0.
