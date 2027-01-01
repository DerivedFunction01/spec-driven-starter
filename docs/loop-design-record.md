# Loop design record: the starter landing loop

The design record for the starter's one standing loop, authored under `loop_design` as the re-derivation GAP-13 required: the loop predates the skill, and this record stands it under the design discipline. Per-act verdicts stand at the foot of each act; the closing verdict follows Act 12.

## Act 1. Charter

Work class: spec landings (skill cores, spec text, gate and scanner changes) and their sync to the registered targets. Mode: continuous, commission-driven, with a cadence-fired discovery component (Act 4). The loop may never amend: the gate's scanner rulesets as a landing's own cure (a landing that weakens the gate judging it is a governance amendment, owner class), the amendment classes and triggers it runs under, and the owner's hard-stop floor. Artifact: this charter. Verdict: judgment-closed.

## Act 2. The owed set

Population: every commission and defect report naming starter work. Item identity: the workbench todo under the day's bundle, one item per landing act. Intake: a commission or a diagnosed defect earns a todo before work starts (the arming rule). Dimensions: landing class (skill, spec text, gate, registry, record) and carriage (which targets the landing syncs to). Enumeration basis: the sync registry's target list and the gate catalog, both external to the loop's own history. The set register is the workbench bundle itself; its counts stand on the bundle's face. Verdict: recompute-closed.

## Act 3. Per-item state schema

States: `todo`, `doing`, `done`, with `progress-checkpoint:` stamps at the declared cadence (15 minutes) as the liveness evidence on `doing` items, and `land-commit:` / `land-target:` stamps written in the landing act. Selection keys: bundle, state, and the landing class. Work modes per class: landings are `bounded` (exit: gate clean, landed, synced, audit zero); discovery passes fired by the trigger are `discovery` (each pass ends in a verdict artifact or a register row set); the register's priced exceptions are `parked` (priced on the register's face, interest measured by age against the declared blocker bound). Verdict: judgment-closed.

## Act 4. Dispatch discipline, sizing, and the self-firing trigger

Dispatch: commissions serve in arrival order; a diagnosed defect in the loop's own machinery preempts. Sizing derivation: the measured landing act is one commission per round (task_length_p50 and p90 both one landing act; the horizon read is the commissioning session), checkpoint interval one quarter of the round (the 15-minute stamp cadence against the hour-scale round), round length one landing. Review share: the challenge stage is the loop's only standing review draw; at the cadence below it prices at one pass per four promotions, a 25 percent review share of promotion rounds, inside the bound the AIL declaration carries.

The self-firing trigger (the cure for the commission-only defect): the loop carries a promotion counter on the correction register's face, incremented at every landing's close. When the counter reaches 4, or when the probe-state record holds a closed item never probed for longer than one cycle, the next round's first act is a challenger pass over the promoted baselines since the last pass, fired by the loop itself, not by an external commission; the pass resets the counter at its close and writes the probe-state record. Every third challenge cycle additionally fires a breadth audit and a gap-detection pass over the starter, whose receipts the challenger's verdict prices under its intake rule. A sibling trigger fires the reconciliation pass: the scriptable recompute over the derived-value register closes every landing that carries derived values, and the full reconciliation pass runs at every challenge cycle as the third receipt. The trigger's price, stated once here: one clean-context pass per four promotions (a verdict artifact, a probe-state update, and register intake for its convictions), against the priced alternative on record: six promotions closing with no verdict artifact and no surface naming the absence. A round that closes a fourth promotion without the trigger firing stands as a finding against the loop itself, entered in the register by whoever reads the counter. Verdict: recompute-closed (the cadence figures recompute from the declared bounds in `docs/instances/autonomous_improvement_loop.json`).

## Act 5. Memory tiers

Working record: the day's workbench bundle. Round ledger: the correction register (`docs/records/correction-register.md`) and the probe-state record (`docs/records/probe-state.md`), consolidated at every landing's close. Archive: `.plans/finished/` and the git history. Round-open read set: the register's open rows, the probe-state record, the sync registry, and the commission in hand. Retirement: a closed register row retires to the archive at the next challenge cycle that probes it and reads HELD. Verdict: judgment-closed.

## Act 6. Evaluation and regression sets

Evaluation set: the gate's scanner suite, held by the gate itself, outside any single landing's edit reach in the same act (a landing changing a scanner lands its self-test cases with it). Regression set: the register's reopened rows and every convicted case a scanner amendment names, replayed by the amendment's own verification. Custody: the gate catalog and the register carry the sets; their hashes are the tree hash of the landing that last touched them. Verdict: recompute-closed.

## Act 7. Roles

Producer: the spec seat (generation/execution layer); its executed text is `docs/roles.md` and the landing procedure in `skill_authoring`. Verifier (closure): an independent verifier per `correction_loop`, never the fixer (review/coordination layer); its executed text is the closure checklist. Challenger: a clean-context pass fired by the Act 4 trigger or by commission (review/coordination layer); its executed text is `adversarial_challenger` and the loop flow's challenge stage. Breadth auditor and gap detector: clean-context passes fired on the trigger's longer cadence (review/coordination layer); their executed texts are their skills and the loop flow's receipt stage. Chair: the spec seat for lane collisions inside one landing; promotion verdicts belong to the challenger, not the chair. Every role named here stands in `docs/roles.md` and in the loop flow, which is the staffing test the design skill applies: a mandate carried in the executed text. Verdict: judgment-closed.

## Act 8. Observability outputs

Every round emits, on the register's face: rows by state (open, implemented-unverified, closed-verified, reopened, priced exceptions, with the sum check), the promotion counter, and the probe-state record's never-probed count. Every challenge cycle emits the never-firing rule count (standing rules no round, gate, or probe exercised inside the cadence window) on its verdict artifact. The loop's performance measure: verified coverage of the register's rows (closures verified against rows claimed) against the count of promotions closed without a verdict artifact, which stands at zero under the trigger. Verdict: recompute-closed.

## Act 9. Amendment constitution

Classes and tiers stand as `autonomous_improvement_loop` fixes them: instance-declaration and instance-rule amendments are loop-adoptable on independent replay; executable-gate and house-form amendments take second-seat ratification; gate-or-governance amendments are owner-only. Amendment budget: two adopted amendments per challenge cycle; cooling-off: one cycle after a reverted amendment. Kill switch: the owner pauses the trigger by striking its stage from the loop flow; dispatch continues. Cannot-undo list: a synced skill text cannot be un-read by carriers; its cure is a further sync, recorded as such before any amendment with carriage adopts. Verdict: judgment-closed.

## Act 10. Rehearsal

Dry round executed: the challenge-cure landing itself ran the loop end to end under this design (commission, authoring, gate, the register and probe-state records stood up, the design record written, syncs fired), and the falsification pass that produced the register's first population stands as the violation-tempting probe round, its ledger at the commissioning record. Rollback rehearsal: the landing's branch form (transport branch, squash, delete) is the rollback shape, exercised on every landing of record. Verdict: recompute-closed.

## Act 11. Canary scope

First slice: the trigger governs promotions of skill cores and spec text. Gate and scanner changes stand in every cycle's candidate set under the instance declaration (the activation instrument the challenger's rule reads), and cycle 1 ran over them on that basis; the earlier deferral of gate changes to the second cycle is struck, so the set has one statement, in the declaration. Exit criterion for widening: one full trigger cycle completed with its verdict artifact on record (met at cycle 1). Verdict: judgment-closed.

## Act 12. Handoff to steady state

Rounds pass to `autonomous_improvement_loop` under the bounds declared at `docs/instances/autonomous_improvement_loop.json`; this record stands under re-derivation at every fourth challenge cycle or whenever the loop flow changes, whichever comes first. The improvement loop's machinery stands instantiated for this loop as: the correction register (dispatch face and round ledger), the probe-state record (falsification state), the declared bounds (the four instance files), the challenge cadence (the forced gate), and the verdict artifacts (promotion record). Closing design verdict: complete; no act stands incomplete.
