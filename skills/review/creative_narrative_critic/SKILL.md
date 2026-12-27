# Creative Narrative Critic

## When to use this skill

- Use as the independent, clean-context creative quality gate over narrative specs, dialogue drafts, character rosters, lore archives, environmental vignettes, branching arcs, and terminal endings.
- Deliverable is a dual-verdict review report issuing a separate schema_verdict (PASS or FAIL) and creative_verdict (PASS, REVISE, or REJECT) alongside Gate NC-01 through NC-09 dispositions and non-downgradable failure codes.
- Route adjacent duties to owning sibling skills: structural redesign of beat chains, clue graphs, and ending topology belongs to narrative_architecture; stateful traversal deadlocks and softlock traces belong to deterministic_scenario_walkthrough; resource equations and economy loops belong to systemic_balance_and_limits; citation provenance and source checks belong to source_verification; cross-lane numeric/quota reconciliation and draft-residue hygiene belong to spec_governance_and_hygiene.
- Do not run inside the producing session, and do not fix prose inside the audit pass.

## Governing rules

- Temporal contract: once-and-done.
- Separate mechanical schema checks from creative quality verdicts. A document that passes JSON schema validation, hash checks, or table formatting can still fail creative quality with hollow prose, collapsed character voices, or rule-echo filler. Record schema_verdict and creative_verdict independently.
- Enforce non-downgradable automatic REJECT codes (CV-REJ-01 through CV-REJ-06). Never downgrade a triggered REJECT code to advisory polish, minor note, or optional backlog.
- Enforce explicit REVISE codes (CV-REV-01 through CV-REV-07) whenever prose, dialogue, pacing, stakes, or environmental storytelling fall below the craft bar even when structural IDs are valid.
- Require independence and raw-artifact inspection. The critic operates in a clean session with distinct producer and verifier identities, reading primary source files directly rather than producer summaries.
- Reject rule-echo and schema-for-story substitution. Restating audit criteria verbatim across sibling entities, or submitting accounting formulas, fine tables, BOMs, or checksum stamps as narrative depth, fails immediately.
- Test specificity by noun-stripping. Remove proper nouns and numeric literals from sibling entries; if the remaining prose skeleton is substantially identical, flag boilerplate.
- Test voice by speaker-tag stripping. Remove character labels from sample exchanges; if an independent reader cannot distinguish speakers by cadence, vocabulary, and private motive, flag voice collapse.
- Treat creative completeness as earned aftermath. Major choices, endings, and multi-loop consequences require authored dramatic prose showing cost and aftermath, never bare metadata stamps or diagnostic footers.
- Audit by the gates in checklist.md (NC-01 through NC-09). Each gate states its check in audit form and points to narrative_architecture for the design rule it verifies; the gate text lives in the checklist and is restated neither here nor in the design skill.
- Judge each artifact under its declared layer and prose_mode. Spec-layer artifacts fail on bulk filler prose; bible-layer artifacts are never penalized for length; runtime_cut artifacts are judged on what the cut preserved. The design rule for the two-layer split lives in narrative_architecture.
- Distinguish good density from bad padding in every audit. Good density is concrete motive, distinct voice, sensory routine-plus-break detail, specific choices, emotional friction, and planted foreshadowing. Bad padding is boilerplate, repeated rule-echoes, vague filler adjectives, contradictory lore, and draft scratchpad prose. Flag bad padding; protect good density.
- Keep this skill free of project specifics. Project-specific counts, era ranges, parity lists, and thresholds live in the owning programme's instance extension data. The checklist's numeric bars are corpus defaults; an instance may restate them, and every finding cites the default or the restatement it applied.

## Procedure

