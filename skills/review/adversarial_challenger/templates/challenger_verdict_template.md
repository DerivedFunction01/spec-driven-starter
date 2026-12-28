# Adversarial Challenger Verdict Report

```yaml
cycle_id: ""
timestamp_utc: ""
target_spec_version: ""
producer_session_id: ""
verifier_session_id: ""
independence_check: "PASS | NON_INDEPENDENT"
verdict: "PASS | PASS_WITH_NOTES | BLOCKED_UNVERIFIED | DIVERGING | NON_INDEPENDENT"
promotion_allowed: false
new_discovery_rotation_allowed: false
declared_bounds:
  blocker_age_bound: ""  # the programme's declared bound, with its record cited
  deferral_bound: ""  # the programme's declared bound, with its record cited
  severity_weights: ""  # the programme's declared weights, with their record cited
```

## 1. Independence Gate Evidence

- Producer session ID:
- Verifier session ID:
- Clean-context verification (zero inherited conversation history/rationale): YES / NO
- Gate outcome: `PASS` or `NON_INDEPENDENT`

## 2. Hardened Health Metric Triad (Computed from Register Rows)

- Weights used: the programme's declared weights, cited to their record
- Weighted closures this cycle:
- Weighted arrivals this cycle:
- Severity-weighted burn-down (`closures - arrivals`):
- Oldest open P0 age (hours, or `none`):
- Oldest open P1 age (hours, or `none`):
- Unmerged-patch / unmerged-addendum debt (count and oldest age in hours):

### Anti-Goodhart Counter-Metrics

- Reopen rate (`reopened_rows / fixer_claimed_rows`):
- Severity downgrades this cycle (count and row IDs):
- Active exceptions / deferrals (count and oldest age in hours):
- Executable simulation/validator defect count (previous cycle vs. current cycle):

## 3. Blocker-Age SLA and Anti-Trivia Gate

- Any open blocker untouched beyond the declared blocker-age bound: YES / NO (list IDs and ages)
- Executable simulation/validator defects grew cycle-over-cycle: YES / NO
- P3 hygiene/echo slices worked while P0/P1 or missing-field seams remain open: YES / NO (list IDs)
- Forced `DIVERGING` triggered: YES / NO

## 4. Executable Evidence Log

For every checked item (closures, invariants, constant-parity checks, simulations):

- Item ID / Spec Clause:
- Claim class (math, invariant, state-machine, schema, constant-parity, walkthrough):
- Command executed:
- Exit code:
- Key stdout counts / assertion summary:
- Status: `VERIFIED_PASS` / `FAILED_REOPEN` / `UNVERIFIED_TOOL_BLOCKED`

## 5. Probe-State Summary (Selection from the Standing Probe-State Record)

- Eligible population count (closed or passed, excluding blocked-unverified):
- Never-probed count at cycle open:
- Probe-state record cited (register and last updated cycle):

For every item probed this cycle:

- Item ID / clause:
- State before: probe-count stratum, `last_probed_cycle`
- Probe type (boundary / negative / conflicting-constant / stale-reference / unmerged-addendum):
- Hostile input or command run:
- Observed outcome: `HELD` / `BROKEN_REOPENED` / `UNVERIFIED_TOOL_BLOCKED`
- State after: `probe_count`, `last_probed_cycle` set to this cycle
- Action taken:

Selection recompute: the selected items recompute from the record
(never-probed first; within a probe-count stratum,
least-recently-probed first; ties by oldest closure, then item ID; no
item from a higher stratum while an eligible item stood in a lower
one). Any deviation from the recompute is named here with its reason.

## 6. Anti-Handwave and Unmerged-Addendum Audit

- Open-ended deferrals or untyped placeholders exceeding the declared deferral bound (missing bounded min/max, cited source, or exit-path assertion):
  - Spec locator, age (hours), missing requirement, newly filed Defect ID, assigned severity
- Approved patches/addenda not yet merged into canonical baseline:
  - Addendum ID, approval timestamp, age (hours), conflicting canonical clause

## 7. Execution-Shape Pass (only where the programme declares the pass)

Omit this section entirely when no `execution-shape-pass` declaration
stands for the programme; its absence is the undeclared form, not an
omission.

- Declaration cited (instance spec, entry, refinement set):
- Decomposition: held, or convicted as register row(s):
- Fan-out fidelity: held, or convicted as register row(s):
- Verify fidelity: held, or convicted as register row(s):
- Venue sharding: held, or convicted as register row(s):
- Wall-clock accounting: held, or convicted as register row(s) (delta and its attribution):

## 8. Final Disposition

- Verdict rationale (1 to 3 crisp sentences tied strictly to Sections 1 through 7):
- Blocking items required before next promotion gate:
- Next cycle falsification target recommendation:
