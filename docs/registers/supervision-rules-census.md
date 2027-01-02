# Rulings census: the supervision corpus

The standing record of the rulings census over `docs/supervision-rules.md`, under the discipline `skills/review/spec_governance_and_hygiene/SKILL.md` states and its `checklists.md` answers. The census act is this record's producer: each cycle re-enumerates the corpus from its text, classifies every ruling on the criteria below, and recomputes the counts from the rows recorded here. Enumeration and counts are computed by script; classification is the census act's judgment, applied unit by unit on the stated criteria.

## Enumeration basis

A section is a level-2 heading in the corpus. The Index is navigation and carries no rulings; the front matter before it is framing and carries no section rulings; both stand outside the enumeration, stated here so the exclusion is on the record. A section's apparatus declaration at its head is the front matter's vacuous-binding declaration applied to that section: it is framing for the section's units and is not itself a unit, stated here so that exclusion is also on the record. A ruling unit is one blank-line-separated block inside a section; a block holding two or more list items splits into one unit per item; a lead-in line of at most twelve words ending in a colon merges into the list it introduces and is not a unit. Units are numbered within their section in corpus order, and each row below answers to exactly one unit.

Every row also carries the ruling's applicability: `general`, or the apparatus named (the fleet, loop form, machinery, or evaluation apparatus a programme must have for the ruling to fire). The axis is classified from the ruling's own text and the corpus's front-matter declarations: a section standing under an apparatus declaration at its head carries that apparatus on every row unless the row's own text is general in content; a ruling inside a general section carries an apparatus only where its own binding names one.

## Classification criteria

- measure-carrying: the unit's own text names a count, a threshold, or a measure that a record or a checker computes.
- gate-carrying: the unit's own text names a gate, a verdict, or a clearance that blocks or clears work or a claim.
- prose-only: the unit names neither.
Precedence: a unit naming both a measure and a clearance takes the gate class. A defect row a measure computes is a measure output, not a gate; a scanner or lint whose findings a unit names as its enforcement is the unit's mechanism home, and the unit takes the gate class only where its own text states the block, refusal, or verdict.

## Age bound and standing recurrence

Declared age bound for this corpus: one census cycle. A ruling read prose-only at one census and still prose-only at the next stands past the bound and stands as a finding until it gains a mechanism or a retirement ruling retires it. Standing recurrence: owner, the spec seat; trigger, any landing that edits `docs/supervision-rules.md` recomputes this census in the same act, and every phase close recomputes it regardless; record home, this file, updated in place per cycle.

Cycle: twelfth census. The twelfth recompute, fired by the landing that added the close-out rule to the Landing and records section (a lane closes the work item its completed work carried in the completion act itself, and an item standing open past its work's verified completion is a close-out defect of the owning lane), re-enumerated the whole corpus against the eleventh census's basis: every prior section's unit count and mechanism classes reconcile to the eleventh census entire, and the delta is the one added unit, Landing and records #6, measure-carrying and general. The standing prose-only set from the earlier censuses stands unchanged and past the one-cycle age bound; its follow-on entry below carries it. The Performance measures section's three prose-only units stand at their ninth cycle; the balance section's five stand at their tenth; Code and documentation patterns #16 stands at its seventh.

## Counts

| Measure | Count |
| --- | --- |
| Sections | 21 |
| Rulings | 168 |
| Measure-carrying | 70 |
| Gate-carrying | 47 |
| Prose-only | 51 |
| Sum check: 70 + 47 + 51 = 168 | 168 |
| General (applicability axis) | 115 |
| Apparatus-bound | 53 |
| of which: venue fleet | 19 |
| of which: standing loops | 11 |
| of which: measured search | 7 |
| of which: auto-rule engine | 7 |
| of which: handler registry | 2 |
| of which: selection over a population | 1 |
| of which: experiment series | 1 |
| of which: job runner | 1 |
| of which: job scheduler | 1 |
| of which: compiled pattern evaluation | 1 |
| of which: sentence-scoped text evaluation | 1 |
| of which: machinery | 1 |

## The census

| Section | # | Ruling | Class | Basis pointer | Mechanism home | Apparatus |
| --- | --- | --- | --- | --- | --- | --- |
| The inline class | 1 | Inline classes bind mid-task, unprompted | prose-only | this section | none | general |
| The inline class | 2 | The hard-stop floor, carried in the inline class | gate-carrying | Hard-stop floor | the hard-stop floor | general |
| The inline class | 3 | Defect routing at diagnosis, carried in the inline class | prose-only | Defect routing | none (pointer only) | general |
| The inline class | 4 | Claimed-instruction verification, carried in the inline class | gate-carrying | Blocked states and claimed instructions | the verifying party's check against owner traffic | general |
| The inline class | 5 | Only a measure clears, carried in the inline class | gate-carrying | Staffing | the supervision measure | general |
| The inline class | 6 | Every other rule binds at its named point | prose-only | this section | none | general |
| Staffing | 1 | Staffable count sets the expected worker count | measure-carrying | the program's work set | the staffing measure over the work set and run-record store | general |
| Staffing | 2 | Only a measure clears a supervision row | gate-carrying | this section | the supervision measure | general |
| Staffing | 3 | A measure reads durable records only | measure-carrying | the expectation's declared durable source | the measure itself | general |
| Staffing | 4 | The staffable set is wider than the declared queue | measure-carrying | the program's queue and its follow-ons | the staffing measure | general |
| Staffing | 5 | Distinct families in flight are the count | measure-carrying | the caller registry's attribution | the staffing measure | general |
| Staffing | 6 | Every program states a numeric staffing floor | measure-carrying | the program's governing text | the staffing measure against the stated floor | general |
| Staffing | 7 | The fleet is capacity, priced for idleness | measure-carrying | the fleet capacity source | the staffing object over live sessions | venue fleet |
| Staffing | 8 | Idle with work complete is its own class | measure-carrying | the work record | the sweep's idle-with-unlanded-work row | general |
| Staffing | 9 | A completed stage unstaffed is a staffing defect | measure-carrying | the work record and the project's plans | the sweep's staffing row | general |
| Staffing | 10 | No lane is called idle from its record alone | measure-carrying | the run-record store and work-record stamps | the measure's ground-truth cross-check | general |
| Staffing | 11 | Expected staffing is declared as lane records | measure-carrying | the supervision registry | lane records, checked against the staffable count | general |
| Staffing | 12 | The measured record is the next estimate's analogy base | prose-only | landing records and fire statistics | none | general |
| Staffing | 13 | Estimates stand on the surface the work runs | measure-carrying | the plan file and todo surfaces | the estimate lint | general |
| Staffing | 14 | A plan's duration is its wall-clock | measure-carrying | the plan's declared fan-out | plan pricing | general |
| Staffing | 15 | Bundled scope is unbundled at pricing time | measure-carrying | each part's own register | plan and register pricing | general |
| Staffing | 16 | Selection over a population prices combinations | measure-carrying | the combination price's figures, each marked computed or judgment-class | the dispatch ledger's price fields (autonomous_improvement_loop) | selection over a population |
| Staffing | 17 | Work prices by category | measure-carrying | docs/estimate-evidence-register.md | the estimate evidence register | general |
| Staffing | 18 | The slow register carries no typical duration | prose-only | the step's own justification | none (the estimate lint, by pointer) | general |
| Staffing | 19 | The slow register's boundaries | prose-only | the class definitions in this unit | none | general |
| Staffing | 20 | Migration-class work fits a one-hour cap | measure-carrying | the edit surface's inventory | plan pricing against the cap | general |
| Staffing | 21 | Proof is priced by the failure mode's direction | prose-only | the system's failure-mode direction | none | general |
| Staffing | 22 | Prices in rulings and decisions obey the same discipline | prose-only | this section, by reference | none | general |
| Staffing | 23 | A price is re-derived when its basis changes | prose-only | the price's current basis | none | general |
| Staffing | 24 | Numeric anchors carry their basis in the register | measure-carrying | docs/estimate-evidence-register.md | the estimate evidence register | general |
| Staffing | 25 | An item past its estimate is overdue and actuated on | measure-carrying | the item's estimate on its surface | the owning thread's actuation, read by the measure | general |
| Staffing | 26 | An unreachable steer is a defect after one failed cycle | measure-carrying | the dispatch consumer's delivery record | the supervision report's undeliverable row | general |
| Staffing | 27 | Escalation is timed, to the parent | measure-carrying | the bindings layer (escalation interval) | the sweep's escalation | general |
| Staffing | 28 | A stall is a seat-form defect, not a staffing event | prose-only | record advance (Staffing unit 10; Cadence in The goal contract) | none (the ladder in Gap closure, by pointer) | general |
| Staffing | 29 | Every row serves its measured sentence | measure-carrying | the row's records | the supervision report | general |
| Staffing | 30 | Owner-waiting outranks queue position | measure-carrying | the work-record goal store | the owner-waiting declaration and its measure | general |
| Staffing | 31 | The mechanism is generic and registry-driven | measure-carrying | the supervision registry | the one evaluator over armed registry rows | general |
| Blocked states and claimed instructions | 1 | Claimed instructions are verified, never believed | gate-carrying | The record never verifies itself | the verifying party against owner traffic | general |
| Blocked states and claimed instructions | 2 | Blocked is a supervised state, not an exit | gate-carrying | this section | the blocked record's cited basis and verification stamp | general |
| Waits on external conditions | 1 | A wait is a posture only when registered and armed | measure-carrying | the condition's durable record | the wait register, read at the cadence | general |
| Waits on external conditions | 2 | Clearance fans out to the register | gate-carrying | the wait register | the clearance notice, clearing on delivery | general |
| The goal contract | 1 | Every program runs under one goal contract | prose-only | this section | none | general |
| The goal contract | 2 | Objective: the outcome, in one or two sentences | prose-only | the contract template | none (template field) | general |
| The goal contract | 3 | Complete when: a verifiable condition | prose-only | the contract template | none (template field) | general |
| The goal contract | 4 | Blocked only when: the closed blocker set | gate-carrying | The record never verifies itself | claim verification against the cited basis | general |
| The goal contract | 5 | Work record: where progress is measured | prose-only | the contract template | none (template field) | general |
| The goal contract | 6 | Cadence: the supervision interval | measure-carrying | the bindings layer (cadence value) | the cadence read over the work record | general |
| The goal contract | 7 | Continuation: a step landing staffs the next | gate-carrying | the contract template | continuation pings against the work-record contract | general |
| The goal contract | 8 | Fields-only variance across instantiations | prose-only | the contract template | none | general |
| The goal contract | 9 | Start gate: no field empty | gate-carrying | the contract template | the start gate at creation and arming | general |
| The goal contract | 10 | Goal and plan files are pointer-only | measure-carrying | the records of record the file names | the mechanical sweep over owed items | general |
| Defect routing | 1 | Route shared-system defects at diagnosis | measure-carrying | the bindings layer (systems and owning threads) | the measure's cross-check over posts and notifications | general |
| Gap closure | 1 | A gap is a measured condition, never a self-report | measure-carrying | Staffing (the clearing rule) | the supervising sweep's measure | general |
| Gap closure | 2 | The measure classes: idle, serial, stall/seam | measure-carrying | the record sources named in unit 1 | the sweep's class measures | general |
| Gap closure | 3 | Orphan, in two shapes | measure-carrying | the run-record store | the sweep's orphan class | general |
| Gap closure | 4 | Unreported: work not surfaced to its waiter | measure-carrying | Staffing (owner-waiting) | the sweep's unreported class | general |
| Gap closure | 5 | Terminal: a terminal record unconsumed | measure-carrying | the run-record store | the sweep's terminal class | general |
| Gap closure | 6 | Unlanded: claims measured by ancestry | measure-carrying | the program's own record and main | the sweep's ancestry check | general |
| Gap closure | 7 | The actuator ladder, in order | measure-carrying | the program's own plan and records | the sweep's actuation and utilization accounting | general |
| Gap closure | 8 | An idle venue is a defect, not a state | measure-carrying | Staffing | the sweep's placement actuation | venue fleet |
| Gap closure | 9 | The sweep's limits are the hard-stop floor | gate-carrying | Hard-stop floor | the hard-stop floor | general |
| Review and generation balance | 1 | Layers are declared, by the primary-output test | prose-only | this section | none | standing loops |
| Review and generation balance | 2 | The budget: wake cap, role share, span bounds, over-cap item actuated | measure-carrying | the scheduling spec | the layer-balance lint | standing loops |
| Review and generation balance | 3 | Cadence decoupling; safety-class per-event mechanisms carved out | prose-only | this section | none | standing loops |
| Review and generation balance | 4 | One reviewer seat; episodic panels are acts of the role | prose-only | this section | none | standing loops |
| Review and generation balance | 5 | Dispatch precedence: governance capped, never reserved | prose-only | this section | none | standing loops |
| Review and generation balance | 6 | Sunset: an empty class retires its layer at the declared or default count | measure-carrying | the class's standing count on the layer's face | none | standing loops |
| Review and generation balance | 7 | Builder count is a per-run dispatch decision with a stated derivation | measure-carrying | the run's face | none | standing loops |
| Review and generation balance | 8 | The review charter is edge cases; the empty register is a seam | prose-only | this section | none (the idle and staffing measures, by pointer) | standing loops |
| Review and generation balance | 9 | The trigger and the exhaustion guard are one rule; the seam record carries trigger and refill events | measure-carrying | the loop's seam record | the seam record | standing loops |
| Review and generation balance | 10 | The cadence gap is a diagnostic with a closed, owned cause list | measure-carrying | run records (start, end, cadence) | the layer-balance lint | standing loops |
| Review and generation balance | 11 | Detection: the lint warns, names the excess, never fails a gate | measure-carrying | the scheduling spec | the layer-balance lint | standing loops |
| Performance measures | 1 | The reward is verified coverage times within-cell quality; counts are never a reward | measure-carrying | the declared space and its cells | the measure's own computation | measured search |
| Performance measures | 2 | The bar is the within-cell floor, never the reward or the stop | prose-only | this section | none | measured search |
| Performance measures | 3 | Gain stands beside its remainder; the estimate's counts freeze at discovery | measure-carrying | discovery counts | the measure's own computation | measured search |
| Performance measures | 4 | Stopping is three computed tests, all three, their constants carrying basis | gate-carrying | the measure's face | the stopping tests | measured search |
| Performance measures | 5 | Verification is blind where reward rides; every reward stands paired with a counter-measure | prose-only | this section | none | measured search |
| Performance measures | 6 | The form follows the space; effort is cost, a level is a label, self-grading never primary | prose-only | this section | none | measured search |
| Performance measures | 7 | Starvation is measured on the seam record and cured upstream; an unpopulated surface reads blocked-unverified | measure-carrying | the seam record | the seam record | measured search |
| Plan shape and fan-out | 1 | Every plan carries its parallelization as a ruling | prose-only | this section | none (adoption validation, unit 7, by pointer) | general |
| Plan shape and fan-out | 2 | The fan-out's form: N editors over M worktrees | measure-carrying | the plan's declared counts | the plan record | general |
| Plan shape and fan-out | 3 | One executor per plan | gate-carrying | the plan's header | the claim, read by any lane before building | general |
| Plan shape and fan-out | 4 | Formations are bounded by construction | prose-only | the formation group's base | none | general |
| Plan shape and fan-out | 5 | Branch and worktree populations stay accountable | gate-carrying | the population itself | the trimmer's cap and self-verifying discharge | general |
| Plan shape and fan-out | 6 | The population passage states two forms | prose-only | this section | none | general |
| Plan shape and fan-out | 7 | Prerequisites are data, not prose | gate-carrying | the plan's declared blocks | adoption validation and frontier arming | general |
| Plan shape and fan-out | 8 | Serial-plan detection at adoption | measure-carrying | the live statuses sharing the plan reference | the adoption measure | general |
| Plan shape and fan-out | 9 | Experiment series are appraised, not narrated | measure-carrying | the retrospective_analysis skill | the retrospective appraisal over the series record | experiment series |
| Landing and records | 1 | Landing moves the record | prose-only | the landing itself | none | general |
| Landing and records | 2 | Landing order is agent-clearable | prose-only | the measured overlap | none | general |
| Landing and records | 3 | A landing is complete only on the target ref | gate-carrying | the target ref | the expected-value ref move and ancestry read-back | general |
| Landing and records | 4 | Cleanup is part of the landing | gate-carrying | ancestry, or patch-equivalence after a rewrite | the provenance check before deletion | general |
| Landing and records | 5 | A migration is not landed while superseded code stands | gate-carrying | the post-landing tree | the read for the superseded form at the landing | general |
| Landing and records | 6 | Close-out is part of completion | measure-carrying | the work record's items against their work's completion | the sweep's idle measure | general |
| Gates | 1 | A gate scopes to the change | gate-carrying | the delta's affected modules | the gate tool's change-aware selection | general |
| Gates | 2 | Gate work shards across the available capacity | prose-only | the available parallel capacity | none | general |
| Gates | 3 | Union once, gate once | gate-carrying | each delta's measured pre-state | union formation and the one gate on it | general |
| Gates | 4 | Promotions hold to declared standing verifications | gate-carrying | the programme's contract | the promotion record | general |
| Gates | 5 | A full run is a proof instrument, not a landing gate | gate-carrying | the owner's explicit consent | the consent, recorded on the proof | general |
| Gates | 6 | Landings gate on compilation | gate-carrying | the tree's build | the build verdict at landing | general |
| Gates | 7 | Markdown carries no gate beyond its scanners | gate-carrying | the scanners that read the file | the markdown scanners | general |
| Gates | 8 | A gate job runs its scoped check once | gate-carrying | the fire's record | the fire's verdict (single run or re-proof) | general |
| Gates | 9 | Fires dispatch only over authorized routes | gate-carrying | the runner's authorized routes | manifest validation and the fire's outcome class | job runner |
| Gates | 10 | The disciplines bind in planless forms | prose-only | the planless form's own instruments | none | general |
| Gates | 11 | Findings cured at detection, never registered as debt | gate-carrying | the gate's scanner and guard data contracts | the gate catalog's register contract (tools/gate/scanners.md) | general |
| Gates | 12 | The tracked surface a repo publishes is the whole surface | gate-carrying | this section | the token leg at landing; the combination census over tracked files | general |
| Venue use | 1 | Sessions are shared computers, not queues | measure-carrying | measured headroom (cores, memory) | the draw's sizing at placement | venue fleet |
| Venue use | 2 | Reduced-tier work states its justification | prose-only | the point of choice | none | venue fleet |
| Venue use | 3 | A venue's finite capacities are declared in its definition | prose-only | the venue definition | none (preflight, unit 8, by pointer) | venue fleet |
| Venue use | 4 | Sizing counts every pool the job brings | measure-carrying | the job's stamped environment and factories | the startup claim, censused on the holding process | venue fleet |
| Venue use | 5 | Admission is arithmetic, not discovery | gate-carrying | the venue's declared budget | venue admission at dispatch | venue fleet |
| Venue use | 6 | Dispatch routes by the measured curve | measure-carrying | the venue's measured contention curve | the concurrency cap (bindings-held curves) | venue fleet |
| Venue use | 7 | Venue state is classified on a generic contract | measure-carrying | sampled CPU-time progression and pids | the runner's classification | venue fleet |
| Venue use | 8 | A job is schedulable only in its declared form | gate-carrying | the job-form contract | venue preflight | venue fleet |
| Venue use | 9 | A properly formed job runs within the ceiling | measure-carrying | the job's declared wall-time | the progress contract, read by the runner | venue fleet |
| Venue use | 10 | A venue refuses a re-fire matching a convicted failure | gate-carrying | the run fingerprint | the venue's conviction record | venue fleet |
| Venue use | 11 | A refusal is a circuit breaker, not a ban | gate-carrying | evidence of material change | the breaker's state on the refusing record | venue fleet |
| Venue use | 12 | An unknown run state is a state with a deadline | measure-carrying | the record's stamped clock | the unknown-state windows on the run record | venue fleet |
| Venue use | 13 | Evidence not advanced past the interval is written off | measure-carrying | the run's evidence channel | the write-off predicate | venue fleet |
| Venue use | 14 | A timeout reaps | gate-carrying | the run's last progress counter | the reaper's verdict | venue fleet |
| Venue use | 15 | Placement is never by habit or by pin | measure-carrying | the placer's two-session sample | placement at dispatch | venue fleet |
| Venue use | 16 | Proof is proportional to the change | measure-carrying | Gates | the proof record (sample, confidence, tolerance) | general |
| Venue use | 17 | A transfer moves in parts under the channel ceiling | measure-carrying | the channel's measured single-file ceiling | the transfer manifest and per-part checksums | venue fleet |
| Venue use | 18 | Operational decisions carry the two-word vocabulary | gate-carrying | Hard-stop floor; the supervision registry | the registry's pre-authorized classes and defaults | venue fleet |
| Status vocabulary | 1 | A status report is grouped, never a bare code | prose-only | this section | none | general |
| Status vocabulary | 2 | Working and Continue carry the full set | prose-only | this section | none | general |
| Status vocabulary | 3 | Blocked-owner and Blocked-hard carry the blocker | prose-only | this section | none | general |
| Status vocabulary | 4 | Review carries done with its gate evidence | prose-only | this section | none | general |
| Status vocabulary | 5 | Done carries done, docs state, and the tail | prose-only | this section | none | general |
| Status vocabulary | 6 | Closed carries done as one summary line | prose-only | this section | none | general |
| Status vocabulary | 7 | Parked carries why parked and what resumes it | prose-only | this section | none | general |
| Status vocabulary | 8 | The thread states are eight | prose-only | this section | none | general |
| Status vocabulary | 9 | The item kinds are three | prose-only | this section | none | general |
| Status vocabulary | 10 | A signal matches exactly or not at all | measure-carrying | the record's signal | the exact-match parse | general |
| Status vocabulary | 11 | A lane's stop is a claim, read from its stated cause | gate-carrying | the stop-class register | the sweep's standing disposition on an exact match | general |
| The record never verifies itself | 1 | An owner-block claim is verified against owner traffic only | gate-carrying | owner traffic and the hard-stop register | the verifying party's verdict | general |
| Handler freshness | 1 | A handler registry's rows carry a served currency verdict | measure-carrying | the reconciler's named sources | the reconciler's composed verdict | handler registry |
| Handler freshness | 2 | Residue leaves by a recorded disposition | measure-carrying | the fixed cause vocabulary | the reconciler's report | handler registry |
| State is measured from records | 1 | No thread posts a status | measure-carrying | the program's records | state computed from records | general |
| State is measured from records | 2 | The record sources, one per question | measure-carrying | the registry, the work record, the goal store | the record reads named per question | general |
| State is measured from records | 3 | The surfaces that read records alone | prose-only | this section | none | general |
| State is measured from records | 4 | A programme declares an instrument to generic machinery | measure-carrying | the machinery's state home | declarations read at run time; measures emitted per slug | machinery |
| Surface structure | 1 | Separation is structural, never characters | prose-only | this section | none | general |
| Hard-stop floor | 1 | The floor is not declarable | gate-carrying | this section | the floor; refusal at rule posting | general |
| Hard-stop floor | 2 | A permission card is a registered hard-stop wait class | prose-only | the wait-class register | none (the missing self-poster stands named as residue) | general |
| Auto-rules | 1 | Shadow-first discipline for automatic rules | gate-carrying | the promotion act | shadow evaluation, reported and never fired | auto-rule engine |
| Auto-rules | 2 | A defect item clears at its subject's terminal state | measure-carrying | the item's record | engine evaluation | auto-rule engine |
| Auto-rules | 3 | A stale record draws a record-gap row | measure-carrying | the record | engine evaluation | auto-rule engine |
| Auto-rules | 4 | A performance clearance is served as information | prose-only | the clearance itself | none | auto-rule engine |
| Auto-rules | 5 | Work done while its trees stand unlanded is reported | measure-carrying | worktree presence | engine evaluation | auto-rule engine |
| Auto-rules | 6 | Interface-surface work dispatches a critic commission | measure-carrying | the handler registration's surface flag | engine evaluation | auto-rule engine |
| Auto-rules | 7 | A completion proposes a consolidation pass | measure-carrying | the work record's derivation | engine evaluation at the trigger | auto-rule engine |
| Code and documentation patterns | 1 | No backward-compatibility shims, no barrel re-exports | prose-only | this section | none in this unit | general |
| Code and documentation patterns | 2 | Resource budgets are derived, never hardcoded | gate-carrying | measured availability on the running machine | the derivation function and its scanner block | general |
| Code and documentation patterns | 3 | Settings are a modular registry under one seam | gate-carrying | the seam module (repo binding) | the scanner ban on access outside the seam | general |
| Code and documentation patterns | 4 | One owner per recognizer or helper | gate-carrying | the family-to-home map | the gate's shape check; the duplication census | general |
| Code and documentation patterns | 5 | Every package README carries its three sections | prose-only | the repository's paths | none | general |
| Code and documentation patterns | 6 | Comments and docstrings default to none | gate-carrying | the bindings layer (cap values) | the prose-length scanner | general |
| Code and documentation patterns | 7 | Fixture discipline: offline, deterministic, fast | measure-carrying | the test's own stated premises | the determinism proof: repeated parallel runs | general |
| Code and documentation patterns | 8 | Removed behavior takes its tests with it; absence is proven once at the removal's gate | gate-carrying | this section | the removal's gate, on the removal's own evidence | general |
| Code and documentation patterns | 9 | Captured material generalizes at capture | prose-only | the deployment's untracked overlay | none | general |
| Code and documentation patterns | 10 | One canonical synthetic fixture persona | prose-only | the persona | none | general |
| Code and documentation patterns | 11 | Tracked surfaces are register-required | gate-carrying | the tracked register | the register scanner, in both directions | general |
| Code and documentation patterns | 12 | Scheduler job registration is declarative and commit-free | gate-carrying | the tracked jobs enumeration | the register gate | job scheduler |
| Code and documentation patterns | 13 | Test-tree mirroring | prose-only | the source tree | none | general |
| Code and documentation patterns | 14 | A status or lifecycle field on an executable record is enforced against its closed vocabulary | gate-carrying | the record form's declared vocabulary | the compile-time validation; the executing path's status guard | general |
| Code and documentation patterns | 15 | A compiled pattern carries at least one positive leg | gate-carrying | the compiled pattern set | the compiler's rejection at build | compiled pattern evaluation |
| Code and documentation patterns | 16 | Sentence segmentation for sentence-scoped evaluation is abbreviation-aware | prose-only | the abbreviation set carried beside the segmenter | none in this unit | sentence-scoped text evaluation |

## Prose-only findings, standing as follow-ons

One follow-on entry carries the first census's prose-only set. Owner: the spec seat. Record home: this census record. Trigger: any landing editing `docs/supervision-rules.md`, and every phase close. Discharge, per item: the ruling gains a mechanism (its row takes a mechanism class at the next recompute) or a retirement ruling retires it; an item closed by rewording alone stands reopened at the next census. The items:

- The inline class #1: Inline classes bind mid-task, unprompted
- The inline class #3: Defect routing at diagnosis, carried in the inline class
- The inline class #6: Every other rule binds at its named point
- Staffing #12: The measured record is the next estimate's analogy base
- Staffing #18: The slow register carries no typical duration
- Staffing #19: The slow register's boundaries
- Staffing #21: Proof is priced by the failure mode's direction
- Staffing #22: Prices in rulings and decisions obey the same discipline
- Staffing #23: A price is re-derived when its basis changes
- Staffing #28: A stall is a seat-form defect, not a staffing event
- The goal contract #1: Every program runs under one goal contract
- The goal contract #2: Objective: the outcome, in one or two sentences
- The goal contract #3: Complete when: a verifiable condition
- The goal contract #5: Work record: where progress is measured
- The goal contract #8: Fields-only variance across instantiations
- Plan shape and fan-out #1: Every plan carries its parallelization as a ruling
- Plan shape and fan-out #4: Formations are bounded by construction
- Plan shape and fan-out #6: The population passage states two forms
- Landing and records #1: Landing moves the record
- Landing and records #2: Landing order is agent-clearable
- Gates #2: Gate work shards across the available capacity
- Gates #10: The disciplines bind in planless forms
- Venue use #2: Reduced-tier work states its justification
- Venue use #3: A venue's finite capacities are declared in its definition
- Status vocabulary #1: A status report is grouped, never a bare code
- Status vocabulary #2: Working and Continue carry the full set
- Status vocabulary #3: Blocked-owner and Blocked-hard carry the blocker
- Status vocabulary #4: Review carries done with its gate evidence
- Status vocabulary #5: Done carries done, docs state, and the tail
- Status vocabulary #6: Closed carries done as one summary line
- Status vocabulary #7: Parked carries why parked and what resumes it
- Status vocabulary #8: The thread states are eight
- Status vocabulary #9: The item kinds are three
- State is measured from records #3: The surfaces that read records alone
- Surface structure #1: Separation is structural, never characters
- Hard-stop floor #2: A permission card is a registered hard-stop wait class
- Auto-rules #4: A performance clearance is served as information
- Code and documentation patterns #1: No backward-compatibility shims, no barrel re-exports
- Code and documentation patterns #5: Every package README carries its three sections
- Code and documentation patterns #9: Captured material generalizes at capture
- Code and documentation patterns #10: One canonical synthetic fixture persona
- Code and documentation patterns #13: Test-tree mirroring