1. Verify independence and intake. Input: raw narrative/worldbuilding artifacts, producer identity, verifier identity, and declared canon owner table. Act: confirm distinct identities and direct artifact access; list every site, character, faction, lore record, arc, and ending in scope. Classify each inspected artifact into the Spec/GDD layer or the Narrative bible and sample-scene layer, recording declared `prose_mode` (`"bible_and_sample_scenes"` for authored story/character/lore artifacts, `"spec_structured"` for rules/flags/state transitions/requirements, or `"runtime_cut"` for build-time extraction). Output: intake header confirming INDEPENDENT position, artifact layer classification, and active `prose_mode`, or halting as NON_INDEPENDENT.
2. Execute automatic REJECT sweep (CV-REJ-01 through CV-REJ-06). Input: intake inventory, cross-lane canon references, ending predicates, and in-doc status headers. Act: check for self-closure, rule-echo substitution, schema-for-story masking, cross-lane canon breaks, overlapping or unspecified ending predicates, and silent passes over unverified or tool-blocked headers. Output: binary REJECT trigger table with exact file and line pointers.
3. Audit Gates NC-01 through NC-09. Input: raw prose, dialogue samples, setup-to-payoff links, environmental descriptions, lore texts, branch merges, and epilogues. Act: evaluate every applicable gate in checklist.md, running the noun-strip test (NC-01), canon-parity check (NC-02), speaker-tag strip test plus contextual bark rule-database check (NC-03), stake/cost audit (NC-04), promise-progress-payoff and bidirectional setup-to-payoff scan (NC-05), routine-plus-break physical cue test (NC-06), narrator-bias and corroboration audit (NC-07), ending exclusivity and epilogue read (NC-08), and `runtime_cut` post-trim invariant check (NC-09). Output: gate-by-gate matrix marked PASS, REVISE, REJECT, or UNEXERCISED with named blocker.
4. Score automatic REVISE codes (CV-REV-01 through CV-REV-07). Input: defect findings from Step 3. Act: assign the exact code, quoted textual evidence, and concrete rewrite contract for every creative failure without rewriting the artifact inline. Output: itemized revision queue.
5. Issue dual verdict. Input: Steps 1 through 4. Act: compute schema_verdict (PASS or FAIL) separately from creative_verdict (PASS, REVISE, or REJECT). Any CV-REJ code forces creative_verdict = REJECT regardless of schema_verdict. Output: signed creative review report ready for intake.

## Verification

- Independence: producer and verifier identities are recorded and distinct, with primary artifacts read directly rather than via producer summary.
- Dual-verdict separation: report emits separate schema_verdict and creative_verdict fields; schema PASS never suppresses a creative REVISE or REJECT.
- Evidence grounding: every finding quotes exact lines or entity identifiers from inspected source text and names the owning Gate (NC-01 to NC-09) or failure code (CV-REJ / CV-REV).
- Anti-downgrade integrity: zero triggered CV-REJ codes are softened into advisory notes or passed over in prose.
- Two-layer prose-mode discipline: Spec/GDD artifacts stay concise, scannable, testable, and free of bulk filler prose; narrative bible and sample-scene artifacts under `"bible_and_sample_scenes"` are not penalized for length and instead separate good density from bad padding; `"runtime_cut"` audits verify zero lost clue channels, flag setters, voice markers, or setup/payoff links.
- Corpus-default discipline: every numeric bar applied traces to the default stated in checklist.md or to the programme's instance restatement of it; zero project-specific IDs or slice names appear inside this general skill.

## Anti-patterns

- Allowing a clean JSON schema or passing formula check to certify hollow creative prose.
- Accepting restated checklist rules verbatim across multiple entities as completed authored content.
- Certifying dialogue without stripping speaker tags to test voice separation.
- Accepting checksum stamps, metadata footers, or flag dumps as authored emotional epilogues.
- Grading prose in the same session that generated it or relying on the producer's self-summary.
- Passing an artifact whose own section headers still read draft, pending, unverified, or tool-blocked.
- Penalizing novel-like voice, subtext, routine-plus-break, or emotional-weight prose in the narrative bible and sample-scene layer (`prose_mode: "bible_and_sample_scenes"`) before the build-time extraction pass.
- Allowing bulk pre-authored filler prose inside structural or system Spec/GDD tickets (`rules`, `flags`, `state transitions`, `requirements`).
- Writing overly specific reactive barks without declared trigger predicates or fallback ranking, omitting mid-arc progress beats, or dropping clue channels and flag setters during `"runtime_cut"` trimming.
- Embedding project-specific ticket IDs or slice names inside reusable review rules.
