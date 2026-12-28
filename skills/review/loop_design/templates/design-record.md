# Design Record

One record per commissioned loop, opened at the charter and closed at
the steady-state handoff. Each section carries its act's artifact
fields and its verdict: one value from the closed set
`recompute-closed`, `judgment-closed`, `incomplete`. The closing
design verdict is complete only when no act stands incomplete.

```yaml
loop: ""
commissioned_by: ""
designer: ""
verifier: ""
chair: ""
design_verdict: ""
```

Designer and verifier stand as distinct identities; a record whose
verifier is its designer carries no verdict.

## Act 1: Charter

```yaml
work_class: ""
mode_per_class: ""
never_amend: ""
adopted_by: ""
verdict: ""
```

## Act 2: Owed-set register

- `item_identity_rule`: what makes two sightings one item.
- `intake_rule`: how a new item earns a row.

| state | count |
|---|---|
|  | 0 |

- `register_total`: the stated total the per-state counts sum to.
- Dimension record: the dimensions the set is classified on; the
  external source the enumeration was seeded from; every candidate
  dimension adopted or refused, with the reason for each refusal;
  the enumeration's staleness date or re-derivation trigger.

```yaml
verdict: ""
```

## Act 3: State schema

- States, transitions, the identity permitted to move an item, and
  the evidence each transition requires, with closed vocabularies for
  every state and outcome field.
- Work modes: per class, a `work_mode` value (`bounded`, `parked`,
  `discovery`, `augmentation`) stated beside the class's temporal
  mode, never in its place; for `parked`, the debt figure, its
  interest measure, and the unparking selection rule; for
  `bounded`, the reopen triggers; for `discovery`, the cadence and
  the per-pass artifact; for `augmentation`, the staleness date.

```yaml
schema_home: ""
adequacy_ruling: ""
ruled_by: ""
verdict: ""
```

## Act 4: Scheduling declaration

- `aging_function`: the function raising a waiting item's effective
  priority with time waited.
- `axis_weights`: the per-axis weights, with their derivation.
- `debt_unit`: the unit the dispatch account is kept in.
- `starvation_bound`: the wait past which an unserved item convicts
  the round.
- `per_item_stopping_rule`: what ends work on one item.

Sizing fields, derived and recorded as arithmetic:

- `task_length_p50`: the median of the commissioning programme's
  task-length distribution, in minutes.
- `task_length_p90`: the ninetieth percentile of the same
  distribution, in minutes.
- `horizon_read`: the completion horizon read from the measured
  horizon curve at the stated reliability, in minutes.
- `checkpoint_fraction`: the checkpoint interval as a stated fraction
  of `horizon_read`.
- `checkpoint_interval`: `checkpoint_fraction` of `horizon_read`, in
  minutes.
- `round_length`: derived from the distribution and the interval: the
  smallest whole multiple of `checkpoint_interval` that covers
  `task_length_p90`, at or under `horizon_read`, in minutes.

```yaml
verdict: ""
```

## Act 5: Memory map

- Tiers, the consolidation trigger moving material between them, the
  round-open read set as an enumerated list, and the retirement rule.

```yaml
memory_map_home: ""
adequacy_ruling: ""
ruled_by: ""
verdict: ""
```

## Act 6: Frozen sets custody

| set | custodian | case_count | custody_hash |
|---|---|---|---|
| evaluation |  | 0 |  |
| regression |  | 0 |  |

- `custody_hash`: the hash of the set's contents as frozen; the set
  recomputes against it.

```yaml
verdict: ""
```

## Act 7: Role roster

```yaml
producer: ""
verifier: ""
chair: ""
rubric_visibility: ""
independence_ruling: ""
ruled_by: ""
verdict: ""
```

## Act 8: Telemetry specification

- Formulas: served and unserved counts sum over the per-axis rows;
  the oldest unserved age is the greatest per-axis unserved age;
  coverage per axis is served over served plus unserved.

| axis | served | unserved | oldest_unserved_age |
|---|---|---|---|
|  | 0 | 0 | 0 |

Stated counts the formulas produce from a round ledger:

- `served_total`:
- `unserved_total`:
- `oldest_unserved_age`:

```yaml
verdict: ""
```

## Act 9: Governance record set

- Change classes and ratification tiers, the amendment budget and
  cooling-off span, the kill switch and its test, the rollback form
  and its cannot-undo list.

```yaml
governance_home: ""
adequacy_ruling: ""
ruled_by: ""
verdict: ""
```

## Act 10: Rehearsal record

| rehearsal | executed_output | output_digest | exit_status |
|---|---|---|---|
| dry round |  |  |  |
| rollback rehearsal |  |  |  |
| probe round |  |  |  |

- An entry carries the executed output it produced; narrative in
  place of an executed output leaves the act incomplete.

```yaml
verdict: ""
```

## Act 11: Canary record

```yaml
canary_slice: ""
entry_criteria: ""
exit_criteria: ""
criteria_ruling: ""
ruled_by: ""
verdict: ""
```

## Act 12: Handoff

```yaml
operating_skill: "autonomous_improvement_loop"
rederivation_route: "spec_governance_and_hygiene"
rebaselining_cadence: ""
handoff_ruling: ""
ruled_by: ""
verdict: ""
```

## Artifact inventory

The standing registers this design creates, one row each: the
completeness map, the seed register (where the loop expands from
reference material), and the generation register. Per register:
its owner, the other registers its rows join (or an explicit
disclaimer of joins), and the independent-challenge route for its
own completeness and consistency claims. A register with no
challenge route named is recorded here as unverified.

```yaml
registers: []
```

## Closing verdict

- `design_verdict`: complete when every act's verdict stands
  `recompute-closed` or `judgment-closed`; incomplete while any act
  stands incomplete.
