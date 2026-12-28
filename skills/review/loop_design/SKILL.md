# Loop Design

## When to use this skill

- Use when a recurring loop is commissioned and has not run a round: the work is the loop's design, performed once, before round one, and its deliverable is one design record per commissioned loop carrying a verdict per design act and a closing design verdict.
- Route a standing loop's rounds, dispatch, amendments, and promotions to `autonomous_improvement_loop`; the design record hands the loop to that skill at steady state and takes nothing back.
- Route re-derivation of a standing design against its basis to `spec_governance_and_hygiene`: re-derivation is that skill's act, and a standing design is never edited in place here.
- Route row-level closure of findings the design work raises to `correction_loop`, and the declaration form for programme-specific values (bounds, cadences, weights) to `instance_extension`: this skill derives the values and names their derivation; the declarations stand in the commissioning programme's instance record.
- Do not use to operate a loop that already runs, to grade a running loop's rounds, or to carry any programme's numbers, schedules, or thresholds inside this skill.

## Governing rules

- Temporal contract: once-and-done.
- One design record per commissioned loop, complete at its verdict. A loop that starts running and acquires its structure from incidents is designed by its failures, at incident prices.
- Every design act closes on its named artifact, never on an account of the act. An artifact that is absent, whose contents do not recompute, or whose deciding judgment stands unrecorded leaves its act open.
- Five of the twelve acts close by recompute and seven close on recorded judgment; the record states which form closed each act, and no text in this skill claims mechanical coverage for the seven judgment-closed acts (charter, state-schema adequacy, memory-map adequacy, role independence, constitution adequacy, canary criteria, handoff completeness).
- Coverage is a ratio over a fixed denominator: the owed set is enumerated and its counts stated before any dispatch or cadence decision is taken, so served and unserved counts exist from the first round.
- Sizing is derived arithmetic, recorded on the design record. A round length, checkpoint interval, or cadence declared without its derivation stands as a patch-grade value however reasonable it reads.
- Dispatch fairness is an account, not a cap: the discipline declares its aging function, its weight derivation, and its debt unit, so a round's dispatch order recomputes from the ledger it produced.
- The evaluation and regression sets are frozen under a custodian the proposer cannot act as: the proposer neither sees nor edits held-out cases, and every known failure stands entered as a regression case before round one.
- Producer, verifier, and chair are distinct identities with independence recorded on the record; the design's verifier is never its producer, and a design verified by its own producer carries no verdict.
- Observability outputs are computations over the loop's ledger with a named producer, fixed at design time; a count that exists only as a narration is not an output.
- The design names its standing registers in an artifact inventory on the design record: the completeness map, the seed register where the loop expands from reference material, and the generation register, each with its owner, the other registers its rows join or an explicit disclaimer of joins, and the independent-challenge route for its own completeness and consistency claims. A register whose only verifier is its producer carries its claims as unverified.
- A loop's rollback is rehearsed before round one or it does not stand as designed: an unrehearsed rollback is a documented hope.
- After handoff, the design artifacts change only as amendments in the constitution's own classes; an incident-born edit to a standing design is a constitution breach, recorded as one.

## Procedure

