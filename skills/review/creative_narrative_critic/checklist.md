# Creative Narrative Critic Checklist

Reusable, domain-agnostic checklist implementing Gates NC-01 through NC-09 and automatic verifier codes CV-REJ-01 through CV-REJ-06 and CV-REV-01 through CV-REV-07. Every gate item closes strictly as PASS, REVISE, REJECT, or UNEXERCISED (with named blocker). Numeric bars below are corpus defaults an instance may restate, except where a basis line names the source the count comes from. Each gate states its check in audit form; the design rule it verifies lives in narrative_architecture and is pointed to, not restated.

## Dual Verdict Header (Required)

- schema_verdict: PASS or FAIL (structural validity, cross-references, status headers, and runnable checks only).
- creative_verdict: PASS, REVISE, or REJECT (qualitative prose, voice, stakes, canon, and craft gates below).
- prose_mode: `"spec_structured"` (Spec/GDD layer: rules, flags, state transitions, requirements; concise, scannable, testable), `"bible_and_sample_scenes"` (narrative bible and sample-scene layer: character sheets, lore entries, key scenes, dialogue barks, epilogues; richer novel-like prose allowed), or `"runtime_cut"` (later build-time extraction and pacing pass).
- Rule: schema_verdict = PASS never implies or overrides creative_verdict. Under `"bible_and_sample_scenes"`, reviewers do NOT penalize word count or apply terse live-game UI brevity cuts; cutting for runtime pacing happens later during game building. Structural/system tickets must never carry bulk pre-authored filler prose.

## Quality Gates (NC-01 through NC-09)

### NC-01: Anti-Boilerplate, Specificity, and Rule-Echo Ban
Design rule: narrative_architecture, rule-echo boilerplate and schema-for-story ban.
- Concrete per-entity detail: every entity, site, artifact, and scene record supplies unique world-specific detail instead of restated checklist criteria or template placeholders.
- No schema-for-story substitution: formulas, fine tables, BOMs, ID renames, and checksum logs never satisfy narrative, lore, or character craft criteria.
- Anti-slop discipline: prose avoids compulsive three-part slogans, contrastive framing ("not just X, it is Y"), abstract moralizing pivots, and redundant filler.
- Two-layer density rule: in `"spec_structured"` artifacts (`rules`, `flags`, `state transitions`, `requirements`), require concise, scannable, testable structure and reject bulk filler prose. In `"bible_and_sample_scenes"` artifacts (`character sheets`, `lore entries`, `key scenes`, `dialogue barks`, `epilogues`), protect good density (concrete motives, distinct voice, sensory routine-plus-break detail, specific choices, emotional friction, and foreshadowing) regardless of length.
- Bad padding ban (both layers): reject or revise boilerplate, repeated rule-echoes, vague filler adjectives, contradictory lore, and draft scratchpad prose.
- Verification act: strip proper nouns and numeric literals from two sibling entries; if remaining prose is substantially identical, fail NC-01. Never flag rich voice, subtext, or atmospheric detail in `"bible_and_sample_scenes"` merely for word count.

### NC-02: Distinct Entity Identity and Cross-Lane Canon Parity
This gate is the single home of narrative canon parity in this family; no other skill in the family states it.
- Single authoritative owner: every named character, author, settlement, ruin, camp, faction, archive, currency, and doctrine has one canonical record and unique non-colliding ID across all referencing modules.
- No accidental name splicing: background historical authors do not blend or clone active cast names unless an explicit lineage relationship is declared.
- Contiguous chronology: one gap-free era boundary table governs every dated event, site, and record with zero overlapping or unmapped voids.
- Verification act: cross-reference IDs, names, archetypes, currencies, archives, and era dates across all lanes in scope.

