# Systemic Balance and Limits

## Purpose and when to use

Use when designing, auditing, or revising an interactive world's or story system's internal economy, resource flows, rule costs, physical or narrative limits, failure modes, dominant strategies, and cross-system interaction matrix before adding new capabilities or expanding content.

Deliverable is a systemic balance ledger modeling every source, sink, converter, pool, hard limit, feedback loop, and cross-capability interaction, with concrete quantitative or qualitative break verdicts.

Route adjacent acts to sibling skills: dramatic beat chains, value shifts, clue networks, and ending architecture belong to narrative_architecture; replayable step-by-step traversal stress-tests belong to deterministic_scenario_walkthrough; extracting transferable mechanisms and tradeoffs from external reference works belongs to structural_reference_extraction; typed dependency DAGs, four-step verb-teaching arcs, pre-failure signifying, and pacing relief belong to progression_design.

## Governing rules

- Temporal contract: continuous.

Price every capability before accepting it. Any new ability, tool, perk, or action enters only with explicit acquisition cost, operating cost, opportunity cost, failure mode, and hard upper limit; unpriced additions silently invalidate existing challenges.

Map every resource as a closed flow of sources, pools, converters, and sinks. Any resource with an unbounded source and no matching sink inflates until its scarcity and choices lose meaning.

Conserve every resource across transitions, recovery paths included. No state change (depletion, recovery, conversion, reset, fail-forward) creates or destroys a resource except through a named source or sink; a recovery path that hands back more than the state it recovers from is an inversion, and a design whose zero-stock recovery nets positive has a defect, however sound its flow rates read.

Bind faucets, sinks, and exploit caps to progression-tier boundaries. At each tier transition defined by progression_design, recalibrate renewable source rates, sink drains, and hard conversion caps so prior-tier surplus cannot bypass new-tier constraints and early-tier scarcity does not starve mandatory unlocks.

Classify every feedback loop by direction and effect. Identify positive loops that amplify early advantage or failure spirals and negative loops that stabilize extremes; pair runaway positive loops with explicit caps, diminishing returns, or counter-pressures.

Protect meaningful choice against dominant and degenerate strategies. When one low-cost, low-risk action consistently outperforms alternatives across contexts, players collapse into repetition and the remaining systems become decorative.

Require real cross-system interactions over isolated feature islands. Every subsystem should consume inputs from, emit byproducts into, or alter the constraints of at least one sibling subsystem; standalone features that touch nothing else add maintenance weight without depth.

Enforce hard physical, logistical, or rule-based limits consistently. Limits that bend quietly whenever convenient teach participants to ignore stakes and erase the puzzle value of scarcity.

Separate quantitative bounds from decorative flavor. State capacity caps, cooldowns, conversion ratios, decay rates, and recovery times explicitly so downstream audits can compute net flow rather than guess from adjectives.

Ground every load-bearing constant. Each invariant, cap, ratio, rate, and threshold carries either a cited source, verified under source_verification where the claim is load-bearing, or a bounded statement of its range and its behaviour at the bounds: what happens at the minimum, at the maximum, and on violation. A placeholder standing in for a bound is an ungrounded constant and a defect of the design, not a note awaiting tuning.

One constant, one definition. A named constant or limit appearing in several modules, tables, or addenda resolves to a single canonical definition; a conflicting value, or an approved change standing unmerged over the baseline, is a defect until reconciled.

Stand the load-bearing invariants as executable checks, not prose alone. Each invariant the verdict rests on (flow closure, conservation across transitions, boundary behaviour, tier coupling) is stated so a machine can judge it, and where the project carries a runnable model, simulator, or validator, the invariant stands encoded there as a regression case owned by the balance register and re-run whenever a priced capability, a flow, or a load-bearing constant changes. A verdict resting on invariants no check exercises is a judgment, and the register says so per invariant.

Treat complexity as a cost paid by both author and participant. Prune redundant currencies, overlapping meters, and cosmetic rules that do not change a real decision.

## Procedure

- Rotation: the register re-opens on any change to a priced capability, a resource flow, or a load-bearing constant in the system it covers, and its encoded invariants re-run on that change; a change landing without the re-run leaves the register's verdict stale, not standing.
- Stopping: the register retires with the system it covers; no round count or audit date closes it while the system lives.

Inventory capabilities, resources, and stated limits. Input: The active system spec, capability catalog, currency list, and rule constraints. Act: List every resource pool, currency, consumable, capability, and hard world limit in one normalized register, marking any entry missing explicit cost, cap, or failure mode as incomplete, and any load-bearing constant missing its cited source or bounded statement as ungrounded. Output: A system inventory flagging every unpriced capability or uncapped pool.

Model sources, sinks, converters, and net flows. Input: The normalized resource register from step 1. Act: For each resource, trace every source (generation rate and conditions), converter (input-to-output ratio and friction loss), pool (maximum capacity and decay or upkeep), and sink (consumption rate and permanence). Test steady-state, windfall, and scarcity scenarios. Cross-check each tier boundary from the Progression Dependency Map to verify that entering a new tier activates a proportional sink or cap change and that zero carryover surplus trivializes the tier's resource/refinement gate. Output: A flow table flagging unbounded accumulation, zero-sink inflation, irreversible starvation traps, and zero-friction arbitrage loops.

