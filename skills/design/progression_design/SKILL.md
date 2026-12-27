# Progression Design

## Purpose and when to use

Use when designing, auditing, or revising an interactive system's progression structure: how capabilities unlock, how constraints gate access, how core verbs are taught and transformed across tiers, how upcoming limits are signified before failure, and how pacing separates mandatory paths from optional mastery loops.

The primary outputs are a Progression Dependency Map, a Verb-Arc Matrix, and a completed Progression Bar evaluation containing explicit evidence and testable pass/fail criteria.

Route adjacent duties to sibling skills: dramatic beat chains, value shifts, clue networks, and ending architecture belong to `narrative_architecture`; closed resource flows, source/sink balance, and capability pricing belong to `systemic_balance_and_limits`; replayable step-by-step state-traversal stress tests belong to `deterministic_scenario_walkthrough`; extracting transferable mechanisms from external reference works belongs to `structural_reference_extraction`.

## Governing rules

- Temporal contract: once-and-done.

Model progression as a typed directed acyclic graph (DAG). Classify every gate edge into exactly one gate type: capability/tool, environmental/envelope, resource/refinement, knowledge/observation, or social/standing. Untyped gates hide redundant locks and obscure which player action resolves a barrier.

Guarantee acyclicity, zero soft-locks, and reachability from the initial state. No mandatory node may require an output produced strictly downstream of itself, and no irreversible choice or depletion may render the critical path permanently unreachable.

Support multi-path flexibility and safe sequence breaks where feasible. Provide alternative routes across at least one non-trivial tier transition, and verify that reaching a node out of nominal order neither corrupts state nor breaks downstream prerequisites.

Require every core verb to complete an explicit four-step arc: introduce safely, develop, twist under constraint, and combine or master. Skipping straight from introduction to high-stakes combination causes failure before comprehension.

Require each progression tier to unlock new verbs or systemic interactions rather than only scalar stat bumps. Raising magnitudes alone inflates numbers without expanding the participant's decision space.

Signify locked affordances and hazard envelopes before contact. Surface observable pre-failure cues, boundary indicators, and clear requirement markers so participants can diagnose why an attempt fails before paying a severe penalty.

Bound the gap between meaningful unlocks and relieve repetition after mastery. Cap routine traversal or acquisition cycles between tiers, and provide automation, shortcuts, or batch relief once a core loop is demonstrated and mastered.

Decouple optional high-skill mastery loops from the critical path. Advanced optimization, precision challenges, and bonus tiers must reward voluntary depth without blocking baseline completion.

Separate reversible low-cost experiments from telegraphed irreversible forks. Allow safe trial-and-error during learning, and clearly mark permanent commitments, resource losses, or branch closures before confirmation.

Forbid self-grading and vague acceptance criteria. Every progression check must state an observable, testable pass/fail condition tied to concrete graph nodes, state transitions, or cues; the author of the progression graph must not certify its final pass verdict without independent traversal or review.

## Procedure

1. **Inventory verbs, tiers, and gate types.**
   - Input: Active system specification, capability list, environment envelopes, resource categories, and standing tracks.
   - Act: Enumerate every core verb, every progression tier, every critical-path milestone, and every optional mastery goal. Assign each unlock barrier one canonical gate type: capability/tool, environmental/envelope, resource/refinement, knowledge/observation, or social/standing.
   - Output: A normalized inventory table of verbs, tiers, and typed barriers.

2. **Build the Progression Dependency Map.**
   - Input: The normalized inventory from Step 1.
   - Act: Construct a directed graph linking initial state, intermediate unlocks, tier boundaries, and terminal goals with typed gate edges. Run a topological check to detect cycles, unreachable nodes, single-point soft-locks, and dead-end branches. Annotate valid alternate paths and deliberate or safe sequence breaks with state-safety notes.
   - Output: The Progression Dependency Map (node list, typed edge table, critical path, alternate routes, and sequence-break safety notes).

3. **Build the Verb-Arc Matrix.**
   - Input: Core verb list and Progression Dependency Map from steps 1 and 2.
   - Act: Assign each core verb to explicit encounters covering all four stages: safe introduction, development, twist under constraint, and combination or mastery. Verify that each progression tier adds at least one new verb or systemic interaction rather than exclusively scaling an existing numerical parameter.
   - Output: The Verb-Arc Matrix mapping every verb to its four-stage nodes and identifying any tier that offers only scalar increments.

4. **Audit signifying, foreshadowing, and pre-failure cues.**
   - Input: Dependency Map edges and hazard or envelope boundaries from Step 2.
   - Act: For every gate and hazard envelope, record how the locked affordance is revealed before contact, what visual, structural, or feedback cue signals the active constraint, and what pre-failure warning precedes loss or rejection. Flag blind walls, silent instant failures, and ambiguous lock states.
   - Output: A signifying and cue register pairing each gate or hazard with its pre-contact preview, requirement indicator, and pre-failure warning.

5. **Audit pacing, anti-grind relief, mastery decoupling, and fork reversibility.**
   - Input: Tier transitions, unlock intervals, repeatable loops, and branching choices.
   - Act: Measure or bound the interval between consecutive unlocks on the critical path. Identify repeatable loops that require automation, shortcuts, or threshold relief once mastered. Verify that optional high-skill challenges sit off the critical path. Classify every experiment and fork as reversible low-cost or telegraphed irreversible, flagging untelegraphed permanent losses.
   - Output: A pacing and reversibility ledger noting bounded unlock gaps, post-mastery relief mechanisms, decoupled mastery loops, and fork telegraphing status.

6. **Compile testable pass/fail criteria and route independent verification.**
   - Input: Outputs from steps 2 through 5 and the `references/progression-bar-template.md` checklist.
   - Act: Convert every design claim into an objective, binary pass/fail check with explicit evidence pointers. Populate the Progression Bar template using `PASS`, `PARTIAL`, `MISSING`, or `FAIL`. Hand off state-level edge traversal to `deterministic_scenario_walkthrough` and resource-flow/cap alignment at tier boundaries to `systemic_balance_and_limits` for independent verification rather than issuing a self-certified pass.
   - Output: A completed Progression Bar checklist with concrete evidence, defect list, and independent-review handoff packet.

## Verification

- **Measure:** Graph integrity (acyclicity and zero soft-locks). **Bar:** Topological validation finds zero cycles, zero unreachable critical-path nodes, and zero irreversible depletion states blocking completion; alternate paths and safe sequence breaks preserve valid downstream state. **Failure shape:** Circular prerequisites, stranded states, or sequence breaks that permanently corrupt unlock flags.
- **Measure:** Gate taxonomy completeness. **Bar:** One hundred percent of blocking edges carry one of the five canonical gate types (`capability/tool`, `environmental/envelope`, `resource/refinement`, `knowledge/observation`, `social/standing`). **Failure shape:** Generic "locked" barriers with no typed resolution rule.
- **Measure:** Verb-arc and mode-shift coverage. **Bar:** Every core verb maps to all four arc stages (`introduce safely`, `develop`, `twist under constraint`, `combine/master`), and every progression tier introduces at least one new verb or systemic interaction. **Failure shape:** Core verbs tested under penalty before safe introduction, or tiers composed purely of scalar stat multipliers.
- **Measure:** Pre-contact signifying. **Bar:** Every locked affordance and hazard envelope exposes an observable cue before failure or hard rejection. **Failure shape:** Invisible walls, unannounced failure thresholds, or post-failure-only explanations.
- **Measure:** Pacing, relief, and reversibility. **Bar:** Every critical-path unlock gap is bounded, mastered loops expose automation or shortcut relief, optional high-skill mastery loops do not gate baseline completion, and every irreversible fork is explicitly telegraphed before commitment. **Failure shape:** Unbounded repetition, mandatory perfection checks, or silent permanent lockouts.
- **Measure:** Testability and anti-self-grading. **Bar:** Every checklist item carries observable evidence and a binary criterion, with no subjective quality adjectives, and final approval is performed by an independent reviewer or walkthrough pass separate from the author. **Failure shape:** Subjective phrases such as "feels rewarding" or an author marking its own draft `PASS` without external evidence.

Judgment substitute: Where live execution telemetry does not exist yet (paper or early-spec stage), static graph inspection paired with an independent manual or automated scenario walkthrough substitutes for playtest timing; the commissioning reviewer owns the final sign-off verdict.

## Anti-patterns

- Relying on untyped "locked" barriers that hide duplicate or unresolvable prerequisites.
- Introducing circular dependencies or irreversible resource drains that create silent soft-locks.
- Designing progression tiers that increase scalar stats alone without unlocking new verbs or systemic interactions.
- Testing a verb under lethal or punishing constraints before completing a safe introduction and development step.
- Hiding locked affordances, hazard envelopes, or failure thresholds until after the participant hits them.
- Forcing unbounded repetition of an already mastered loop with no automation, shortcut, or batch relief.
- Placing optional high-skill mastery gates directly on the critical path.
- Executing irreversible forks or permanent losses without clear pre-commitment telegraphing.
- Writing vague, untestable acceptance criteria such as "make it fun", "make it interesting", or "feels smooth".
- Self-certifying a progression graph as passing without independent traversal or review evidence.