### NC-03: Character Voice, Subtext, and Internal Contradictions
Design rule: narrative_architecture, voice differentiation by cadence, vocabulary boundary, and private motive.
- Distinct voice signature: every recurring speaker carries distinct cadence, vocabulary boundaries, and a private motive that diverges from public posture.
- Subtext over announcement: tension rides on omission, deflection, and action rather than characters naming their own feelings verbatim.
- Stance contrast and trapdoor: key exchanges offer meaningful stance options (such as cooperate, confront, deflect) plus a tone-preserving exit or escalation path.
- Reactive noticing: barks and greetings acknowledge specific recent player actions, gear, or relationship changes instead of generic repeats.
- Contextual bark rule database: sample barks are drawn from a fact database of world state, and the most specific rule whose conditions match selects the line, generic rules standing as fallbacks; where the design declares explicit priority tiers, critical story lines outrank ambient remarks under the tier order. Bark sets avoid lines so specific they risk contradicting unmodeled player actions, and deliberate silence or omission stands as a valid dramatic beat.
- Basis note: the fact-database and most-specific-rule model is the Valve rule-database form for contextual dialogue (Ruskin-era); explicit priority tiers are the later Hades-era form (Supergiant). The two are distinct models and are not attributed to one source.
- Build-time cut boundary: in `"bible_and_sample_scenes"`, allow fuller internal reflection, hesitation, deflection, and subtext beats so voice behavior is locked in prose; trimming lines for UI box limits or live bark length belongs to the later build-time extraction pass.
- Verification act: strip speaker tags from sample exchanges (corpus default: three-line exchanges across three characters; an instance may restate the sample size); confirm independent attributability.

### NC-04: Emotional and Moral Stakes
Design rule: narrative_architecture, irreversible cost and authored aftermath.
- Lived emotional pressure: core arcs enact at least one pressure from the declared list through behavior rather than summary labels (corpus default list: grief, guilt, betrayal, loyalty conflict, shame, regret, irreversible loss; an instance may restate the list and the floor of one).
- Persistent tradeoff: hard choices impose durable costs that alter future options, relationships, or world state with zero consequence-free reset.
- Non-moralizing aftermath: ambiguous choices avoid simplistic good-or-bad labels at the moment of fallout.
- Verification act: confirm each core arc names its stakeholder cost, affected relationship axis, and exact irreversible consequence.

### NC-05: Foreshadowing-to-Payoff Chains
Design rule and ledger form: narrative_architecture, setup-to-payoff pairing; the ledger is a design artefact there, and this gate walks it.
- Paired early setups: major twists, reveals, failures, and ending consequences are seeded across distinct scenes or discovery channels beforehand.
- Promise, progress, and payoff triad: major arcs establish clear early promise (tone, genre, character, and plot expectations), deliver at least one visible mid-arc progress beat moving toward or against that promise (corpus default floor: one per major arc; an instance may restate it), and land a payoff that feels both surprising and inevitable.
- Bidirectional traceability: every declared setup maps to a downstream payoff (scene, revelation, altered choice, or epilogue beat), leaving zero orphaned setups and zero unanchored twists. A declared red herring is the standing exception: it is closed by its reveal, not by a plot payoff.
- Verification act: walk the setup-to-payoff ledger in both directions, verify every major arc carries its progress beat, and flag every unpaired entry that is not a declared red herring.

### NC-06: Environmental Storytelling (Routine Plus Break)
Design rules: narrative_architecture, environmental routine-plus-break and clue redundancy.
- Four physical layers: every authored investigation site defines both routine (ordinary life) and break (the single interruption) across the declared layer set (corpus default: props, wear/damage, layout, and light or ambient cue; an instance may restate the layer set).
- Hero prop test: each site designates one primary hero prop plus confirming clues (corpus default: two to three confirming clues; an instance may restate it); removing the hero prop collapses the scene reading.
- No note-explains-all crutch: written logs never carry the full storytelling burden alone; physical clues corroborate or complicate the text.
- Independent inference channels: mandatory environmental conclusions supply at least three independent clues across distinct channels, the count following Justin Alexander's Three Clue Rule transferred from tabletop mystery practice to environmental and progression conclusions.
- Verification act: summarize the site event in one sentence without reading its attached note.

### NC-07: Unreliable Records, Ideological Friction, and Ground-Truth Corroboration
Design rule: narrative_architecture, unreliable records with declared provenance.
- Declared provenance: every in-world text or chronicle names its author, institutional interest, blind spot, and era.
- Intentional disagreement: conflicting historical accounts reflect distinct motives or limited observation, never accidental authoring errors.
- Physical corroboration: at least one physical or forensic trace lets the player verify, qualify, or expose biased records (corpus default floor: one trace per record set; an instance may restate it).
- Full world participation: major settlements and factions participate in the shared historical web rather than vanishing from lore accounts.
- Verification act: confirm competing perspectives exist per era alongside at least one corroborating physical trace (corpus default floor: one per era or record set; an instance may restate it).