1. **Charter the loop.** Input: the commission, naming the work class and the owner. Act: state the work class, the loop's mode per class (once-and-done, continuous, or mixed by part), and what the loop may never amend. Artifact: the loop charter. Verdict: judgment-closed.
2. **Enumerate the owed set.** Input: the charter and the work class's sources of work. Act: fix the population, the item identity rule (what makes two sightings one item), and the intake rule by which a new item earns a row; enumerate the dimensions the set is classified on, the enumeration seeded from outside the programme's own history (an external taxonomy, a sibling loop's dimensions, or a reciprocal population), with every candidate dimension adopted or refused on the record with its reason, and the enumeration carrying a staleness date or a named re-derivation trigger. Artifact: the set register, carrying a count per item state, a stated total the counts sum to, and the dimension record. Verdict: recompute-closed.
3. **Fix the per-item state schema.** Input: the set register. Act: name the states, the transitions, who may move an item, and the evidence each transition requires, with closed vocabularies for every state and outcome field; declare per class a work mode as a value of a `work_mode` field distinct from the charter's temporal mode (the two axes are stated explicitly wherever either is stated), the work-mode set being `bounded` (an exit condition with named reopen triggers), `parked` (a priced debt figure with its interest measure named per class and a selection rule for unparking; a class whose only interest measure is age declares no debt and stays under the loop's aging rule), `discovery` (a recurring mode with its own declared cadence and a validated-or-refuted artifact per pass), and `augmentation` (a declared non-terminal cycle with a staleness date, excluded by construction from exhaustion and saturation claims over its class). Artifact: the state schema. Verdict: judgment-closed.
4. **Choose the dispatch discipline and derive the sizing.** Input: the set register, the arrival rate, and the round capacity. Act: declare the aging function, the axis weights and their derivation, the debt unit, the starvation bound, and the per-item stopping rule; derive the sizing from the task-length distribution read against the measured horizon curve, with the checkpoint interval stated as a fraction of the horizon read and the round length derived from the distribution and the interval. Artifact: the scheduling declaration, carrying the sizing fields `task_length_p50`, `task_length_p90`, `horizon_read`, `checkpoint_fraction`, `round_length`, and `checkpoint_interval`. Verdict: recompute-closed.
5. **Design the memory tiers.** Input: the state schema. Act: name the tiers (working record, round ledger, archive), the consolidation trigger that moves material between them, the round-open read set as an enumerated list, and the retirement rule by which material leaves standing memory. Artifact: the memory map. Verdict: judgment-closed.
6. **Freeze the evaluation and regression sets.** Input: the work class's known failures and held-out cases. Act: place the evaluation set beyond the proposer's sight and edit reach under a named custodian, enter every known failure as a permanent regression case, and record each set's custody hash on the design record. Artifact: the frozen sets and their custody record. Verdict: recompute-closed.
7. **Separate the roles.** Input: the charter. Act: name producer, verifier, and chair as distinct identities, record their independence, and decide the judge's rubric visibility. Artifact: the role roster. Verdict: judgment-closed.
8. **Fix the observability outputs.** Input: the set register and the dispatch discipline. Act: name the counts every round emits (served and unserved per axis, the oldest unserved item's age, per-rule violation rates, the configuration fingerprint), the computation that produces each from the round ledger, and the face they stand on. Artifact: the telemetry specification, carrying its formulas and its stated counts. Verdict: recompute-closed.
9. **Set the amendment constitution.** Input: the charter's never-amend list. Act: fix the change classes and their ratification tiers, the amendment budget and cooling-off span, the kill switch and its test, and the rollback form with its cannot-undo list. Artifact: the governance record set. Verdict: judgment-closed.
10. **Rehearse before round one.** Input: the artifacts of acts 1 to 9. Act: run a dry round on fixture items end to end, a rollback rehearsal, and a probe round of violation-tempting items, recording the executed output of each. Artifact: the rehearsal record, carrying executed outputs, not a narrative of a rehearsal. Verdict: recompute-closed.
11. **Open at canary scope.** Input: the rehearsal record. Act: fix the slice the loop governs first and the entry and exit criteria for widening, in writing, before the slice starts. Artifact: the canary record. Verdict: judgment-closed.
12. **Hand off to steady state.** Input: the canary record. Act: pass the loop's rounds to `autonomous_improvement_loop`, stand the design artifacts under re-derivation at the re-baselining cadence, and close the design record with its per-act verdicts and closing verdict. Artifact: the completed design record. Verdict: judgment-closed.

## Verification

- The design record is the verification surface: each act's verdict stands in the record as one value from the closed set `recompute-closed`, `judgment-closed`, `incomplete`, and the closing design verdict is complete only when no act stands incomplete.
- A recompute-closed act is verified by recomputation from the record's own fields: the register's counts sum to its stated total; the scheduling declaration parses and its sizing arithmetic recomputes; the frozen sets' custody hashes match their record; the telemetry formulas produce their stated counts from a fixture ledger; the rehearsal record carries executed outputs for every rehearsal it names.
- A judgment-closed act is verified by the judgment standing recorded in its artifact, naming who judged, against what, and where the judgment stands; a judgment asserted without a record leaves the act incomplete.
- Independence: the record names designer and verifier as distinct identities; a record whose verifier is its producer fails verification entire, whatever its per-act verdicts read.
- Patch share, stated plainly: five acts close by recompute and seven close on recorded judgment. The seven are verified as recorded judgments and by nothing stronger; any reading of this skill that treats the design verdict as mechanically certified over all twelve acts misreads it.

## Anti-patterns

- Opening round one with the coverage grid, bounds, and ledger assumed rather than designed, and letting incidents author the structure.
- Declaring a cadence over an unenumerated set, so the schedule certifies punctuality over a subset and the remainder starves uncounted.
- Stating anti-starvation caps as numbers with no aging function, weight derivation, or debt unit a checker could recompute dispatch order from.
- Answering the design checklist from memory or intention instead of from the artifacts the acts produced.
- Narrating a rehearsal ("the rollback was walked through") in place of the executed outputs the rehearsal produced.
- Freezing evaluation sets the proposer can see or edit, or opening round one with known failures standing outside the regression set.
- Sizing a round past the measured horizon with no intermediate verified state, because the cadence was set by habit.
- The designer verifying their own design, or the chair and the producer standing as one identity on the roster.
- Designing the steady state and calling it the design: rounds, dispatch, and promotion belong to the operating skill; this skill's act ends at the handoff.
