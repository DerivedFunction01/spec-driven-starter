# Adversarial Challenger Verdict Report

```yaml
cycle_id: "challenge-cycle-2"
timestamp_utc: "2027-01-02T03:18:16Z"
target_spec_version: "main 51c034e2c8b02f8ef50f357460fbef8139a4b306, tree a7e14834c3210e2e20e2e71b3ee7dc14674e24af"
producer_session_id: "spec seat (producing sessions of promotions 1f0d381, 35fef0d, 6f76239, 6a16762, c0cda41, 32c2302, bb1c5a9, 51c034e; chat d346208d-e15f-409c-a497-9d18dfb0f72d)"
verifier_session_id: "challenger subagent 051d4568-bfdf-4060-b9ad-b635702cea1b"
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

- Producer session ID: the spec seat, producing sessions of the eight promotions under challenge (chat `d346208d-e15f-409c-a497-9d18dfb0f72d`).
- Verifier session ID: challenger subagent `051d4568-bfdf-4060-b9ad-b635702cea1b`, a separate clean session that produced none of the work under review.
- Clean-context verification (zero inherited conversation history/rationale): YES, with one disclosed caveat, the same condition cycle 1 disclosed. The platform forked a background summary of the producer's session into this session's context as reference material. No probe outcome in this artifact cites it: every outcome below cites an artifact re-read in this session or a command executed in this session, with its output. If the programme rules that the fork itself constitutes consuming the producer's reasoning as input, this gate converts to `NON_INDEPENDENT`, the verdict converts with it, and no closure recorded here stands. That conversion condition is named here so a later cycle can apply it without re-deriving it.
- Skill text read: the starter-carried form, `skills/review/adversarial_challenger/SKILL.md`; the workspace mirror of the skill was diffed against it in this session and is byte-identical, so the two readings are one.
- Gate outcome: `PASS`

## 2. Hardened Health Metric Triad (Computed from Register Rows)

- Weights used: blocker 8, critical 4, major 2, minor 1 (`docs/instances/correction_loop.json`, anchors verified by recompute in Section 4, item E-6).
- Register rows recomputed from the table itself (script count over `docs/records/correction-register.md`): 19 rows standing: 11 closed-verified, 6 implemented-unverified, 1 open, 1 priced exception, 0 reopened. Severity split: 4 blocker, 12 major, 3 minor. The register's face accounting recomputes exactly (19 = 11 + 6 + 1 + 1; the face's never-probed count of 6 matches the P rows' standing at cycle open). This is the recount GAP-02's cycle-1 reopening demanded; it holds.
- Weighted closures this cycle: 4 items verified HELD by executed probes (Section 5): majors P-2, P-3, P-4 (3 x 2 = 6) and minor P-5 (1); weighted verified closures = 7. A further 8 stands verified but untransitioned: GAP-02's face cure, recomputed under the reconciliation pass (Section 4, E-2); the row's state transition is intake's act on this artifact, so it is not counted as a closure here. P-1's probe verified the row's claim as stated, including its standing remainder, so the row does not close and contributes no closure weight.
- Weighted arrivals this cycle: 0 rows were added to the register by the eight promotions (register diffs in `1f0d381..51c034e` touch the counter and record prose only; no row or severity cell changed, verified by `git diff`). This pass proposes 3 new rows (Section 8), weighted 2 major (4) and 1 minor (1); proposed arrivals are intake's to accept, not this cycle's register state.
- Severity-weighted burn-down (`closures - arrivals`): 7 - 0 = +7 on executed probes this cycle; the register's unclosed weighted load falls from 18 at cycle open (GAP-02 8 + P-1 to P-4 8 + P-5 1 + P-6 1) to 11 on this cycle's evidence (GAP-02 8 + P-1 2 + P-6 1), or to 3 once intake transitions the verified rows.
- Oldest open P0 age (hours, or `none`): none in open state. The one unclosed blocker, GAP-02, stands implemented-unverified; its cure landed 2027-01-01 12:49 UTC (commit `1c1f339`), age at verdict ~38.5 hours, far inside the 14-day bound, and its cure surface is verified in E-2.
- Oldest open P1 age (hours, or `none`): none.
- Unmerged-patch / unmerged-addendum debt (count and oldest age in hours): 0. `git branch -a` lists `main` and `remotes/origin/main` only; the single worktree stands at HEAD. The biome cure's transport branch stands squash-merged and deleted in its landing act; the follow-on cures landed directly on main.

### Anti-Goodhart Counter-Metrics

- Reopen rate (`reopened_rows / fixer_claimed_rows`): 0 / 6 = 0.0 (fixer-claimed = the 6 implemented-unverified rows standing at cycle open; no register row reopened this cycle. One frame item broke, FRAME-08, which is a frame conviction with a proposed row, not a register-row reopen).
- Severity downgrades this cycle (count and row IDs): 0. No row's severity cell changed in any of the eight promotions (register diffs inspected).
- Active exceptions / deferrals (count and oldest age in hours): 1 priced exception (GAP-07/09, minor), standing since the register opened 2027-01-01, age ~38.5 hours at verdict, inside the 30-day deferral bound, with approver, reason, accepted risk, and revisit trigger on its face. Its revisit trigger (the first breadth pass under the new cadence) falls due at challenge cycle 3 and is not yet owing.
- Executable simulation/validator defect count (previous cycle vs. current cycle): previous cycle 1 executable defect (the `programme_tokens` Node twin's self-check) plus 1 derived-value disagreement (DV-08). Current cycle: 1 executable defect (the sync checker's literal-span extractor, demonstrated on a hostile fixture, latent in the current corpus; Section 4, item E-4), 1 derived-value method/value disagreement (DV-11, E-2), and 1 unverifiable history asserted in a living record (the DV-05 pass-8 note, E-2). The count is comparable, not growing; each defect stands in machinery landed this round and was found in the round's own cycle.

## 3. Blocker-Age SLA and Anti-Trivia Gate

- Any open blocker untouched beyond the declared blocker-age bound: NO (no blocker stands in open state; the one unclosed blocker is implemented-unverified, verified cured on its surface, and ~38.5 hours old against a 14-day bound).
- Executable simulation/validator defects grew cycle-over-cycle: NO (one executable defect each cycle; this cycle's is latent in the corpus it guards, with zero live instances, against last cycle's live one).
- P3 hygiene/echo slices worked while P0/P1 or missing-field seams remain open: NO (the eight promotions worked two owner-ruled spec sharpenings and one routed gate cure with its same-act carriage follow-ons; no open blocker or critical row stood while they ran; the one open row, P-6, is minor and its trigger, the design record's re-derivation, has not occurred).
- Forced `DIVERGING` triggered: NO.

## 4. Executable Evidence Log

- Item ID / Spec Clause: corpus pin for this cycle (intake, step 2; the tree at `51c034e`).
  Claim class: schema.
  Command executed: `git rev-parse HEAD`, `git rev-parse HEAD^{tree}`, `git status`, `sha256sum` over the material files read.
  Exit code: 0.
  Key stdout counts / assertion summary: HEAD `51c034e2c8b02f8ef50f357460fbef8139a4b306`; tree `a7e14834c3210e2e20e2e71b3ee7dc14674e24af`; working tree clean at intake. Per-file hashes at intake: correction-register.md `26521781...`, derived-values.md `f44903f1...`, probe-state.md `bad8dadc...` (pre-update; this cycle's step-9 update is the only working-tree change this pass makes besides this artifact), supervision-rules.md `b223dd90...`, supervision-rules-census.md `494b287b...`, sync_spec_files.py `e7f49d30...`, check.mjs `1c1f7ad6...`, adversarial_challenger SKILL.md `89bce23e...`. Surfaces outside the pin: the sync registry `var/config/spec-sync.json` is untracked, so its state is pinned only by the counts recomputed in E-2 at verdict time, not by any commit; the carrier repos' trees are outside the pin except where a spot check names one (E-7).
  Status: `VERIFIED_PASS`

- Item ID / Spec Clause: E-1, gate parity over the promoted tree (steps 4 and 5).
  Claim class: invariant.
  Command executed: `python3 check.py` from the starter root with TMPDIR set to the gate's scratch directory; `node tools/gate/check.mjs --self-check`; `node tools/gate/scanners/programme_tokens.mjs --self-test`.
  Exit code: 0 for all three.
  Key stdout counts / assertion summary: the Python gate reads "scanners: 32/32 clean", "working tree clean; no targeted tests", "test-isolation proof ok (106 state file(s))", with the one standing notice (folder_density creep band over `tools/gate/scanners`, 18 files over the band's 16), a notice, not a finding. The Node self-check run passes every scanner self-check it executes, and the `programme_tokens` twin's self-test, the cycle-1 defect, now reads `[PASS] programme_tokens --self-check` (see also the P-1 probe, Section 5).
  Status: `VERIFIED_PASS`

- Item ID / Spec Clause: E-2, reconciliation pass (`spec_governance_and_hygiene` step 11) over `docs/records/derived-values.md`, run by this pass as the third routed receipt.
  Claim class: math / constant-parity.
  Command executed: re-derivation of all 11 registered values from their named sources by their named methods (census rows recounted by class and applicability cells from the census record's rows; sync registry parsed for catalog and target counts; scan-state rows recounted; instance files parsed and entries counted; register rows recounted by state and severity cells; probe-state rows recounted; promotion commits enumerated by `git log 1c1f339..HEAD`); the duplication leg stands on the gate's restatement leg over the same tree (E-1 reads it clean), the mechanism the register itself names.
  Exit code: 0.
  Key stdout counts / assertion summary: DV-01 agrees (167 rows recounted; counts table 167). DV-02 agrees (69 measure-carrying / 47 gate-carrying / 51 prose-only; sum 167). DV-03 agrees (114 general; apparatus cells recount to 53 across twelve named apparatus values, and the counts table's subcounts sum to 53). DV-04 agrees (34 skill-catalog keys). DV-05 agrees on its current value (gate catalog counts 54 entries, none under `tools/gate/data/`); its pass-8 history does not verify (below). DV-06 agrees (11 targets). DV-07 agrees (6 scan-state rows, all `governance-pass-1` / clean, 0 never-scanned). DV-08 agrees (19 rows: 11 closed-verified, 6 implemented-unverified, 1 open, 1 priced exception; the register's face recomputes exactly, which is also GAP-02's cure surface). DV-09 agrees at cycle open (18 probe-state rows); this cycle's step-9 update brings the record to 25 rows, so the register's next recompute at the close landing reads 25, an expected delta this artifact names in advance. DV-10 agrees (9 entries across 4 files; anchors in E-6). DV-11 DISAGREES under its named method (below). Receipt outcome: reconciliation pass of record for this candidate, run at challenge-cycle-2: 10 of 11 values agree, 1 disagreement (DV-11), and 1 value whose current figure agrees while its recorded history does not verify (DV-05).
  DV-11 detail: the value stands at 5 on the correction register's face, and its named method reads "Count the promotion commits since the register's opening landing, this landing included". Neither half of the method produces 5. Counting commits in the cycle's range gives 8 (`git log 1c1f339..HEAD`: 1f0d381, 35fef0d, 6f76239, 6a16762, c0cda41, 32c2302, bb1c5a9, 51c034e), or 9 including the close landing `1c1f339` itself; counting since the register's opening landing gives the whole promotion history, not 5. The value 5 reconciles only under a reading no surface states as the method: grouped landing acts since the last challenger pass (the cycle-1 close landing, the two no-legacy-shims landings, the biome landing, and its carriage follow-ons as one act). The design record supports the act grain (Act 2: one item per landing act; Act 4: round length one landing), so the value is defensible and the method text is the defective surface; proposed row Q-2 carries the cure, and Section 5's FRAME-05 entry prices the consequence.
  DV-05 history detail: the pass-8 note states the pre-cure face of 54 "had silently absorbed the two data entries the class-leg landing's count never priced", implying a pre-cure catalog of 56. The one executed measurement of record before the cure is cycle 1's parse at `1fca456`, which read the catalog at 54 total. If the two data entries stood in the catalog then, the class-leg count priced them, contrary to the note; if they entered after cycle 1, the note's mechanism is wrong about when, and the entry was an untracked registry edit no record names. The registry is untracked, so no history can be recomputed either way; the current value agrees, and the history sentence asserts more than any evidence the programme keeps can carry. Proposed row Q-3 carries the cure.
  Status: `VERIFIED_PASS` for the pass as executed; DV-11 recorded as its disagreement, the DV-05 note as its unverifiable-history finding.

- Item ID / Spec Clause: E-3, the biome leg's conditional form (promotion `6f76239`'s newly claimed pass; frame claim FRAME-07).
  Claim class: invariant.
  Command executed: `node tools/gate/check.mjs --target <synthetic carrier>` in three cases, the carrier built in `/tmp` with the pinned biome 2.2.5 binary reached through a whole-`node_modules` link (the producer's first synthetic attempt failed on a pnpm shim resolution artifact, so this pass rebuilt the carrier in the form that resolves) and a biome.json whose includes cover `tools/gate/**`.
  Exit code: 0 (leg verdicts read from the runner's output lines).
  Key stdout counts / assertion summary: clean carrier: `[PASS] biome: files=1 errors=0 notices=0`. Dirty carrier (a mis-formatted file inside the included tree): `[FAIL] biome: files=2 errors=1 notices=0`. No-contract target (no biome.json, no binary): the leg is absent from the run entirely (0 biome lines). A first dirty attempt with the file outside the config's includes read PASS with files=1, which is the leg faithfully reporting biome's own population, not a leg defect: the leg's summary carries the checked-file count, so a carrier whose includes exclude a tree can see the population it priced. The leg is wired only in run mode, not self-check mode (check.mjs main(), read in this session).
  Status: `VERIFIED_PASS`

- Item ID / Spec Clause: E-4, the sync checker's literal-span import extraction (promotion `bb1c5a9`'s newly claimed pass; frame claim FRAME-08).
  Claim class: invariant.
  Command executed: the checker's own `mjs_imports` over four hostile fixtures written to a scratch directory; `import_gaps` over the standing registry; and a corpus ground-truth comparison, esbuild 0.28.2's parser (from the steampower carrier's installed toolchain) over all 22 `tools/gate` .mjs files against `mjs_imports` on the same files, paths normalized.
  Exit code: 0 for the checker invocations and the comparison script.
  Key stdout counts / assertion summary: fixture f2 (import text inside a template literal, a real import after it) reads only the real import; f3 (escaped quote in a string) and f4 (apostrophe in a line comment) read correctly; `import_gaps` over the registry returns the empty list, and `import-boundary.mjs` reads exactly its one real import (the phantom-import class `bb1c5a9` cured is cured). Fixture f1 breaks the extractor: a source whose first line is `const re = /'/;` followed by a real `import { x } from "./real.mjs";` returns the empty list. The span machine does not recognize regex literals, so the quote inside the regex opens a string span that swallows the import; the missing-import validation then certifies a file whose imports it never read. Corpus exposure today: zero; the esbuild comparison agrees with the checker on all 22 gate files (0 substantive mismatches), so no live carrier import is hidden. The defect is a latent false-negative class in the carriage validator every sync relies on, demonstrated by executed fixture, not a live miscount.
  Status: `FAILED_REOPEN` (as a frame conviction; proposed row Q-1, Section 8)

- Item ID / Spec Clause: E-5, the gate-data carriage cure's loop closure (promotion `51c034e`).
  Claim class: invariant.
  Command executed: read of both data-driven scanners' missing-file paths (`loadData` in `tools/gate/scanners/test-live-seams.mjs` and `tools/gate/scanners/asset-detail.mjs`); directory reads of the two live gate carriers' `tools/gate/data/`.
  Exit code: 0.
  Key stdout counts / assertion summary: a missing data file is a safe default in both scanners (test-live-seams proceeds with an empty `extra_files` set over its name-formed population; asset-detail proceeds on its compiled-in DEFAULTS), so no carrier faces a hard cliff if its data instance is absent. Both live carriers (the steampower carrier and the tracker carrier) retain their data files on disk as repo-own after the catalog removal; neither ever carried the starter's `test-live-seams.json`, which was target-supplied by its design from its first landing (`05bcf71`). The removal changes carriage, not any running surface.
  Status: `VERIFIED_PASS`

- Item ID / Spec Clause: E-6, instance anchor recompute (P-5 probe; also GAP-12's standing surface).
  Claim class: schema.
  Command executed: the nine-entry stamp recompute of cycle 1's E-5, run for every entry in the four `docs/instances/` files.
  Exit code: 0 for all nine stamps.
  Key stdout counts / assertion summary: 9 of 9 anchors match, including `docs/instances/correction_loop.json` entry 1 at `8e70bb32...`, the value cycle 1 found stale at `0050e883...`; the re-stamp P-5 claims stands. Both `adversarial_challenger` entries also stamp at the block's current hash after P-4's wrong-if edits, so the re-stamp half of P-4's claim verifies in the same run.
  Status: `VERIFIED_PASS`

- Item ID / Spec Clause: E-7, textual presence and carriage spot checks (promotions `1f0d381`, `35fef0d`).
  Claim class: schema.
  Command executed: targeted `grep` over `docs/supervision-rules.md`; byte comparison (`cmp`) of the corpus against two carriers' synced copies.
  Exit code: 0.
  Key stdout counts / assertion summary: the sharpened unit stands in the corpus ("A migration is not landed while the code it supersedes...", line 1304) with its completion ("The deletion's breakage is its detection...", line 1317; the rejected alternative named the stale discovery, line 1325). The supreme-octo-robot and steampower-v1-only copies of the corpus are byte-identical to the starter's. The remaining five carriers' syncs stand on the producer's sync records, not re-verified here; the two spot checks are the falsifiable sample, and both hold.
  Status: `VERIFIED_PASS`

## 5. Probe-State Summary (Selection from the Standing Probe-State Record)

- Eligible population count (closed or passed, excluding blocked-unverified): the closure-verification population adopted at cycle 1 (implemented-unverified rows are the cycle's population), plus the frame-claim stratum. At cycle open: 6 implemented-unverified register rows (GAP-02 and P-1 to P-5), 1 open row (P-6), 11 closed-verified register rows standing probed at cycle 1, and 6 frame items standing probed at cycle 1. No item stands blocked-unverified.
- Never-probed count at cycle open: 6 register items (the cycle-1 intake rows P-1 to P-6, which stood unentered in the probe-state record), plus any frame claims the new candidate carries unentered.
- Probe-state record cited (register and last updated cycle): `docs/records/probe-state.md`, register `docs/records/correction-register.md`, last updated cycle at open `challenge-cycle-1`; updated by this cycle to `challenge-cycle-2` before this verdict issued.

Selection recompute: at cycle open the never-probed stratum (probe_count 0) held the six P rows and no entered frame items. P-6 stands open with no cure implemented, so nothing stands for a probe to falsify; it stands outside the closure-verification population until its cure lands, and the cycle checked the one part of its claim that stands today (the register face's never-probed count, verified in E-2) without entering it. The cycle probed the five eligible stratum-0 register items (P-1 to P-5), entered the candidate's two new frame claims in the same stratum (FRAME-07, the biome leg's conditional form; FRAME-08, the literal-span extraction) and probed both, then, with the lower stratum exhausted, re-probed one stratum-1 item (FRAME-05, the firing rule) whose surface the candidate's own promotions put in question. No item was selected from a higher stratum while an eligible item stood unselected in a lower one. The GAP rows stand closed-verified from cycle 1 and were not re-probed; GAP-02's cure surface was recomputed by the reconciliation pass (E-2) as that pass's own evidence, not as a falsification probe, and its probe state is unchanged.

For every item probed this cycle:

- Item ID / clause: P-1 (the `programme_tokens` Node twin's self-check fails deterministically, and no gate leg executes the Node twins' self-checks).
  State before: stratum 0, never probed; row implemented-unverified.
  Probe type: negative (run the check the gate never runs; hunt for the leg the remainder says does not exist).
  Hostile input or command run: `node tools/gate/scanners/programme_tokens.mjs --self-test` and the full `node tools/gate/check.mjs --self-check` (E-1); grep of `check.py` and the Python checks tree for any invocation of the Node self-checks.
  Observed outcome: `HELD` on the row's stated claim, which is a two-part claim and verifies in both parts: the self-test case stands corrected and passing (E-1), and the coverage remainder stands exactly as the row declares it (no leg in the starter's Python gate executes the Node twins' self-checks; `check.mjs --self-check` exists as a manual mode the landing gate does not invoke; the biome landing, a gate-mechanism landing, added a lint leg and did not discharge this remainder, and the row does not claim it did).
  State after: probe_count 1, last_probed_cycle challenge-cycle-2.
  Action taken: none; the row stands implemented-unverified on its remainder, for a gate-mechanism landing or a declared exclusion to close.

- Item ID / clause: P-2 (the probe-state record's population note stated an eligibility reading under which no item can ever become eligible).
  State before: stratum 0, never probed; row implemented-unverified.
  Probe type: stale-reference.
  Hostile input or command run: read-back of the record's population note against design Acts 4 and 5 and `correction_loop` step 6, the three surfaces FRAME-01 convicted it against.
  Observed outcome: `HELD`. The note now states the closure-verification reading (a row becomes eligible by standing implemented-unverified; closure is the probe's product), and this cycle's own selection ran on it without deadlock: the stratum-0 population was selectable and was probed.
  State after: probe_count 1, last_probed_cycle challenge-cycle-2.
  Action taken: none; the claim stands as probed.

- Item ID / clause: P-3 (the execution-shape candidate set stated inconsistently between the instance declaration and design Act 11).
  State before: stratum 0, never probed; row implemented-unverified.
  Probe type: conflicting-constant.
  Hostile input or command run: cross-read of `docs/instances/adversarial_challenger.json` entry 1 (the pass runs for every promoted candidate, gate and scanner changes named) against design Act 11 as it now stands.
  Observed outcome: `HELD`. Act 11 states the set has one statement, in the declaration, and strikes the earlier deferral of gate changes to the second cycle; the two texts agree, and this cycle's execution-shape pass (Section 7) ran over the set the declaration names, gate changes included.
  State after: probe_count 1, last_probed_cycle challenge-cycle-2.
  Action taken: none.

- Item ID / clause: P-4 (five of `adversarial_challenger`'s nine governing clauses carried no wrong-if and no forcing condition).
  State before: stratum 0, never probed; row implemented-unverified.
  Probe type: negative (enumerate the governing clauses; test each for a stated wrong-if or forcing condition; test the new wrong-ifs for executable reachability).
  Hostile input or command run: per-clause inspection of the nine governing clauses in `skills/review/adversarial_challenger/SKILL.md`; anchor recompute for the re-stamp half (E-6).
  Observed outcome: `HELD`. Eight "Wrong-if" passages now stand: the three cycle 1 found (executed evidence, selection, verdict) plus the five P-4 names (probe-classes, the wrong-if rule itself, stale-handwaves, execution-shape, standing-self-target). The ninth clause, independence, carries the forcing condition cycle 1 already accepted in substance (missing or identical identities, or consumed producer reasoning, force the non-independent verdict). Reachability spot-checks: the probe-classes wrong-if is testable against intake receipts (cycle 1's routed findings stand taken up as this register's P rows); the stale-handwaves wrong-if is testable by a cycle's own sweep (Section 6 ran it); the execution-shape wrong-if was FRAME-02's live case and its cure is P-3, verified above; the standing-self-target wrong-if is testable against this record (the skill's text was probed as FRAME-06 and its clauses again here). The anchors re-stamped (E-6).
  State after: probe_count 1, last_probed_cycle challenge-cycle-2.
  Action taken: none.

- Item ID / clause: P-5 (`docs/instances/correction_loop.json` entry 1's anchor stale; the entry read overridden).
  State before: stratum 0, never probed; row implemented-unverified.
  Probe type: conflicting-constant.
  Hostile input or command run: the nine-entry stamp recompute (E-6).
  Observed outcome: `HELD`. Entry 1 records `against` 8e70bb32..., the block's current hash; 9 of 9 anchors across the declaration set match.
  State after: probe_count 1, last_probed_cycle challenge-cycle-2.
  Action taken: none.

- Item ID / clause: FRAME-05 (the loop's firing rule, stated on the register's counter, the loop flow, and the design record).
  State before: stratum 1, probed at challenge-cycle-1 (HELD).
  Probe type: conflicting-constant.
  Hostile input or command run: cross-read of the three statements against the firing's observed sequence and against `docs/loop-flow.md`'s due-stage sentence ("A promotion that closes while the stage stands due and unfired is visibly incomplete... and the register takes a row for the miss"). The counter reached 4 at the biome landing (`6f76239`, per reconciliation-pass-7); two further commits (`bb1c5a9`, `51c034e`) closed before this cycle opened, and the register carries no miss row.
  Observed outcome: `HELD`, under the grouped-act reading the register's own face states: the follow-on commits are the biome landing's carriage cures, counted as that landing's one act, so the counter reached the cadence only as the act completed and the next round opened with this pass, with no promotion closing over a due stage. The outcome is reading-dependent in a way the frame should not have to carry: under the commit reading DV-11's method states, two promotions closed over a due stage and the miss row the loop flow prescribes is owed and absent. That ambiguity is not FRAME-05's text, which agrees on all three surfaces; it is the counter's undefined unit, convicted as proposed row Q-2 with DV-11's method as its defective surface. If intake rules the commit reading correct, this outcome converts to BROKEN and the miss row is owed; the conversion condition is named here so it can be applied without re-deriving it.
  State after: probe_count 2, last_probed_cycle challenge-cycle-2.
  Action taken: proposed row Q-2 (Section 8).

- Item ID / clause: FRAME-07 (the biome leg's conditional form: a carrier with a biome contract is linted whole-tree; a repo carrying neither biome.json nor the pinned binary has no biome leg).
  State before: frame stratum unentered (the claim entered the frame with promotion `6f76239`).
  Probe type: boundary (the leg's three boundary states: contract present and clean, contract present and dirty, contract absent).
  Hostile input or command run: the three synthetic-carrier runs (E-3).
  Observed outcome: `HELD` in all three states, including the population subtlety the probe surfaced and cleared (a file outside the carrier config's includes is outside biome's population, and the leg reports biome's verdict over biome's population with the checked-file count on its face).
  State after: probe_count 1, last_probed_cycle challenge-cycle-2.
  Action taken: none.

- Item ID / clause: FRAME-08 (the sync checker's import extraction reads imports outside string literals, so fixture text is no longer read as code).
  State before: frame stratum unentered (the claim entered the frame with promotion `bb1c5a9`).
  Probe type: negative (hostile source shapes the span machine was not built against).
  Hostile input or command run: the four fixtures and the corpus ground-truth comparison (E-4).
  Observed outcome: `BROKEN_REOPENED` as a frame conviction. The cured class (fixture strings read as imports) is cured, and the current corpus is clean under a parser ground truth; the claim as stated ("reads imports outside string literals") is falsified in general by the regex-literal shape: a quote inside a regex literal opens a phantom span, and an import the validation exists to catch goes unread. The failure mode is the silent direction, a false negative in a carriage validator.
  State after: probe_count 1, last_probed_cycle challenge-cycle-2.
  Action taken: proposed row Q-1 (Section 8).

## 6. Anti-Handwave and Unmerged-Addendum Audit

- Open-ended deferrals or untyped placeholders exceeding the declared deferral bound: none found. The sweep ran over the eight promotions' added lines (`git show` per promotion, deferral-marker grep): the only hit is the word "placeholder" inside a scanner's finding text for a bare-primitive asset in `6f76239`, a domain term, not a deferral; every candidate artifact is hours old against the bound. GAP-07/09, the register's one priced exception, carries approver, reason, accepted risk, and a revisit trigger on its face: a priced disposition, not a handwave.
- Approved patches/addenda not yet merged into canonical baseline: none. Unmerged debt 0 (Section 2): one branch, one worktree.
- Never-firing rule count for this cycle (design Act 8's required emission): 0 under the reading this verdict adopts (FRAME-05). Named for completeness: the amendment constitution and the kill switch stood unexercised, no amendment proposed and no pause ordered; the breadth/gap cadence is not yet due and fires at challenge cycle 3. One rule's count is reading-dependent and stands named rather than silently zero: the loop flow's due-stage rule counts 0 under the grouped-act reading and 1 (with a miss row owed) under the commit reading DV-11's method states; proposed row Q-2 is where that count is settled.

## 7. Execution-Shape Pass (only where the programme declares the pass)

- Declaration cited (instance spec, entry, refinement set): `docs/instances/adversarial_challenger.json`, entry 1, sentinel `execution-shape-pass`: "The execution-shape pass runs for every candidate baseline the starter programme promotes (skill cores, spec text, and gate and scanner changes), at the promotion verdict for each candidate." The set for this cycle is the eight promotions. (The cycle-1 conflict between this set and design Act 11 is cured and verified as P-3, Section 5; the two texts now state one set.)
- Decomposition: held, for all eight promotions. The loop's ruled shape (design Act 4 sizing: one commission per round, one landing act per round) is serial by ruling, and the executed form matches it: two owner-ruled spec sharpenings landed as two acts; the routed biome cure landed as one act whose sync exposed three carriage defects, each cured in follow-on commits inside the same act window (02:30 to 02:51 UTC) rather than stacked as new rounds. One observation stands priced in Section 8's premortem, not as a conviction: a cure needing three follow-ons before its sync would pass is evidence the landing's pre-sync verification was thinner than its gate; the follow-ons were cured in the act and disclosed in the register's grouping, and no step promised parallel substeps and executed as one.
- Fan-out fidelity: held. The executed form (one seat, one transport branch for the biome cure, squash-merged and deleted in the landing act; direct main landings for the spec-text sharpenings; `git branch -a` and `git worktree list` read at this cycle show exactly one branch and one worktree) matches the ruling's one-lane form. No ruling promised lanes that did not run.
- Verify fidelity: the gate that stands over the promoted tree today was re-run by this pass and reads clean in its full change-aware form (E-1: 32/32, exit 0, plus the Node self-check run clean). The historical invocations at each landing (their exact commands and leg lists) stand in no record surface the programme keeps, so per-landing verify fidelity for the eight candidates is `UNVERIFIED_TOOL_BLOCKED` as a historical claim, with the surface named: the loop keeps no gate-invocation record. This is P-6's standing surface, unchanged since cycle 1.
- Venue sharding: `UNVERIFIED_TOOL_BLOCKED`. The checklist's named evidence surface (run records per venue, the union formation record) does not exist for this programme's landings; no per-venue records stand to read. Unchanged since cycle 1; P-6's surface.
- Wall-clock accounting: `UNVERIFIED_TOOL_BLOCKED` in the checklist's own terms. Commit timestamps stand (18:14 and 18:17 UTC for the two sharpenings; 02:30 to 02:51 UTC for the biome act and its follow-ons) and the workbench bundle shows the biome todo closed with its land-commit stamp, but no round-duration or critical-path figures stand in any record to attribute a delta against; the design's critical path is denominated in landing acts, not durations. Unchanged since cycle 1; P-6's surface.

The three blocked items do not soften under the verdict: they are recorded as probe limitations with their missing surfaces named, and P-6 prices the observability gap as the loop's own defect (its design, Act 8, claims observability outputs the records do not carry in full).

## 8. Final Disposition

Priced here, the intake receipts (step 2): breadth audit over this candidate never-run, and gap detector over this candidate never-run, on cycle 1's basis (no artifact of record stands; the cadence fires both at challenge cycle 3). Reconciliation pass: run, by this pass, as the third receipt (Section 4, E-2): 10 of 11 derived values agree, DV-11 disagrees under its named method, and DV-05's current value agrees while its recorded history does not verify; duplication stands at zero under the gate's restatement leg, read at the same landing. Two routed passes standing never-run cap the verdict at pass with notes, and the coverage they leave unpriced is named: no independent breadth reading of the starter's pillar coverage, and no independent gap-detection pass over the eight promotions' requirement surfaces, stands behind this verdict; the falsification probes above are this skill's own, not substitutes for those passes. GAP-07/09's revisit trigger (the first breadth pass under the new cadence) falls due with those same cycle-3 passes.

Proposed register rows (for `correction_loop` intake; this pass does not edit the register):

- Q-1 (major, frame): the sync checker's literal-span import extractor (`tools/sync_spec_files.py`, landed at `bb1c5a9`) does not recognize regex literals: a quote character inside a regex literal opens a phantom string span, and a real import statement after such a regex is invisible to the missing-import validation the sync relies on. The failure is silent and in the false-negative direction. Evidence: E-4 (fixture f1 returns the empty import list; the corpus comparison against a parser ground truth reads 0 mismatches over 22 files, so the class is latent today, not live). Owner: the sync machinery. Expected result: the span machine made regex-aware (or the extraction moved to a real parse), with the f1 shape carried as a regression fixture.
- Q-2 (major): DV-11's recompute method does not describe the counter it prices. The method ("Count the promotion commits since the register's opening landing") produces neither the value (5) nor the counter's cadence semantics under any literal application (8 commits in the cycle's range, 9 with the close landing); the value reconciles only under the grouped-landing-act reading the register's face narrates and the design record's grain supports, which no method surface states. The defect is load-bearing, not cosmetic: `docs/loop-flow.md`'s due-stage rule ("the register takes a row for the miss") fires or not depending on the counter's unit, so the loop cannot currently say whether two promotions closed over a due stage without a row. Evidence: E-2 (DV-11 detail), Section 5 (FRAME-05). Expected result: the counter's unit defined in one place (the design record or the register's face), DV-11's method restated to it, and, if the definition lands on commits, the miss row the loop flow prescribes taken for this cycle's sequence.
- Q-3 (minor): the derived-value register's pass-8 note asserts a gate-catalog history (a pre-cure face that "silently absorbed" two data entries, implying a pre-cure count of 56) that the one executed measurement of record (cycle 1's parse at `1fca456`, 54 total) cannot support and the registry's untracked state makes unrecomputable. The current value agrees; the history sentence does not verify. Evidence: E-2 (DV-05 history detail). Expected result: the note cut to what the evidence carries (the current count, the removal, and the rule), with the registry's untracked state named as the reason catalog history cannot be reconstructed, adjacent to P-6's observability class.

Required closing acts (the pass's own, per design Act 4, recorded here because this pass does not edit the register): reset the promotion counter to 0 at this pass's close, in the same edit that transitions the rows this artifact verifies (GAP-02 and P-2 to P-5 to closed-verified on Sections 4 and 5's evidence; P-1 stands implemented-unverified on its remainder; P-6 stands open) and takes Q-1 to Q-3 at intake's triage. The counter's reset edit is also where Q-2's unit definition belongs if intake settles it in the same act. Until that edit lands, the register's face overstates the counter's standing and understates its closures.

Premortem record (step 7). The panel assumed the eight promotions had failed after promotion and wrote the reasons independently of the probes; dispositions: (1) "the biome cure's tree-wide formatting churn silently changed a scanner's behavior" — answered: the gate re-runs clean over the promoted tree (E-1), every Node scanner self-check passes, and the import sets of all 22 gate files match a parser ground truth (E-4); formatting changed no verdict this pass can execute. (2) "the sync-checker cure traded phantom imports for missed real ones" — confirmed in class, latent in corpus: FRAME-08 broken, proposed row Q-1. (3) "the records drifted from the machinery again: counts narrated, histories invented" — confirmed in part: every current value recomputes (E-2) except DV-11, whose method does not price its value (Q-2), and one history sentence asserts what no record can carry (Q-3); GAP-02's cycle-1 form of this failure does not recur, its face recount holding exactly. (4) "removing the gate data from the catalog broke a carrier's scanner run" — answered: both data-driven scanners default safely on a missing data file, executed from their source (E-5), and both live carriers retain their data instances on disk. (5) "the biome landing was not ready: one cure, three follow-on landings before its sync passed" — recorded as the execution-shape observation in Section 7, priced under Q-2's unit question rather than as a separate row: the follow-ons were cured inside the act window and disclosed in the register's grouping, and whether they were one promotion or four is the counter question itself. (6) "a Node twin can still fail outside the gate that certifies it" — stands, as P-1's own remainder declares: the starter's Python gate executes no Node self-check leg, and `check.mjs --self-check` remains a manual mode; P-1 stays implemented-unverified on exactly this, and this cycle's clean self-check run is this pass's evidence, not the gate's.

Sensitivity item: the promotion counter's unit (Section 5, FRAME-05; Section 4, E-2 DV-11 detail), the assumption that received this cycle's deepest check. The hypotheses matrix:

| Evidence | H1: a promotion is a commit; the counter stands at 8 (9 with the close landing) and the trigger fired late | H2: a promotion is a grouped landing act; the counter stands at 5 and the firing was on cadence |
|---|---|---|
| DV-11's named method ("Count the promotion commits since the register's opening landing") | consistent in unit, inconsistent in range and value | inconsistent |
| Register face's enumeration ("the close landing, the two no-legacy-shims landings, the biome gate-cure landing, and its carriage-cure follow-ons") | inconsistent (enumerates acts) | consistent |
| Design Act 2 (item identity: one item per landing act) and Act 4 (round length one landing; one pass per four promotions) | inconsistent | consistent |
| Loop flow's due-stage rule (a promotion closing over a due stage takes a miss row) | consistent as a rule; convicts the sequence (no row stands) | consistent; no miss occurred |
| Cycle-1 precedent (counter 4 = 4 commits that were also 4 acts) | not applicable (both readings agree there) | not applicable |

Least-inconsistent hypothesis: H2, adopted for the value and for FRAME-05's outcome. H1's only supporting surface is DV-11's method text, which also fails H1 on range and value; the method is convicted as the defective surface under Q-2 rather than the counter re-priced under it. If intake rules H1 correct, FRAME-05 converts to BROKEN, the counter stands at 8, and a miss row for the two promotions that closed over the due stage is owed; this verdict's other outcomes do not depend on the reading. Observable indicators that would shift the verdict: a gate .mjs file landing with a quote-bearing regex literal before an import (converts Q-1 from latent to live and reopens the carriage question over every sync since `bb1c5a9`); intake's ruling on the counter's unit (settles FRAME-05 and Q-2 in one act); the cycle-3 breadth and gap receipts (release the cap, or convict what this cycle could not price).

- Verdict rationale (1 to 3 crisp sentences tied strictly to Sections 1 through 7): The candidate falsified well: the whole never-probed stratum was probed and held (P-2 to P-5 on executed evidence, P-1 as stated with its remainder standing), GAP-02's cycle-1 conviction is cured on a full recount, the gate and every Node self-check re-run clean over the promoted tree, and no diverging condition stands. The verdict is capped at pass with notes by the two never-run routed passes, and the cycle's breaks are real but bounded: one latent false-negative class in the sync checker (FRAME-08 / Q-1), one derived-value method that does not price its counter (DV-11 / Q-2), and one unverifiable history sentence (Q-3).
- Blocking items required before next promotion gate: the closing act named above (the verified rows transitioned, the counter reset, Q-1 to Q-3 taken at intake), because the loop's own stopping rule closes no round over rows its verifier has already priced. No new cure work blocks: P-1's remainder and P-6 stand as the register's known open surfaces, both minor-or-declared, neither aged past its bound.
- Next cycle falsification target recommendation: stratum rotation opens on the items this cycle leaves at probe_count 1 from earlier strata (GAP-02 first, oldest closure among the verified-but-untransitioned, then FRAME-01/02/06's cures as they stand in P-2 to P-4's closed rows), with FRAME-08's cure (Q-1) probed in the stratum-0 position the moment it lands implemented; the breadth and gap passes fall due at cycle 3 under the declared cadence, and their receipts, plus GAP-07/09's revisit trigger, should be collected before any verdict above pass with notes is asked of this loop.
