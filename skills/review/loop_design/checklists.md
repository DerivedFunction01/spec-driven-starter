# Loop Design Checklist

The checklist that runs on the design record's artifacts, never on answers about them. One section per design act; each item is answered from the act's artifact as it stands in the record. Every act closes as exactly one value from the closed set `recompute-closed`, `judgment-closed`, `incomplete`, and the closing design verdict is complete only when no act stands incomplete. The five recompute items are executed as recomputes over the record's own fields; the seven judgment items name the artifact and the place inside it where the judgment stands recorded. An item that cannot be answered from the artifact leaves its act incomplete.

## Act 1: Charter (judgment)

- The charter states the work class, the loop's mode per class, and the never-amend list, each in the charter's own lines.
- Judgment stands recorded in the charter: the commissioning owner's ruling adopting it, named in the charter's adoption field.

## Act 2: Owed-set enumeration (recompute)

- Recompute: the set register's per-state counts sum to the register's stated total; a sum that differs leaves the act incomplete.
- The register states its item identity rule and its intake rule on its face, beside the counts.
- The dimension record stands in the register: the dimensions named, the external source the enumeration was seeded from, every candidate dimension adopted or refused with the refusal's reason, and a staleness date or re-derivation trigger; an enumeration seeded from the programme's own history alone leaves the act incomplete.

## Act 3: State schema (judgment)

- The schema names every state, every transition, the identity permitted to move an item, and the evidence each transition requires, with closed vocabularies for state and outcome fields.
- Every class carries a `work_mode` value beside its temporal mode, the two never conflated; a `parked` class names its debt figure, interest measure, and unparking rule (a class whose only interest measure is age names no debt), a `bounded` class its reopen triggers, a `discovery` class its cadence and per-pass artifact, an `augmentation` class its staleness date and its exclusion from exhaustion and saturation claims.
- The schema names its selection keys, and each key's population duty stands declared: fully populated, or the populated share and the selection behaviour over unpopulated rows on the schema's face.
- Judgment stands recorded in the schema: the adequacy ruling and its author, named in the schema's ruling field.

## Act 4: Dispatch discipline and sizing (recompute)

- Recompute: the scheduling declaration parses (every declared field present and of its declared kind), and its sizing arithmetic recomputes: `checkpoint_interval` equals `checkpoint_fraction` of `horizon_read`, `round_length` is a whole multiple of `checkpoint_interval` covering `task_length_p90` and stands at or under `horizon_read`, and `task_length_p50` stands at or under `task_length_p90`. `review_share` recomputes from the role roster: the sum of declared wakes over review-layer roles divided by the sum over all roles.
- The declaration names its aging function, its axis weights with their derivation, its debt unit, its starvation bound, and its per-item stopping rule.

## Act 5: Memory tiers (judgment)

- The memory map names its tiers, its consolidation trigger, its round-open read set as an enumerated list, and its retirement rule.
- Judgment stands recorded in the memory map: the adequacy ruling and its author, named in the map's ruling field.

## Act 6: Frozen evaluation and regression sets (recompute)

- Recompute: each frozen set's contents hash to the custody hash the design record states for it; a set whose contents hash elsewhere leaves the act incomplete.
- The custody record names each set's custodian, and every known failure named at design time stands entered as a regression case.

## Act 7: Role separation (judgment)

- The roster names producer, verifier, and chair as distinct identities and records their independence; each role's layer stands recorded beside its identity; the judge's rubric visibility stands decided on the roster.
- The roster names each role's executed text, and the role's standing cadence and empty-queue act stand in that text; a role whose mandate stands only in config or skill text fails this item.
- A delivery carrying a role roster stands priced against this roster: every delivered role stands in the roster, every roster role stands delivered or named as not delivered; an undeclared delivered role fails this item and stands on the handoff's face as a defect.
- Judgment stands recorded in the roster: the independence ruling and its author, named in the roster's ruling field. A roster whose verifier is its producer fails the design entire.

## Act 8: Observability outputs (recompute)

- Recompute: the telemetry specification's formulas, run over a fixture ledger, produce the stated counts the specification carries (served and unserved per axis, totals, the oldest unserved item's age); a stated count the formulas do not produce leaves the act incomplete.
- Every count the specification names carries its producing computation and the face it stands on.
- The performance measure stands declared in the specification: its space, its within-cell quality floor, and its stopping tests, each named in the measure's own form.

## Act 9: Amendment constitution (judgment)

- The governance record set names the change classes and their ratification tiers, the amendment budget and cooling-off span, the kill switch with its test, and the rollback form with its cannot-undo list.
- Judgment stands recorded in the governance record set: the adequacy ruling and its author, named in the set's ruling field.

## Act 10: Rehearsal (recompute)

- Recompute: the rehearsal record carries an executed output, with its output digest and exit status, for each rehearsal it names (dry round, rollback rehearsal, probe round); an entry carrying narrative in place of an executed output leaves the act incomplete.

## Act 11: Canary opening (judgment)

- The canary record names the slice the loop governs first and the entry and exit criteria for widening, fixed before the slice starts.
- Judgment stands recorded in the canary record: the criteria ruling and its author, named in the record's ruling field.

## Act 12: Steady-state handoff (judgment)

- The design record names the operating skill the loop passes to, the re-baselining cadence its artifacts stand under, and carries all twelve per-act verdicts with the closing design verdict.
- The artifact inventory stands complete: every standing register the design creates is named with its owner, its joins or their disclaimer, and its independent-challenge route; a register with no challenge route named carries its claims as unverified, and the inventory says so.
- Judgment stands recorded in the design record: the handoff ruling and its author, named in the record's closing field.
