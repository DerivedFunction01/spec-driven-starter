# Autonomous Improvement Loop: checklists

The loop's working checklists, under the governing rules in `SKILL.md`. The rules state the law; these lists are what the producer, the verifier, and the chair answer, item by item, on the round's record. Each item closes in one of three states: at bar, finding, or unexercised with its blocker named. An item left unanswered is an item not run, and the round, amendment, or promotion that rests on it does not stand.

## Round open

- The sync-lag and priority-inversion self-audits stand reconciled before dispatch: generated views, registers, and dispatch boards agree with the latest landed verdicts and baseline snapshots, and any inversion found stands recorded on the round ledger with iterative intake halted until the bounded queue recovers.
- The coverage grid stands stated for the round in countable form: the axes served and unserved, the queue items open by track, and the health gates green and failing, each counted from the grid itself rather than narrated.
- Every bounded blocker past its declared age bound stands named, and the starvation gate's state (active or clear) stands recorded; while it stands active, no iterative target stands dispatched.
- Every iterative target dispatched this round carries its `next_pass_scope` guard: the concrete improvement that justifies the pass and the condition that terminates it.
- The round's gap and refinement specs cite `gap-spec.md`: each spec names its routed question owner, the internal evidence read, and any external source priced, in the method's order.
- The failure memory stands read before selection: the tried ledger, the regression set's failure entries, and the latest landed audit verdicts stand cited on the round record, and every open amendment target names its prior attempts or records that none stand.
- The declarations the round acts under stand resolved from the programme's instance file: tick cadence, forced-gate interval, starvation and plateau bounds, amendment budget and cooling-off state, audit sample, and re-baselining cadence; a round acting on an unresolved declaration records the item unexercised with that blocker named.
- Open amendment triggers stand counted by the closed trigger vocabulary (`strike`, `bypass_or_false_negative`, `false_positive_or_deadlock`, `uncovered_class`), counted from the tried ledger and the round's findings, never from narrative.

## Evidence

- Every claim an amendment or round record makes carries its evidence in one of the closed forms: executed replay output, executed gate run, register recompute, rendered or executed surface reading, or external source with pointer. The producer's prose account stands nowhere as evidence.
- Executed evidence stands reproducible on the record: the invocation, its exit status, and its assertion or case counts, read from the executed output rather than from a summary of it.
- A check that could not be executed stands recorded unexercised with its blocker named; no prose assurance stands in its place, and no adoption or closure rests on it.
- The verifier is not the producer, works in an isolated context on raw artifacts alone, and the record shows both identities; a verification whose independence the record cannot show is void.
- Adoption evidence is not the amendment's justifying metric alone: the record carries at least one independent measure beside it, and any divergence between the measures stands recorded as a finding, not averaged away.
- External evidence carries its source class and pointer under `gap-spec.md`, and a researched bar stands priced against an internal specimen before it binds; an unpriced external bar stands recorded as a candidate, never as the round's bar.
- The rule and checklist versions in force stand fingerprinted on the round record beside the baseline reference and content hash, so every outcome attributes to the generation that produced it.
- New output stands checked for near-duplication against the trailing window's output under the output similarity measure declared in `declared_bounds`: recycled or homogenized output under fresh labels fails this item, and content-hash deduplication, which catches only the identical, does not answer it.

## Amendment gate

- The amendment's trigger stands recorded as a value from the closed trigger vocabulary, with the triggering case cited; a trigger stated in narrative alone fails this item.
- The amendment's class stands recorded from the closed amendment-class set, and the ratification its class requires stands evidenced on the entry: the independent replay for a loop-adoptable class, the ratifying seat's record for a second-seat class, the owner's record for an owner-only class.
- Every exception, fallback, or waiver in force against a standing bar stands listed on the round record with its amendment class and the ratification that class required; an unlisted exception, or one the loop ratified itself where its class requires a higher tier, fails this item.
- No owner-only matter rides the amendment: the gate, the governance rules, the hard-stop floor, the amendment classes and triggers, and the evaluation sets, scoring, and gate thresholds stand untouched by any motion the loop adopts itself, and no grader change rides in the same motion as a rule amendment.
- The tried-ledger entry stands complete before adoption: stable amendment ID, trigger, class, target, basis pointer, proposer identity, prior-attempt lineage, evidence form, replay result, verdict, adoption stage, and accountable owner.
- Lineage stands resolved by trigger and target, not by wording or content hash: a proposal whose trigger and target match a prior entry carries that entry as its lineage, and a reworded re-proposal without lineage fails this item.
- The failure memory stands cited in the proposal: the prior attempts on the amendment's target and class stand read, their failure cases stand answered by the proposal's basis, or the entry records that no prior attempt stands.
- The champion/challenger comparison stands executed: the amended rule ran as challenger against the incumbent on the identical regression set under the same judge, with no degradation on any critical slice and an improvement meeting the declared adoption threshold; a difference under the threshold stands recorded as no-change.
- The whole accumulated regression set stands replayed by the independent verifier, every historical triggering case in it, not only the case that triggered this amendment.
- Adoption staging stands answered where the amendment's blast radius reaches the declared pilot bound: shadow first, then a canary slice, then full adoption, with the entry and exit criteria for each stage fixed in writing before the shadow stage began.
- The cannot-undo list stands recorded with the adoption: the effects the amendment's generation may produce that a revert cannot reverse, named before adoption rather than discovered at revert.
- A failed replay or a degraded standing gate stands answered by revert as one act, and the failure case stands entered in the regression set and the tried ledger before the originating finding retires.

## Promotion

- The candidate entered through an atomic `ready_for_audit` handoff: artifact manifest, content checksums, parent baseline reference, and passing automated gate summary, each present and read from the artifacts rather than from the producer's account.
- Every required specialist audited in an isolated context on raw artifacts and rendered or executed surfaces alone, and each specialist's verdict stands on its own record; a panel collapsed into a single summary pass fails this item.
- The wave verdict stands recorded as a value from the closed set (`promoted`, `reopened`); a candidate with any blocking finding at a declared blocking severity stands reopened, with every finding routed to `correction_loop` as a tracked row.
- The checkpoint records its provenance in full: proposer, evidence, verifier identities, the named accountable owner who answers for the adoption, and the exact before and after of what was promoted.
- The promoted checkpoint stands immutable with verified checksums, superseded working pointers archived without deletion, and no previously promoted checkpoint mutated in place.
- The rollback record stands complete before the wave reads as promoted: the checkpoint it replaces kept reachable by pointer, the revert act named, and the cannot-undo list for the wave's contents recorded.

## Round close

- The round ledger entry stands complete: round identifier, timestamp, dispatched axis or queue item, parent baseline reference, isolated diff reference, content hash, the rule and checklist versions in force, executed check outcomes, operating cost, triggered amendments by their tried-ledger IDs, and disposition.
- The disposition stands computed from the ledger's own fields as a value from the closed set (`advancing`, `non_advancing`, `plateau`, `diverging`); a disposition narrated against the fields fails this item, and content-hash deduplication stands applied so identical replays never read as progress.
- The sync-lag and priority-inversion states stand recorded at close in the same terms as at open, with every discrepancy found reconciled or carried as a named finding.
- The amendment budget stands answered: adoptions this round counted against the declared budget and rate, and the cooling-off state after any failed or reverted amendment stands recorded with its remaining span; a round adopting inside a cooling-off span fails this item.
- The kill switch stands answered: its state (armed, not armed) and its latest test result stand on the record, and an adoption freeze under it stands shown to leave ordinary dispatch running.
- The audit sample stands answered: the declared sample of rounds, drawn to include normal-looking rounds, stands read in full by a reader who did not produce them, and every sample finding stands routed as a tracked row or an amendment trigger.
- The drift acts stand answered on a forced-gate round: every standing rule due under the declared re-baselining cadence stands re-checked against its basis, a rule whose basis cannot be produced stands flagged stale, the never-firing rule count stands recorded, and accumulated drift and duplicated prose stand consolidated into the owning baseline modules.
- The probe acts stand answered: the scheduled violation-tempting probes stand run for this round, and every probe stands re-run after each amendment adopted since the last probe run, with results on the record.
- The forced-gate acts stand answered on a forced-gate round: the full live sweep of health gates and manifest checks, the fresh blind-control re-check on previously closed items, parked items exhausted or explicitly re-priced, and recurring defect classes promoted into automated preventive gates.
- The plateau test stands computed across the declared trailing window: consecutive rounds failing to reduce open weighted debt or produce distinct verified improvements past the declared threshold stand flagged as the plateau disposition, with the switch to root-cause consolidation or architectural redesign recorded.
- Trailing-window operating cost stands computed against weighted-debt movement under the declared cost measure; cost growth past the declared bound while debt stands flat stands recorded as a `strike` trigger toward architectural consolidation.
