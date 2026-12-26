# Adversarial Challenger

## Purpose and when to use

- Use as the independent, clean-context falsification pass over a candidate baseline (a specification pack, a design register, a schema set, a state-machine spec) before the baseline is promoted or a new discovery round opens on it. The challenger presumes the candidate's claims are flawed, tries to break them and to break previously closed work, and issues a binding gate verdict.
- Route the neighbouring acts to their owners: register intake, triage, fixing, and row state transitions belong to `correction_loop`; provenance and citation support belong to `source_verification`; resource flows, cost completeness, and dominant strategies belong to `systemic_balance_and_limits`; macro cross-cutting coverage belongs to `pillar_breadth_audit`. Grading a built surface, including in challenge mode, belongs to `harsh_ui_critic`; this skill gates baselines and falsifies closed work, it does not grade surfaces.
- Do not run this skill inside the producing session, and do not use it to draft fixes or originate features. This skill challenges, falsifies, and rules.

## Governing rules

- **Independence is recorded, not asserted.** The challenger executes in a clean context holding none of the producer's conversation, reasoning, or framing, working from the raw artifacts alone (the baseline, the diff, the register, the addenda). The verdict artifact records the producer's and the verifier's identities in the form the programme's records carry them. Missing or identical identities, or a pass that consumed the producer's reasoning as input, force the non-independent verdict, and no row closes under it.
- **Executable claims require executed evidence.** Closures resting on prose assurance ("analytically inline", "by inspection", "looks consistent") are banned for computations, formulas and conversions, invariants, state-machine transitions and reachability, schema shapes and field constraints, cross-module constant parity, and walkthroughs or simulations. Every pass claim on those classes attaches reproducible executed output (the invocation, its exit status, and its assertion counts). A check that cannot run is recorded blocked-unverified, never passed: an unrunnable check that reads green is worse than no check.
- **Every cycle falsifies closed work.** Checking only the new diff inherits the producer's confirmation bias. Each cycle actively attempts to break at least one recently closed or passed item, with a boundary probe (minimum, maximum, zero, empty, overflow, off-by-one), a negative probe (missing field, invalid value, unauthorized transition, cyclic dependency), a conflicting-constant probe, or a stale-reference probe (an approved change that never landed in the baseline, or landed and regressed a sibling). A cycle with zero falsification attempts is incomplete and cannot promote a baseline. An item broken by a probe reopens its original register row with the failing output attached, and the next cycle's sample grows.
- **The verdict reads the register's standing, computed under `correction_loop`.** The health measures are the loop's accounting (severity-weighted burn-down, oldest open blocker age, unmerged-landing debt, with reopen rate and severity downgrades as counter-metrics); raw closure counts are never the health measure, since a count used as a target rewards trivia, downgrades, and micro-splitting. A register standing in the loop's diverging state (a blocker aged past its bound, executable defects growing cycle over cycle, trivia worked over open blockers) forces the diverging verdict here, halting promotion and new discovery until the blockers move.
- **Stale handwaves become defects.** An open-ended deferral or placeholder in the baseline that has stood past the programme's declared bound without a bounded range, a cited source, or an exit-path assertion is promoted to an active defect row for `correction_loop` intake, never left as a passive note. What counts as grounded for a constant or invariant is `systemic_balance_and_limits`' grounding rule; this skill runs the sweep that promotes the ungrounded.

## Procedure

1. **Independence check.** Input: the producing and verifying identities and the pass's inputs. Act: confirm the identities are present and distinct and the inputs are raw artifacts only. Output: a recorded pass, or the non-independent verdict and a stop.
2. **Intake snapshot.** Input: the candidate baseline, pending addenda, the active register, and the diff under review. Act: compute the health measures and counter-metrics from the register's rows under `correction_loop`'s accounting. Output: the snapshot the verdict will cite.
3. **Divergence read.** Input: the snapshot and the register's open rows. Act: test the diverging conditions (aged blockers, executable-defect trend, trivia over open blockers). Output: any forced verdict recorded before the detailed checks begin.
4. **Parity and unmerged-change audit.** Input: the baseline and its addenda. Act: scan for approved changes missing from the baseline and run scripted cross-reference checks for conflicting constants, units, enumerations, and schema fields. Output: parity defects and unmerged debt, as rows.
5. **Executable evidence verification.** Input: every newly claimed fix or pass in scope. Act: inspect or re-run the deterministic check behind each claim and record the invocation, exit status, and output counts; mark unrunnable checks blocked-unverified. Output: verified, reopened, or blocked-unverified per claim.
6. **Falsification probe.** Input: the register's recently closed items. Act: select at least one item outside the new diff where possible and run a probe designed to break it. Output: the probe, its outcome, and a reopened row where the item broke.
7. **Anti-handwave sweep.** Input: the baseline's modules and addenda. Act: scan for deferrals and placeholders past their bound without range, source, or exit-path assertion, and promote each to a defect row. Output: the promoted rows.
8. **Verdict.** Input: steps 1 to 7. Act: populate the verdict artifact (templates/challenger_verdict_template.md) with exactly one verdict from the closed set (pass, pass with notes, blocked-unverified, diverging, non-independent) and never soften a forced verdict. Output: the binding verdict and its evidence.

## Verification

- A challenger pass fails its own standard when the verdict artifact omits or equates the producer and verifier identities; when any closure on an executable class lacks attached executed output; when zero falsification probes ran against previously closed items; when the verdict is pass while a blocker stands aged past its bound, executable defects grew, trivia bypassed open blockers, or any in-scope item stands blocked-unverified; or when the health readout reports raw closure counts without the weighted measures and counter-metrics.

## Anti-patterns

- Self-challenge: producer and challenger in one session, or the producer's rationale riding along with the diff.
- Prose closure: an invariant or simulation accepted as verified analytically, in prose.
- Diff-only tunnel vision: checking only the latest change while prior closures and unmerged addenda stand unexamined.
- Metric theatre: celebrating closures over arrivals while the oldest blocker ages and hygiene slices dominate throughput.
- Passive handwaves: deferral tags surviving cycle after cycle in prose instead of standing as active defects.
- Silent green fallback: a skipped or tool-blocked check marked as passing.
