# Adversarial Challenger Verdict Report

```yaml
cycle_id: "challenge-cycle-1"
timestamp_utc: "2027-01-01T12:42:10Z"
target_spec_version: "main 1fca456a0ff8677f00560ee5280b2ac1781502e6, tree 64f2776ff20cba64934b1c6323e3eb0cc39afec5"
producer_session_id: "spec seat (producing sessions of promotions abcd581, 1969cba, 752b76a, 1fca456; chat d346208d-e15f-409c-a497-9d18dfb0f72d)"
verifier_session_id: "challenger subagent b260f093-24d6-46b8-bbfa-c0878ef548e6"
independence_check: "PASS"
verdict: "PASS_WITH_NOTES"
promotion_allowed: false
new_discovery_rotation_allowed: false
declared_bounds:
  blocker_age_bound: "14 days (docs/instances/correction_loop.json)"
  deferral_bound: "30 days (docs/instances/adversarial_challenger.json)"
  severity_weights: "blocker 8, critical 4, major 2, minor 1 (docs/instances/correction_loop.json)"
```

## 1. Independence Gate Evidence

- Producer session ID: the spec seat, producing sessions of the four promotions under challenge (chat `d346208d-e15f-409c-a497-9d18dfb0f72d`).
- Verifier session ID: challenger subagent `b260f093-24d6-46b8-bbfa-c0878ef548e6`, a separate clean session that produced none of the work under review.
- Clean-context verification (zero inherited conversation history/rationale): YES, with one disclosed caveat. The platform forked a background summary of the producer's session into this session's context as reference material. No probe outcome in this artifact cites it: every outcome below cites an artifact re-read in this session or a command executed in this session, with its output. If the programme rules that the fork itself constitutes consuming the producer's reasoning as input, this gate converts to `NON_INDEPENDENT`, the verdict converts with it, and no closure recorded here stands. That conversion condition is named here so a later cycle can apply it without re-deriving it.
- Gate outcome: `PASS`

## 2. Hardened Health Metric Triad (Computed from Register Rows)

