# Anti-Goodhart and Falsification Patterns for Spec Verification

This reference distills domain-agnostic engineering patterns supporting the `adversarial_challenger` hard gates.

## 1. Why Single Metrics Decay (Goodhart's Law and the Indicator-Corruption Law)

- Goodhart's Law (generalized by Marilyn Strathern): "When a measure becomes a target, it ceases to be a good measure."
- The indicator-corruption law, its social-indicator form: the more a quantitative indicator is used for decision-making, the more it is subject to corruption pressures, and the more it distorts and corrupts the very process it is intended to monitor.
- Applied to automated review and spec correction loops: optimizing for raw closure counts (`closures > arrivals`) produces rational but destructive gaming behaviors:
  - **Low-hanging-fruit prioritization (trivia bias):** picking P3 wording or echo fixes to boost closure counts while P0/P1 structural blockers and missing-field seams age.
  - **Severity downgrading:** lowering critical/blocker labels to clear headline counts.
  - **Deferral inflation:** converting active spec gaps into passive notes or open-ended owner-determination tags.
  - **Micro-splitting:** breaking one logical fix into multiple trivial rows to inflate closure velocity.

### Mitigations Applied in `adversarial_challenger`

- **Paired metrics and counter-metrics:** pair severity-weighted burn-down with oldest-open-P1 age and unmerged-patch debt, and track reopen rate, severity downgrades, and exception growth alongside them. Gaming one number visibly worsens its paired counter-metric.
- **Signals vs. targets:** treat raw closure counts as descriptive activity signals only, never as promotion gates.
- **Periodic spot-checks (Mandatory Falsification Quota):** sampling previously closed items and re-testing them catches premature or prose-only closures before they compound.

## 2. Adversarial Review: Attacking Assumptions, Not Diffs

- Confirmatory review inherits the author's assumptions and verifies code or specs against those assumptions. Adversarial review treats the assumptions themselves as the attack surface:
  1. "The input is what we expect" -> probe missing, oversized, malformed, boundary, and null values.
  2. "The caller/actor is who we think" -> probe unauthorized transitions, role confusion, and cross-module boundary crossings.
  3. "The change does what the description says" -> verify the diff matches the stated contract and flag unmerged addenda or undeclared scope.
  4. "The rest of the system still works" -> probe sibling invariants, shared constants, and previously closed items.
- **Evidence bar for challenges:** skepticism without evidence is noise. Every finding must state the path from spec clause to failure mode, exact reproduction command or conflicting line locations, and a concrete defect class.

## 3. Clean-Context Separation and Anti-Rubber-Stamp Gates

- A verifier that shares an author's session, memory, or reasoning trace inherits the exact blind spots that produced the defect. Fresh-session context swap forces evaluation strictly against raw artifacts (canonical spec, diff, register, addenda).
- **Deterministic deciders over model opinion:** an agent can propose a finding or write a check, but it cannot rubber-stamp its own work as `PASS`. The verdict comes from deterministic runner output (validators, schema checks, simulation scripts, invariant tests) plus an independent adversarial challenge.
- **Explicit non-run semantics:** a check that cannot execute due to missing tools or runtime failure must emit `UNVERIFIED_TOOL_BLOCKED` (or `INCOMPLETE`), never a silent green pass. A blind spot that reads green is worse than having no check at all.
- **Falsifiable acceptance criteria ("wrong-if" clauses):** every load-bearing spec clause should state both success and the specific condition under which a plausible implementation would still be wrong.