### NC-08: Ending Distinctness, Exclusivity, and Epilogue Weight
Design rule: narrative_architecture, ending exclusivity and epilogue weight.
- Exclusive exhaustive predicates: terminal ending rules never overlap on boundary values and leave zero unmapped stalemate gaps.
- Post-ending return state: behavior after reaching an ending (new run, continue, archive read, or locked closure) is explicitly defined.
- Authored epilogue weight: major endings and earned minor moral fallouts deliver distinct dramatic aftermath prose, never checksum stamps or diagnostic footers.
- Diegetic failure/secret endings: bad, abort, and discovery-gated secret endings present distinct diegetic identity rather than stub errors.
- Verification act: test boundary values on ending predicates and read each epilogue blind for distinct tone, cost, and aftermath.

### NC-09: Runtime-Cut Invariants
- Fail-forward recovery: constructive setbacks and inert-retry freedom are deterministic_scenario_walkthrough's act; this gate records that verdict by pointer and does not restate the rule.
- Preserved merge history: arrival-history preservation at branch merges (identity/faction, carried evidence, relationships, unkept promises) is narrative_architecture's design rule; this gate checks the merged artifact against it by pointer.
- Pacing contrast: quiet-beat pacing relief between high-tension peaks is progression_design's act; recorded by pointer.
- Runtime-cut post-trim invariants (`prose_mode: "runtime_cut"`): when auditing build-time trimmed text, confirm trimming never deletes a mandatory clue channel, a flag setter, a voice marker, or a setup/payoff link; the post-cut artifact carries the same clue channels, flag setters, voice markers, and setup/payoff links as the pre-cut artifact.
- Verification act: compare pre-cut and post-cut artifacts on clue channels, flag setters, voice markers, and setup/payoff links, tracing at least one adversarial or neglectful path through the cut (corpus default floor: one; an instance may restate the sample floor). Reaffirm explicitly that word count is never penalized in `"bible_and_sample_scenes"`.

## Automatic REJECT Triggers (Non-Downgradable Blockers)

- CV-REJ-01 (Self-Closure): fires when closure evidence fails the independence rule whose home is adversarial_challenger (Governing rules: independence is recorded, not asserted; missing or identical producer and verifier identities, or a pass that consumed the producer's reasoning, forces the non-independent verdict). This code is that rule's creative-verdict trigger; the law stands there and is not restated here.
- CV-REJ-02 (Rule-Echo Substitution): checklist entries repeat audit rules verbatim instead of recording concrete per-entity authored data.
- CV-REJ-03 (Schema-For-Story Masking): formulas, tables, BOMs, ID renames, or checksum stamps are submitted to satisfy narrative, lore, or character depth criteria.
- CV-REJ-04 (Cross-Lane Canon Break): site archetype, entity ID, author name, currency, archive, or era boundary contradicts another authoritative lane or leaves unmapped chronological gaps.
- CV-REJ-05 (Predicates Overlapping or Unspecified): ending predicates overlap at boundary values, omit post-ending return behavior, or leave stalemate/failure nodes without diegetic presentation.
- CV-REJ-06 (Silent Unverified Pass): fires when a candidate is marked passed while its deciding checks stand blocked, unexecuted, or unverified in its own headers. The closure law's home is correction_loop (Governing rules and checklists.md: a check that could not be executed stands blocked-unverified and the row does not close; closure belongs to the verifier, never the fixer). This code is that law's creative-verdict trigger; the law stands there and is not restated here.

## Automatic REVISE Triggers (Must Rework Before Closing)

- CV-REV-01 (Flat Voice Collapse): dialogue fails the stripped-tag speaker test or states internal emotions verbatim.
- CV-REV-02 (Hollow Epilogue Stub): ending or multi-loop consequence uses metadata stamps or archival footers without dramatic character or world aftermath.
- CV-REV-03 (Orphaned Foreshadowing): setup clues lack downstream payoff, or major reversals lack prior multi-channel setups (declared red herrings excepted, per NC-05).
- CV-REV-04 (Note-Only Environment): site relies exclusively on an explanatory text log without routine-plus-break physical cues or hero prop.
- CV-REV-05 (Zero-Stakes / Golden Reset): arc resolves without irreversible cost, emotional tension, or persistent relationship consequence.
- CV-REV-06 (Erased History at Merge): diverging branches merge into an identical scene that discards prior items, relationships, promises, or identity.
- CV-REV-07 (Slop Tells / Bad Padding / Near-Duplicate Text): sibling entries share identical boilerplate phrasing, repeated rule-echoes, vague filler adjectives, rhetorical triplets, contrastive slogans, ungrounded abstract slogans, or bulk pre-authored filler prose inside structural/system Spec/GDD tickets (never triggered solely by length or novel-like density inside `"bible_and_sample_scenes"`).