Map feedback loops and boundary behavior. Input: The resource flow table and capability rules. Act: Trace chained dependencies to label positive amplifying loops (snowballs and death spirals) and negative stabilizing loops (rubber-banding, upkeep, diminishing returns). Stress-test boundary values at zero stock, maximum stock, and sustained repeated use. Test the transition paths (depletion to zero, recovery, conversion at bounds, reset, fail-forward) for conservation: each transition's net resource delta resolves to named sources and sinks, and no recovery path nets positive. Output: A feedback-loop register naming each loop's trigger, speed, durability, stabilizing cap, and failure mode at extreme values.

Build the cross-system interaction matrix. Input: All subsystems and major capabilities. Act: Populate pairwise intersections describing how each subsystem constrains, supplies, disrupts, or modifies the other. Flag rows or columns with zero meaningful interactions as decorative islands. Output: An interaction matrix marking active couplings, unintended multiplicative exploits, and isolated decorative features.

Hunt dominant and degenerate strategies. Input: Flow table, feedback loops, and interaction matrix. Act: Compare distinct approaches across cost, risk, time, and reward to identify zero-risk infinite loops, trivializing single-stat builds, or repetitive optimal patterns that bypass intended tradeoffs. Output: A strategy-dominance audit listing each exploit or dominant path alongside the counter-cost, limit, or tradeoff needed to restore viable alternatives.

Issue the balance verdict and pruning recommendations. Input: Outputs from steps 2 through 5. Act: Classify each defect (unbounded exploit, unpriced capability, ungrounded constant, conflicting constant, conservation inversion, death-spiral trap, dominant strategy, decorative island, redundant meter) and name concrete adjustments before approving new scope; state each load-bearing invariant in checkable form and, where the project carries a runnable model, encode it there as a regression case owned by this register; route state-traversal checks to deterministic_scenario_walkthrough and story-stake mismatches to narrative_architecture. Output: A systemic balance register assigning pass, retune, cap, or cut per item.

## Verification

Measure: Cost completeness. Bar: One hundred percent of capabilities declare acquisition cost, operating cost, failure mode, and hard limit explicitly. Failure shape: Abilities described solely by upside or vague narrative modifiers.

Measure: Flow closure. Bar: Every renewable resource has at least one active sink matched to its source scale, and every consumable sink avoids accidental starvation below recovery thresholds. Failure shape: Infinite accumulation or permanent economic inflation within normal cycles.

Measure: Conservation across transitions. Bar: Every transition path (depletion, recovery, conversion, reset, fail-forward) nets to named sources and sinks, and no recovery path returns more than the state it recovers from. Failure shape: A zero-stock recovery or a conversion that nets positive resource, an inversion invisible to flow-rate checks.

Measure: Invariant regression. Bar: Every load-bearing invariant in the register stands as an executable check in the project's regression corpus where a runnable model exists, green at the register's verdict, and each invariant the corpus cannot exercise is marked judgment-only in the register. Failure shape: A verdict resting on invariants no check has ever run.

Measure: Loop stability. Bar: Every positive feedback loop is bounded by an explicit cap, upkeep cost, diminishing return, or counter-force tested at minimum and maximum values. Failure shape: Unchecked snowballing into trivial victory or unrecoverable downward spirals.

Measure: Interaction density. Bar: Zero decorative feature islands lacking real input, output, or constraint coupling with sibling systems. Failure shape: Isolated mini-features whose removal leaves every other system unchanged.

Measure: Strategy viability. Bar: No single low-cost action strictly dominates all alternatives across primary contexts. Failure shape: One optimal loop renders riskier or specialized options irrelevant.

Measure: Tier-boundary flow coupling. Bar: Every progression-tier transition maps to at least one updated sink, upkeep drain, conversion cap, or faucet ceiling preventing carryover surplus from trivializing subsequent gates. Failure shape: Unbounded lower-tier stockpiles instantly satisfy higher-tier resource/refinement gates or bypass intended scarcity.

Measure: Constant grounding. Bar: One hundred percent of load-bearing constants carry a cited source or a bounded statement covering minimum, maximum, and violation behaviour. Failure shape: A cap or rate resting on a placeholder, an adjective, or an unexamined assumption.

Measure: Constant parity. Bar: Every named constant resolves to one canonical definition across all modules, tables, and addenda, with no approved change standing unmerged over it. Failure shape: Two surfaces computing from different values of the same named constant.

## Anti-patterns

Adding a new capability, perk, or exception before defining its cost, limit, and failure mode.

Creating renewable resource sources with no proportional sink or upkeep drain.

Hiding unexamined tradeoffs behind vague words like "rare", "costly", or "draining" instead of explicit bounds.

Stacking overlapping currencies or meters that measure the same underlying constraint.

Leaving isolated features that neither feed nor restrict any sibling system.

Ignoring multiplicative interactions when two moderate bonuses combine into an unbounded exploit.

Bending hard limits quietly to rescue a participant from a poor tradeoff.

Mistaking early-stage scarcity followed by infinite late-stage surplus for healthy progression.

Allowing uncapped lower-tier resource faucets to roll unchanged into higher progression tiers and invalidate tier-bound gates.

Letting a recovery or reset path hand back more than the state it recovers from, an inversion no flow-rate audit catches.

Issuing a balance verdict as prose alone while the project carries a runnable model the register's invariants were never encoded in.
