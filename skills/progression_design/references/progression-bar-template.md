# Progression Bar Checklist Template

Use this reusable checklist to evaluate a progression architecture against objective, testable pass/fail criteria. Assign exactly one status per row (`PASS`, `PARTIAL`, `MISSING`, or `FAIL`). Do not substitute subjective prose for concrete node IDs, edge IDs, cue descriptions, or walkthrough evidence.

## Grading Key

- `PASS`: Requirement is fully satisfied with verifiable evidence recorded in the Evidence column.
- `PARTIAL`: Structure exists for some nodes or tiers, but named gaps remain.
- `MISSING`: Required artifact, cue, relief mechanism, or check has not been authored.
- `FAIL`: A concrete defect violates the criterion (cycle, soft-lock, blind hazard, untelegraphed fork, scalar-only tier, or self-certified verdict).

## Evaluation Header

- **Subject System / Spec Identifier:** `<fill in>`
- **Author:** `<fill in>`
- **Independent Reviewer / Verifier:** `<fill in; must differ from Author>`
- **Verification Method:** `<static DAG check | scenario walkthrough | live telemetry | combined>`

## 1. Dependency Graph & Gate Taxonomy

| ID | Criterion | Testable Pass Condition | Status | Evidence (Node/Edge IDs, Proof) | Defect / Remediation |
| --- | --- | --- | --- | --- | --- |
| G-01 | Typed gate classification | 100% of blocking edges use one canonical type: `capability/tool`, `environmental/envelope`, `resource/refinement`, `knowledge/observation`, or `social/standing`. | | | |
| G-02 | Acyclicity | Topological sort of the Dependency Map returns zero directed cycles. | | | |
| G-03 | Zero soft-locks | Every critical-path node remains reachable from initial state under depletion, retreat, or optional-branch failure. | | | |
| G-04 | Multi-path options | At least one non-trivial tier transition offers two or more valid resolution paths. | | | |
| G-05 | Safe sequence breaks | Out-of-order traversal of reachable nodes leaves downstream prerequisites and completion flags valid. | | | |

## 2. Verb Teaching & Mode-Shift Arc

| ID | Criterion | Testable Pass Condition | Status | Evidence (Verb IDs, Encounter IDs) | Defect / Remediation |
| --- | --- | --- | --- | --- | --- |
| V-01 | Complete 4-step arc | Every core verb maps to distinct nodes covering: (1) safe introduction, (2) development, (3) twist under constraint, (4) combine/master. | | | |
| V-02 | Safe onboarding | No core verb faces a high-penalty or lethal test before its safe introduction and development steps. | | | |
| V-03 | Mode-shift tiers | Every progression tier unlocks at least one new verb or systemic interaction rather than exclusively scalar stat increases. | | | |
| V-04 | Cross-verb synthesis | Late critical-path encounters require combining at least two previously taught verbs under active constraints. | | | |

## 3. Signifying & Foreshadowing

| ID | Criterion | Testable Pass Condition | Status | Evidence (Gate/Hazard IDs, Cue Spec) | Defect / Remediation |
| --- | --- | --- | --- | --- | --- |
| S-01 | Locked affordance preview | Every blocked path or locked capability is visible or observable before the unlock condition is met. | | | |
| S-02 | Requirement legibility | Each locked affordance communicates its gate type or required action without trial-and-error guessing. | | | |
| S-03 | Pre-failure cues | Every hazard envelope or rejection threshold triggers an observable warning prior to failure or hard loss. | | | |

## 4. Pacing, Anti-Grind & Mastery

| ID | Criterion | Testable Pass Condition | Status | Evidence (Loop IDs, Interval Bounds) | Defect / Remediation |
| --- | --- | --- | --- | --- | --- |
| P-01 | Bounded unlock gaps | Every consecutive unlock interval on the critical path has an explicit upper bound (actions, cycles, or time range). | | | |
| P-02 | Post-mastery relief | Every repeatable routine loop exposes automation, shortcut, or batch relief once mastered. | | | |
| P-03 | Decoupled mastery loops | Optional high-skill or precision challenges sit off the critical path and do not block baseline completion. | | | |
| P-04 | Reversible experiments | Learning-phase trials allow low-cost recovery or rollback without permanent resource loss. | | | |
| P-05 | Telegraphed irreversible forks | Every permanent commitment, destructive choice, or branch closure presents an explicit pre-commitment warning. | | | |

## 5. Anti-Self-Grading & Artifact Completeness

| ID | Criterion | Testable Pass Condition | Status | Evidence (Artifact Links / Sign-Off) | Defect / Remediation |
| --- | --- | --- | --- | --- | --- |
| A-01 | Progression Dependency Map | Node list, typed edges, critical path, alternate paths, and sequence-break notes are present and complete. | | | |
| A-02 | Verb-Arc Matrix | Every core verb and progression tier is tabulated across the four arc stages and interaction type. | | | |
| A-03 | Objective criteria only | Zero subjective phrases (e.g., "fun", "engaging", "smooth") appear as pass conditions. | | | |
| A-04 | Independent sign-off | Reviewer/verifier differs from Author; final verdict cites concrete walkthrough or static-check output. | | | |

## Roll-Up Summary

- **Counts:** `PASS`: `<n>` | `PARTIAL`: `<n>` | `MISSING`: `<n>` | `FAIL`: `<n>`
- **Critical-Path Blockers:** `<list IDs or "None">`
- **Overall Verdict:** `<READY | REVISE | BLOCKED>`
- **Independent Reviewer Sign-Off:** `<name / role>`