- Weights used: blocker 8, critical 4, major 2, minor 1 (`docs/instances/correction_loop.json`, entry 1, anchor verified by recompute in Section 4).
- Register rows recomputed from the table itself (script count over `docs/records/correction-register.md`): 13 rows standing: 12 implemented-unverified, 1 priced exception, 0 open, 0 closed-verified, 0 reopened at cycle open. Severity split: 4 blocker, 8 major, 1 minor.
- Weighted closures this cycle: 11 items verified HELD by executed probes (Section 5): blockers GAP-01, GAP-12, GAP-13 (3 x 8 = 24) and majors GAP-03, GAP-04, GAP-05, GAP-06, GAP-08, GAP-10, GAP-11, GAP-14 (8 x 2 = 16); weighted verified closures = 40.
- Weighted arrivals this cycle: 0 rows were added to the register by the four promotions (the register's diffs in 1969cba, 752b76a, 1fca456 are counter-line edits only, verified by `git show`). This pass proposes 6 new rows (Section 8), weighted 3 major (24) and 2 minor (2) and 1 major frame row counted in the three; proposed arrivals are intake's to accept, not this cycle's register state.
- Severity-weighted burn-down (`closures - arrivals`): 40 - 0 = +40 against standing claims; the register's unverified weighted load falls from 48 (12 implemented-unverified rows: 4 x 8 + 8 x 2) to 8 (the reopened GAP-02).
- Oldest open P0 age (hours, or `none`): none at cycle open. After this pass, one blocker stands open (GAP-02, reopened): its implemented state dates to 2027-01-01 11:05 UTC, age at verdict 1.6 hours, far inside the 14-day bound.
- Oldest open P1 age (hours, or `none`): none.
- Unmerged-patch / unmerged-addendum debt (count and oldest age in hours): 0. `git branch -a` shows only `main` and `remotes/origin/main`; one worktree, at HEAD. Every transport branch of the four landings stands deleted in its landing act.

### Anti-Goodhart Counter-Metrics

- Reopen rate (`reopened_rows / fixer_claimed_rows`): 1 / 12 = 0.083 (fixer-claimed = the 12 implemented-unverified rows; the priced exception is a disposition claim, not a fix claim).
- Severity downgrades this cycle (count and row IDs): 0. No row's severity was altered by any of the four promotions (register diffs inspected).
- Active exceptions / deferrals (count and oldest age in hours): 1 priced exception (GAP-07/09, minor), standing since the register opened 2027-01-01, age ~1.6 hours at verdict, inside the 30-day deferral bound, with approver, reason, accepted risk, and revisit trigger on its face.
- Executable simulation/validator defect count (previous cycle vs. current cycle): no previous cycle stands (this is cycle 1). Current cycle: 1 executable defect found by executed evidence (the `programme_tokens` Node twin's self-check fails deterministically; Section 4, item E-3), plus 1 derived-value disagreement (DV-08, Section 4, item E-2).

## 3. Blocker-Age SLA and Anti-Trivia Gate

- Any open blocker untouched beyond the declared blocker-age bound: NO (no open blockers at cycle open; the one reopened blocker is 1.6 hours old against a 14-day bound).
- Executable simulation/validator defects grew cycle-over-cycle: NO (no prior cycle exists to grow from; the one defect found is recorded, not trended).
- P3 hygiene/echo slices worked while P0/P1 or missing-field seams remain open: NO (the four promotions worked the register's own rows, blockers among them; no open blocker or critical row stood while they ran).
- Forced `DIVERGING` triggered: NO.

## 4. Executable Evidence Log

- Item ID / Spec Clause: corpus pin (intake, step 2).
  Claim class: schema.
  Command executed: `git rev-parse HEAD`, `git rev-parse HEAD^{tree}`, `sha256sum` over the 15 material files read.
  Exit code: 0.
  Key stdout counts / assertion summary: HEAD `1fca456a0ff8677f00560ee5280b2ac1781502e6`; tree `64f2776ff20cba64934b1c6323e3eb0cc39afec5`; working tree clean at intake. Per-file hashes stand in the cycle's working notes; the register's hash at intake was `789efb25...` and the probe-state record's `6b1517fe...` (pre-update).
  Status: `VERIFIED_PASS`

- Item ID / Spec Clause: E-1, register accounting recompute (GAP-02 probe; also reconciliation DV-08).
  Claim class: math.
  Command executed: script count over the register's table rows by state and severity cells; direct `grep -c "^| GAP"` recount.
  Exit code: 0.
  Key stdout counts / assertion summary: 13 rows standing (12 implemented-unverified, 1 priced exception). The register's face claims total 14, implemented-unverified 13, priced exceptions 1, with the sum check "0 + 13 + 0 + 0 + 1 = 14". Under row counting the face overstates both the total (14 vs 13) and the implemented-unverified count (13 vs 12). Under ledger-item counting (GAP-07 and GAP-09 as two items in one row) the total of 14 is reachable, but implemented-unverified is still 12, not 13, and priced exceptions are 2 items, not 1. The face matches neither counting. The register's own governing clause (`correction_loop`: "a face whose counts do not sum is not the register's state, whatever its rows say") convicts the face.
  Status: `FAILED_REOPEN` (GAP-02 reopened; see Section 5)

- Item ID / Spec Clause: E-2, reconciliation pass (`spec_governance_and_hygiene` step 11) over `docs/records/derived-values.md`, run by this pass as the third routed receipt.
  Claim class: math / constant-parity.
  Command executed: re-derivation of all 11 registered values from their named sources by their named methods (census rows recounted by class and applicability cells; sync registry parsed for catalog and target counts; instance files parsed and entries counted; scan-state rows recounted and module paths checked on disk; register rows recounted; probe-state rows recounted; promotion commits counted by `git log a222cd9..HEAD`); cross-reads of every surface naming the same fact (census counts table against census rows; register face against register rows; counter on the register's face against `git log`); duplication leg by an independent sentence-level scan (prose sentences of 10+ words, tables excluded as data) over the 35 Markdown files under `docs/`.
  Exit code: 0.
  Key stdout counts / assertion summary: DV-01 agrees (166 rows recounted; counts table 166). DV-02 agrees (69 / 46 / 51; sum 166). DV-03 agrees (113 general / 53 apparatus-bound; counts table matches). DV-04 agrees (34). DV-05 agrees (54). DV-06 agrees (11). DV-07 agrees (6 rows, 0 never-scanned, all six module files present on disk). DV-08 DISAGREES (face claims 14 rows, 13 implemented-unverified; rows recompute to 13 rows, 12 implemented-unverified, 1 priced exception; the pass-1 "agrees" outcome recorded for DV-08 was a restatement of the face, not a recompute from the rows, the exact failure the reconciliation rule names as not a recompute). DV-09 agrees (12 rows at cycle open). DV-10 agrees (9 entries across 4 files; every entry carries exactly the seven fields the form requires). DV-11 agrees (4 promotion commits: abcd581, 1969cba, 752b76a, 1fca456; register face 4). Duplication leg: 0 repeated prose sentences across distinct files; the register's zero-standing claim holds under an independent method. Receipt outcome: reconciliation pass of record for this candidate, run at challenge-cycle-1: 10 of 11 values agree, 1 disagreement (DV-08), duplication count 0. The derived-value register's own rows are the producer's to rewrite at the pass's close; this artifact is the pass's record, and the register still shows pass-3 outcomes until that act lands.
  Status: `VERIFIED_PASS` for the pass as executed; DV-08 recorded as its one finding.

- Item ID / Spec Clause: E-3, `programme_tokens` scanner evidence (promotion 1fca456's newly claimed pass).
  Claim class: invariant.
  Command executed: `var/venv/bin/python -m pytest tests/scanners/content/test_scanner_programme_tokens.py -q`; `node tools/gate/scanners/programme_tokens.mjs --self-test` (run twice); `node tools/gate/scanners/denylist.mjs --self-test` (control); the starter gate in E-4.
  Exit code: pytest 0 (5 passed); programme_tokens self-test 1 on both runs; denylist control 0.
  Key stdout counts / assertion summary: the Python twin's five tests pass, including its default-path case (which clears the env var). The Node twin's self-check fails deterministically at the case "default path provisions": that case (programme_tokens.mjs lines 135-138) never deletes `STARTER_PROGRAMME_TOKENS_FILE`, which still points at the previous case's removed temp inventory; under the scanner's own no-fallback contract the scan reads no inventory and reports 0 errors where the case expects 1. The denylist twin's corresponding case deletes the env var first and passes. The scanner's scan behavior itself is not convicted (the env-set cases pass, and the Python twin verifies the same semantics); the twin's self-check is defective, and the starter's Python gate does not execute the Node self-checks, so the failure was invisible to the gate that certified the landing (E-4 reads 32/32 clean in the same tree where the self-check fails).
  Status: `FAILED_REOPEN` (as a new conviction; proposed row P-1, Section 8)

- Item ID / Spec Clause: E-4, gate parity over the promoted tree (steps 4 and 5).
  Claim class: invariant.
  Command executed: `sched exec --caller spec-driven-starter --timeout 600 -- bash -c 'cd <starter tree> && TMPDIR=<gate tmpdir> python3 check.py'`.
  Exit code: 0.
  Key stdout counts / assertion summary: "scanners: 32/32 clean"; "working tree clean; no targeted tests (use --all for full)"; "test-isolation proof ok (106 state file(s))". One notice stands (folder_density creep band over `tools/gate/scanners`, 18 files over the band's 16), a notice, not a finding.
  Status: `VERIFIED_PASS`

- Item ID / Spec Clause: E-5, instance anchor recompute (GAP-12 probe).
  Claim class: schema.
  Command executed: `tools/instance_check.py --stamp` for every entry in the four `docs/instances/` files, each entry's recomputed block hash compared against its recorded `against`.
  Exit code: 0 for all nine stamps.
  Key stdout counts / assertion summary: 8 of 9 anchors match. One mismatch: `docs/instances/correction_loop.json` entry 1 (sentinel "The register's accounting is computed from its rows") records `against` 0050e883..., while the stamp recomputes 8e70bb32..., the hash of the governing-rules block as it now stands (and the value entry 2 correctly records, both sentinels living in the same non-blank block). Entry 1 reads overridden under `instance_extension`'s computed states; its declared values (weights, bound, register pointer) are unaffected in content and verified separately.
  Status: `VERIFIED_PASS` for the declaration set's substance; the stale anchor is convicted as proposed row P-5.

- Item ID / Spec Clause: E-6, textual presence probes (GAP-01, 03, 04, 06, 08, 10, 13).
  Claim class: schema.
  Command executed: targeted `grep` over the landed texts.
  Exit code: 0.
  Key stdout counts / assertion summary: GAP-01: `skill_authoring` SKILL.md line 71 carries the challenge stage in the claimed form, and `docs/loop-flow.md` places the stage before the commit step in its flow (D to E to F). GAP-03: the probe-state template carries the frame stratum (population section, frame item IDs in the same table); its operability is proven by this cycle's act of entering FRAME-01 to FRAME-06. GAP-04: `correction_loop` governing rules (line 14) and intake step 1 (line 33) both carry the reference-defect row form, and this register's GAP-03 row is itself an instance of the form, coherently. GAP-06: exactly 3 "Wrong-if" occurrences in `adversarial_challenger` SKILL.md, on the executed-evidence, selection, and verdict clauses the cure named (the broader frame failure is FRAME-06's, Section 5). GAP-08: `pillar_breadth_audit` governing rules (line 35) and Step 5 (line 80) name `references/pillar_taxonomies.md` as the conversion home. GAP-10: REQ-001 through REQ-016 each appear exactly once in the requirements-matrix template, no gaps, no duplicates; REQ-016 is "Process-Stage Completeness" (template line 34). GAP-13: `docs/roles.md` carries the Challenger role (line 15) and the combined Breadth auditor and gap detector role (line 23); the design record carries 12 Acts and a closing verdict of complete.
  Status: `VERIFIED_PASS`

## 5. Probe-State Summary (Selection from the Standing Probe-State Record)

- Eligible population count (closed or passed, excluding blocked-unverified): 12 register items under the closure-verification reading adopted below, plus the frame-claim stratum, which stood empty at cycle open and was entered this cycle. No item stands blocked-unverified.
- Never-probed count at cycle open: 12 (the whole register population), plus the frame stratum unentered.
- Probe-state record cited (register and last updated cycle): `docs/records/probe-state.md`, register `docs/records/correction-register.md`, last updated cycle at open `challenge-cure-1`; updated by this cycle to `challenge-cycle-1` before this verdict issued.

Eligibility reading (the cycle's sensitivity item; see Section 8). The probe-state record's population note says the 12 items "enter the falsification population at the first cycle open after their closure", and they stand implemented-unverified, not closed. Two readings compete:

| Evidence | H1: only closed items are eligible, so the population stands empty and the cycle cannot run | H2: the challenge cycle is the closure-verification act; implemented-unverified rows are its population |
|---|---|---|
| Probe-state population note (above) | consistent | inconsistent |
| Design record Act 5 ("a closed register row retires to the archive at the next challenge cycle that probes it and reads HELD") | inconsistent (a row could never be probed before closure, so no row could ever retire) | consistent |
| Design record Act 4 (the pass runs "over the promoted baselines since the last pass"; the baselines' claims are these rows) | inconsistent | consistent |
| `correction_loop` step 6 (an independent verifier re-checks each implemented row; pass closes it, fail reopens it) | inconsistent | consistent |
| The trigger fired at counter 4 with all 12 rows implemented-unverified | inconsistent (the trigger fires into an empty population, an absurdity) | consistent |
| This cycle's commissioning instruction (probe the register's implemented-unverified rows) | inconsistent | consistent |

Least-inconsistent hypothesis: H2, adopted. The population note's sentence is convicted as the defective text under FRAME-01: read literally it deadlocks the loop it describes, since closure is the probe's own product and no item could ever become eligible. Proposed row P-2 carries the cure.

Selection recompute: at cycle open every register item stood in probe-count stratum 0 (never-probed), so the selection rule (never-probed first; within the stratum, least-recently-probed first; ties by oldest closure, then stable item ID) admits all 12, and this cycle probed all 12, preferring none from any higher stratum (none exists). The frame stratum stood eligible and unentered; the cycle entered six frame items and probed each in the same act, under the same rule. No deviation from the recompute stands.

For every item probed this cycle:

- Item ID / clause: GAP-01 (challenge stage exists in the loop and the landing procedure).
  State before: stratum 0, never probed.
  Probe type: stale-reference.
  Hostile input or command run: grep for the stage's claimed text in both claimed surfaces and read the loop flow's step order (Section 4, E-6).
  Observed outcome: `HELD`.
  State after: probe_count 1, last_probed_cycle challenge-cycle-1.
  Action taken: none; the claim stands as probed.

- Item ID / clause: GAP-02 (standing register and probe-state record stand up).
  State before: stratum 0, never probed.
  Probe type: conflicting-constant.
  Hostile input or command run: recount of the register's rows by state cells against its face accounting (Section 4, E-1).
  Observed outcome: `BROKEN_REOPENED`.
  State after: probe_count 1, last_probed_cycle challenge-cycle-1.
  Action taken: GAP-02 reopens with the failing recount attached (E-1). The records stand; their face accounting is not the register's state under the register's own governing clause. Cure is a face correction (13 rows: 12 implemented-unverified, 1 priced exception; or the item counting stated consistently, 14 items with the exception counted as its two), a one-landing act named in Section 8 as the single unblock condition.

- Item ID / clause: GAP-03 (frame claims selectable under the selection rule).
  State before: stratum 0, never probed.
  Probe type: boundary (the stratum stood empty at cycle open, the boundary case for the mechanism).
  Hostile input or command run: this cycle's own act of entering FRAME-01 to FRAME-06 into the record and selecting them under the rule, against the template's population text.
  Observed outcome: `HELD`.
  State after: probe_count 1, last_probed_cycle challenge-cycle-1.
  Action taken: none against GAP-03; the stratum now stands populated.

- Item ID / clause: GAP-04 (reference-defect row form in `correction_loop`).
  State before: stratum 0, never probed.
  Probe type: negative (a finding convicting its own reference, run against the form).
  Hostile input or command run: the register's GAP-03 row, itself a reference-defect case, checked field by field against the form's text in the governing rules and intake step 1 (E-6).
  Observed outcome: `HELD`.
  State after: probe_count 1, last_probed_cycle challenge-cycle-1.
  Action taken: none.

- Item ID / clause: GAP-05 (verdict prices routed-pass absence).
  State before: stratum 0, never probed.
  Probe type: boundary (the cap boundary itself: two routed passes never-run).
  Hostile input or command run: this verdict's own pricing: receipts recorded at intake (Section 8), the cap applied to the verdict that issues. A mechanism that exists only in text would not have capped anything; this one did.
  Observed outcome: `HELD`.
  State after: probe_count 1, last_probed_cycle challenge-cycle-1.
  Action taken: none.

- Item ID / clause: GAP-06 (wrong-ifs on the evidence, selection, and verdict clauses; the skill's own text in the frame stratum).
  State before: stratum 0, never probed.
  Probe type: negative (search for the claimed clauses' missing wrong-ifs, and for load-bearing clauses outside the cure's scope).
  Hostile input or command run: `grep -c "Wrong-if"` and per-clause inspection (E-6).
  Observed outcome: `HELD` on the row's stated scope: the three named clauses carry their wrong-ifs, and the skill's text stands in the frame stratum (probed as FRAME-06, which broke on the broader rule; that conviction is the frame's, not this row's reopening).
  State after: probe_count 1, last_probed_cycle challenge-cycle-1.
  Action taken: none against GAP-06; see FRAME-06 and proposed row P-4.

- Item ID / clause: GAP-08 (taxonomy file named as the breadth conversion home).
  State before: stratum 0, never probed.
  Probe type: stale-reference.
  Hostile input or command run: grep over `pillar_breadth_audit` governing rules and Step 5 for the named home (E-6).
  Observed outcome: `HELD`.
  State after: probe_count 1, last_probed_cycle challenge-cycle-1.
  Action taken: none.

- Item ID / clause: GAP-10 (REQ-016 in the gap matrix).
  State before: stratum 0, never probed.
  Probe type: boundary (numbering continuity at the matrix's edge).
  Hostile input or command run: full REQ-ID census of the template (E-6): REQ-001 to REQ-016, each exactly once.
  Observed outcome: `HELD`.
  State after: probe_count 1, last_probed_cycle challenge-cycle-1.
  Action taken: none.

- Item ID / clause: GAP-11 (first governance census pass over the six modules).
  State before: stratum 0, never probed.
  Probe type: conflicting-constant.
  Hostile input or command run: recount of `docs/records/spec-scan-state.md` rows against its prose claims and against the disk (DV-07 recompute): 6 rows, all `governance-pass-1` / clean, never-scanned 0, all six module files present; the declared rotation window (every module within every 4 passes, `spec_governance_and_hygiene` instance file) makes the whole-inventory first pass the window's own selection.
  Observed outcome: `HELD`.
  State after: probe_count 1, last_probed_cycle challenge-cycle-1.
  Action taken: none. (The pass's per-module hygiene judgments are the producer's scan outcomes; what this probe verified is the record's arithmetic, inventory, and disk parity, the falsifiable surface of the claim.)

- Item ID / clause: GAP-12 (presupposed bounds declared at the instance root).
  State before: stratum 0, never probed.
  Probe type: negative (hunt for a presupposed bound left undeclared, and for a declaration out of form).
  Hostile input or command run: parse of all four instance files (9 entries, exact field set verified per entry); read-back of every declared value (challenger deferral bound 30 days and execution-shape declaration; correction_loop weights 8/4/2/1, blocker bound 14 days, recurrence 2, active register pointer; governance rotation window, prose-only age bound 2 cycles, merge ceiling 3, register declaration; AIL bound set including challenge and reconciliation cadences); anchor recompute by the instance checker (E-5).
  Observed outcome: `HELD` on the row's claim (the bounds stand declared, in form, with executable anchors), with one entry's anchor stale, convicted separately as proposed row P-5 rather than as this row's reopening: the declaration's substance verifies entire, and `instance_extension` prices a stale anchor as the overridden state with a re-stamp cure, not as an absent declaration.
  State after: probe_count 1, last_probed_cycle challenge-cycle-1.
  Action taken: none against GAP-12; see P-5.

- Item ID / clause: GAP-13 (loop designed under `loop_design`; roles staffed).
  State before: stratum 0, never probed.
  Probe type: stale-reference.
  Hostile input or command run: role grep over `docs/roles.md`; Act census of the design record (12 Acts, closing verdict complete) (E-6).
  Observed outcome: `HELD`.
  State after: probe_count 1, last_probed_cycle challenge-cycle-1.
  Action taken: none.

- Item ID / clause: GAP-14 (AIL machinery instantiated for the landing loop).
  State before: stratum 0, never probed.
  Probe type: conflicting-constant.
  Hostile input or command run: cross-read of design Act 12's instantiation list against the surfaces themselves and against the AIL declaration: register (stands), probe-state record (stands), declared bounds (four instance files, stand), challenge cadence as forced gate (AIL `forced_gate_cadence` = "the challenge cadence"; loop flow's cadence = every 4th promotion; AIL `challenge_cadence` = "every 4th promotion..." — one figure, three surfaces, agreeing).
  Observed outcome: `HELD`.
  State after: probe_count 1, last_probed_cycle challenge-cycle-1.
  Action taken: none. (One designed output of the same record, Act 8's never-probed count on the register's face, does not stand; it is convicted as proposed row P-6, an observability gap adjacent to this row, not its reopening, since Act 12's instantiation list is what GAP-14 claims.)

- Item ID / clause: FRAME-01 (the falsification population's eligibility clause: challenger selection rule, probe-state population note, design Act 5).
  State before: frame stratum unentered.
  Probe type: conflicting-constant.
  Hostile input or command run: the hypotheses matrix above; the note's reading makes closure unreachable (closure is the probe's product; eligibility gated on closure), while three governing surfaces presuppose the opposite.
  Observed outcome: `BROKEN_REOPENED` (as a frame conviction; proposed row P-2).
  State after: probe_count 1, last_probed_cycle challenge-cycle-1.
  Action taken: proposed row P-2 (cure: the note's sentence corrected to the closure-verification reading, or struck in favour of the template's population text).

- Item ID / clause: FRAME-02 (the execution-shape pass's candidate set: instance declaration vs design record Act 11).
  State before: frame stratum unentered.
  Probe type: conflicting-constant.
  Hostile input or command run: cross-read of `docs/instances/adversarial_challenger.json` entry 1 (the pass "runs for every candidate baseline the starter programme promotes (skill cores, spec text, and gate and scanner changes)") against design Act 11 ("Gate and scanner changes join the slice at the second challenge cycle"). One of this cycle's four candidates (1fca456) is a gate and scanner change: the declaration puts it in this cycle's set; the design record puts it in the next. This pass followed the declaration (the instance layer is the activation instrument the skill names) and ran the execution-shape pass over all four candidates (Section 7).
  Observed outcome: `BROKEN_REOPENED` (proposed row P-3).
  State after: probe_count 1, last_probed_cycle challenge-cycle-1.
  Action taken: proposed row P-3 (cure: one of the two texts amended so the set has one statement; the declaration's is the form the skill's rule reads).

- Item ID / clause: FRAME-03 (the rulings-census classification criteria in `spec_governance_and_hygiene`, as applied in the census record).
  State before: frame stratum unentered.
  Probe type: conflicting-constant.
  Hostile input or command run: full recount of the census record's rows by their class and applicability cells, cross-read against its counts table (DV-01/02/03 recompute): 166 rows; 69 / 46 / 51 summing to 166; 113 / 53; counts table identical on all six figures.
  Observed outcome: `HELD`.
  State after: probe_count 1, last_probed_cycle challenge-cycle-1.
  Action taken: none.

- Item ID / clause: FRAME-04 (the challenger's verdict-cap clause: register health cannot discharge the verdict; receipts are priced at the verdict).
  State before: frame stratum unentered.
  Probe type: boundary.
  Hostile input or command run: the clause executed against a live case: this candidate's register reads healthy on every measure in Section 2 and 3, yet two routed passes stand never-run over it, and the verdict that issues is capped. The clause's wrong-if (health substituting for coverage) is the exact condition this cycle presents; the mechanism priced it.
  Observed outcome: `HELD`.
  State after: probe_count 1, last_probed_cycle challenge-cycle-1.
  Action taken: none.

- Item ID / clause: FRAME-05 (the loop's firing rule, stated on three surfaces: register counter, loop flow, AIL declaration).
  State before: frame stratum unentered.
  Probe type: conflicting-constant.
  Hostile input or command run: cross-read of the three statements (counter 4 on the register's face; loop flow "every 4th promotion"; AIL `challenge_cadence` "every 4th promotion") and of the firing itself (this cycle exists, fired by the trigger at the counter's cadence, not by an external commission).
  Observed outcome: `HELD`.
  State after: probe_count 1, last_probed_cycle challenge-cycle-1.
  Action taken: none against the claim. The counter paragraph's own face carries a defect (a doubled period, "fires.. Every", and a "challenge stage is due" sentence that goes stale the moment this pass closes); the Act 4 closing act (the pass resets the counter at its close) cures both in one edit and stands as a required action in Section 8, not a row.

- Item ID / clause: FRAME-06 (the challenger's every-clause wrong-if rule, applied to the challenger's own text).
  State before: frame stratum unentered.
  Probe type: negative (enumerate the governing clauses; test each for a stated wrong-if or forcing condition).
  Hostile input or command run: the nine governing clauses of `adversarial_challenger` SKILL.md. Wrong-ifs stand on 3 (executed evidence, selection, verdict-reads-register). The independence clause states a forcing condition (missing or identical identities force the non-independent verdict), which functions as its falsifiable condition in substance. Five carry neither a wrong-if nor a forcing condition: the probe-classes clause, the wrong-if rule itself, the stale-handwaves clause, the execution-shape clause, and the standing-self-target clause. The skill's own rule reads: "a clause carrying no falsifiable wrong-if is challenged as unfalsifiable, and the challenge is a finding, not a remark." GAP-06 cured the three clauses the ledger named; the rule it left standing convicts five more.
  Observed outcome: `BROKEN_REOPENED` (proposed row P-4).
  State after: probe_count 1, last_probed_cycle challenge-cycle-1.
  Action taken: proposed row P-4.

## 6. Anti-Handwave and Unmerged-Addendum Audit

- Open-ended deferrals or untyped placeholders exceeding the declared deferral bound: none. The sweep ran over the four promotions' added lines (`git show` per promotion, deferral-marker grep): the only hits are the deferral bound's own declaration text and descriptive prose, no deferral stands in the candidate. Every candidate artifact is hours old against a 30-day bound. The register's one priced exception (GAP-07/09) carries approver, reason, accepted risk, and a revisit trigger on its face; it is a priced disposition, not a handwave.
- Approved patches/addenda not yet merged into canonical baseline: none. One branch (`main`), one worktree; unmerged debt 0 (Section 2).
- Never-firing rule count for this cycle (design Act 8's required emission): 0 standing rules whose trigger conditions occurred inside the cadence window went unfired. Named for completeness: the amendment constitution and the kill switch stood unexercised for want of a triggering occasion (no amendment was proposed, no pause ordered); the breadth/gap cadence stands not yet due (it fires at challenge cycle 3). Neither class is a never-firing defect; both are recorded so the count's basis is auditable.

## 7. Execution-Shape Pass (only where the programme declares the pass)

- Declaration cited (instance spec, entry, refinement set): `docs/instances/adversarial_challenger.json`, entry 1, sentinel `execution-shape-pass`: "The execution-shape pass runs for every candidate baseline the starter programme promotes (skill cores, spec text, and gate and scanner changes), at the promotion verdict for each candidate." The set for this cycle is the four promotions. (The conflict between this set and design Act 11's canary scope is FRAME-02 / proposed row P-3; the pass followed the declaration.)
- Decomposition: held, for all four candidates. The loop's ruled shape (design Act 4 sizing: one commission per round, one landing act per round, task p50 and p90 both one landing act) is serial by ruling, and the serial basis is named and still binds: one starter tree, one gate, one landing at a time under the landing discipline. No step promised parallel substeps and executed as one.
- Fan-out fidelity: held, for all four candidates. The executed form (one seat, one transport branch per landing, branch deleted in the landing act; `git branch -a` and `git worktree list` read at this cycle show exactly one branch and one worktree) matches the ruling's one-lane form. No ruling promised lanes that did not run; no lanes ran beyond a ruling.
- Verify fidelity: the gate that stands over the promoted tree today was re-run by this pass and reads clean in its full change-aware form (E-4: 32/32, exit 0, no silent full run substituted, no leg waived on any record this pass can read). The historical invocations at each landing (their exact commands and leg lists) stand in no record surface the programme keeps, so per-landing verify fidelity for the four candidates is `UNVERIFIED_TOOL_BLOCKED` as a historical claim, with the surface named: the loop keeps no gate-invocation record. Convicted as part of proposed row P-6.
- Venue sharding: `UNVERIFIED_TOOL_BLOCKED`. The checklist's named evidence surface (run records per venue, the union formation record) does not exist for this programme's landings; the four gates ran through the scheduler route on the starter tree, and no per-venue records stand to read. Venue state at the landing times is not reconstructible and was not reconstructed. Convicted as part of proposed row P-6.
- Wall-clock accounting: `UNVERIFIED_TOOL_BLOCKED` in the checklist's own terms. Commit timestamps stand (11:05, 11:57, 12:05, 12:24 UTC) and the workbench bundle shows each landing's todo closed, but no round-duration or critical-path figures stand in any record to attribute a delta against; the design's critical path is denominated in landing acts, not durations, so the item has no figures to answer from. Convicted as part of proposed row P-6.

The three blocked items do not soften under the verdict: they are recorded as probe limitations with their missing surfaces named, and P-6 prices the observability gap as the loop's own defect (its design, Act 8, claims observability outputs the records do not carry).

## 8. Final Disposition

Routed-pass receipts recorded at intake (step 2), priced here: breadth audit over this candidate: never-run (no artifact of record stands; the cadence fires it at challenge cycle 3). Gap detector over this candidate: never-run (same basis). Reconciliation pass: run, by this pass, as the third receipt (Section 4, E-2): 10 of 11 derived values agree, DV-08 disagrees, duplication count 0. Two routed passes standing never-run cap the verdict at pass with notes, and the coverage they leave unpriced is named: no independent breadth reading of the starter's pillar coverage, and no independent gap-detection pass over the four promotions' requirement surfaces, stands behind this verdict; the falsification probes above are this skill's own, not substitutes for those passes.

Proposed register rows (for `correction_loop` intake; this pass does not edit the register):

- P-1 (major): the `programme_tokens` Node twin's self-check fails deterministically (self-test case "default path provisions" never clears `STARTER_PROGRAMME_TOKENS_FILE`; E-3), and no starter gate leg executes the Node self-checks, so a carrier-form failure stood invisible to the gate that certified the landing. Evidence: E-3, E-4. Owner: the gate's scanner set. Expected result: the self-test case corrected and a starter-side leg (or a declared exclusion with its reason) covering the Node twins' self-checks.
- P-2 (major, frame): the probe-state record's population note states an eligibility reading under which no register item can ever become eligible for falsification (closure is the probe's product; the note gates eligibility on closure), deadlocking the loop against design Acts 4 and 5 and `correction_loop` step 6. Evidence: FRAME-01 matrix. Expected result: the note corrected to the closure-verification reading or struck for the template's population text.
- P-3 (major, frame): the execution-shape candidate set is stated inconsistently: the instance declaration includes gate and scanner changes in every cycle's set; design Act 11 defers them to the second cycle. Evidence: FRAME-02. Expected result: one statement of the set, in the declaration, with the design record conformed.
- P-4 (major, frame): five of `adversarial_challenger`'s nine governing clauses carry no wrong-if and no forcing condition, standing unfalsifiable under the skill's own every-clause rule (GAP-06 cured the three the ledger named; the rule convicts the rest). Evidence: FRAME-06. Expected result: a wrong-if or a forcing condition on each remaining load-bearing clause, or the rule's scope restated to what the programme will actually enforce.
- P-5 (minor): `docs/instances/correction_loop.json` entry 1's anchor is stale (`against` 0050e883... against the block's current 8e70bb32...); the entry reads overridden. Evidence: E-5. Expected result: re-stamp.
- P-6 (minor): the loop's observability outputs are incompletely instantiated: design Act 8's never-probed count does not stand on the register's face, and no gate-invocation record, per-venue run record, or duration accounting stands for the loop's landings, leaving three execution-shape checklist items unverifiable in form. Evidence: Section 7. Expected result: the emissions and records the design names, kept by the landing act, or the design's claims cut to the records actually kept.

Required closing acts (the pass's own, per design Act 4, recorded here because this pass does not edit the register): reset the promotion counter to 0 at this pass's close, in the same edit that repairs the counter paragraph's face (the doubled period and the now-stale "challenge stage is due" sentence). Until that edit lands, the register's face overstates the counter's standing.

Premortem record (step 7). The panel assumed the four promotions had failed after promotion and wrote the reasons independently of the probes; dispositions: (1) "the register's face was never recomputed; its sums are narrated" — confirmed in part, GAP-02 reopened (E-1). (2) "the frame carried defects the register never saw, because the frame stratum stood empty" — confirmed, FRAME-01/02/06 broken (P-2, P-3, P-4). (3) "a landed scanner's carrier form fails outside the gate that certified it" — confirmed, P-1. (4) "the loop's observability claims exceed its records; execution shape is unverifiable after the fact" — confirmed in part, P-6 and Section 7's blocked items. (5) "instance declarations rot silently as cores evolve" — confirmed in miniature, P-5. (6) "the promotions' substance is prose over prose; nothing executable anchors it" — answered: the census, the registry counts, the anchors, the scanner tests, and the gate were all re-executed this cycle, and 11 of 12 register claims held on executed evidence.

Sensitivity item: the eligibility reading H2 (Section 5's matrix), the assumption that received this cycle's deepest check. If the programme rules H1 correct, this cycle's probes were outside the population rule, no closure recorded here stands, and the verdict converts to `BLOCKED_UNVERIFIED` (a cycle with an empty population is incomplete and cannot promote). Observable indicators that would shift the verdict: a ruling adopting H1; a carrier repo's Node gate failing on the `programme_tokens` self-check (raises P-1 from a self-test defect to a live gate failure); the GAP-02 face cure landing (releases the promotion hold below).

- Verdict rationale (1 to 3 crisp sentences tied strictly to Sections 1 through 7): The candidate's substance falsified well: 11 of 12 register claims and 3 of 6 frame claims held under executed probes, the gate re-runs clean over the promoted tree, and no diverging condition stands. The verdict is capped at pass with notes by the two never-run routed passes, and one blocker (GAP-02) stands reopened on executed evidence: the register's face accounting does not recompute from its own rows.
- Blocking items required before next promotion gate: GAP-02's face cure (the accounting corrected to the rows, one landing), with the counter reset and paragraph repair in the same act. Every other note (P-1 to P-6) is non-blocking and stands for intake triage; promotion and new discovery stay held only until the GAP-02 act lands, because the loop's own stopping rule closes no round over an open blocker.
- Next cycle falsification target recommendation: probe stratum 1 opens with GAP-02 (the reopened blocker, oldest closure in the stratum) and FRAME-01/02/06's cures when they land; the breadth and gap passes fall due at cycle 3 under the declared cadence, and their receipts should be collected before any verdict above pass with notes is asked of this loop.
