# Deterministic Scenario Walkthrough

## Purpose and when to use

Use when stress-testing a branching narrative, interactive scenario, ruleset, or multi-actor sequence through repeatable, rules-bound walkthrough runs before drafting full prose or implementing code.

Deliverable is a reproducible walkthrough ledger tracing concrete actor states, choices, preconditions, transitions, failure recoveries, and uncovered defects across representative and adversarial paths.

Route adjacent acts to sibling skills: redesigning causal beat chains, clue networks, subtext, or endings belongs to narrative_architecture; auditing resource equations, pools, limits, and dominant strategies belongs to systemic_balance_and_limits; extracting transferable mechanisms from external reference works belongs to structural_reference_extraction; designing progression gating, verb-teaching arcs, and tier structure belongs to progression_design.

## Governing rules

- Temporal contract: once-and-done.

Execute strictly under the written rules, never under ad hoc improvisation. If a step requires an unstated assumption, hidden author knowledge, or silent bending of a precondition, record a defect instead of inventing a smooth bridge. Unscripted rescues conceal real structural breaks.

Pin every walkthrough run to an explicit initial state and decision policy. A deterministic run must be replayable step-for-step by a second reader who reaches the exact same terminal state or deadlock.

Test adversarial, neglectful, and low-resource paths alongside the ideal path. Happy-path checks confirm only the author's intended route; breaks hide where participants skip clues, exhaust consumables, antagonize key witnesses, or act out of order.

Enforce fail-forward progression on every recoverable setback. A failed attempt must transform the situation by raising cost, revealing a clue, altering a relationship, or opening a harder route, never dumping the participant into an inert loop requiring blind retries.

Verify visible affordances at every decision node. A choice only exists if the participant can perceive its possibility, its likely direction, and its risk from the current state alone without reading author notes.

Separate state tracking from prose quality. During a walkthrough, log exact flag changes, inventory deltas, elapsed time, and actor knowledge; do not let polished summary text mask a missing precondition or contradictory fact.

Stop and freeze every discovered deadlock, contradiction, or consequence leak at the exact step where it occurs. Continuing past a broken state contaminates downstream reachability claims.

## Procedure

Freeze the ruleset and define the test matrix. Input: The current spec, scene graph, state schema, and declared terminal conditions. Act: List the mutable state variables (knowledge, resources, relationships, flags, time, location) and select a compact suite of distinct traversal policies: baseline cooperative, impatient or clue-skipping, adversarial or bridge-burning, resource-starved, and out-of-order explorer. Output: A scenario test matrix naming each run identifier, initial state snapshot, and deterministic decision policy.

Step through each traversal deterministically. Input: One row of the test matrix plus the active ruleset. Act: At every node, list only the affordances visible from the current state, pick the action mandated by the run's policy, verify every precondition against the live state snapshot, apply stated state deltas, and advance. Whenever an action requires an unstated rule or missing clue, log the break immediately. Output: A step-indexed trace table capturing step number, location or beat, visible affordances, chosen action, state delta, and elapsed cost.

Check reachability, cycles, and softlocks. Input: Completed trace tables for all runs in the matrix. Act: Inspect for unreachable terminal outcomes, consumed critical items that block downstream gates, mutually exclusive prerequisites forming impossible cycles, and missing fallback paths after witness loss or hostile fallout. Output: A deadlock and softlock ledger naming the exact state snapshot and sequence that traps or breaks progression.

Audit pacing cadence and consequence propagation. Input: Step-indexed traces comparing elapsed cost, tension shifts, and delayed triggers. Act: Flag long stretches with zero meaningful state change, repetitive action loops that add neither new information nor risk, and major choices whose downstream state deltas never re-surface later in the trace. Output: A pacing and consequence-leak report identifying dead zones and orphaned choices.

Confirm fail-forward recovery and agency clarity. Input: Every failure node and branch point encountered in step 2. Act: Verify that each failure changes the board constructively rather than halting play, and check whether each option's foreseeable tradeoff is readable from in-scene cues alone. Output: A recovery and affordance checklist grading each branch point as clear, opaque, or misleading.

Check node constants against the baseline. Input: The traversed nodes' stated constants (values, units, boundary labels, item classes) and the scenario's constants baseline. Act: Compare every traversed node's constants against the baseline, by executed check where the form allows it; a mismatch is a defect routed to the baseline's owner, and a node whose constants were never checked is named as unchecked, not passed over. Where the check requires execution and execution is unavailable, the affected part of the verdict stands blocked-unverified, never passed on inspection. Output: A parity record: matched, mismatched with the owning baseline entry, or blocked-unverified, per traversed node.

Compile the walkthrough verdict. Input: Outputs from steps 3 through 5. Act: Assign each defect a severity (hard deadlock, softlock or consequence leak, agency or pacing flaw), attach the minimal reproducible step sequence, and route structural rewrites to narrative_architecture or resource tuning to systemic_balance_and_limits. Output: A signed-off walkthrough report with pass, hold, or fail verdict — or blocked-unverified where a deciding check could not be executed — and reproducible repro steps per finding.

## Verification

Measure: Replay determinism. Bar: An independent reader replaying any trace from its initial snapshot and policy lands on the identical terminal state and flags at every step. Failure shape: Unrecorded assumptions or ad hoc narrator saves alter outcomes between replays.

Measure: Policy breadth. Bar: Matrix covers at least one cooperative, one out-of-order, one clue-skipping, one adversarial, and one resource-starved run. Failure shape: Only the author's preferred path is walked.

Measure: Deadlock freedom. Bar: Zero unintended hard deadlocks or softlocks across all tested policies; every reachable terminal state obeys its stated prerequisites. Failure shape: Missing key items, lost witnesses, or circular prerequisites stall progression permanently.

Measure: Consequence visibility. Bar: Every major decision recorded as persistent changes at least one downstream affordance, cost, or outcome in a later step. Failure shape: High-stakes choices evaporate with identical subsequent traces.

Measure: Fail-forward coverage. Bar: Zero inert retry loops where a failure leaves the state completely unchanged. Failure shape: Repeated checks yielding nothing until luck or guesswork succeeds.

## Anti-patterns

Walking only the author's ideal path and declaring the scenario ready.

Silently improvising fixes or handing out missing hints mid-walkthrough to keep momentum.

Relying on author-only background notes to justify a participant's choice at a node.

Letting polished narrative summaries hide missing preconditions or contradictory flags.

Treating a hard fail-state that freezes progress without changing the situation as tension.

Logging major choices that never alter a later affordance, cost, or reaction.

Continuing a trace past a corrupted state snapshot and treating later steps as valid.

Allowing a one-time consumable or removable witness to serve as an unreplaceable progression gate.
