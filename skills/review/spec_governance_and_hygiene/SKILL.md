# Spec Governance and Hygiene

## Purpose and when to use

Use this skill when designing, auditing, refining, or maintaining a living specification and its bounded review or defect-resolution loop, so the spec stays internally consistent, non-duplicative, bounded in scope, and free of avoidable escalation churn.

Do not use this skill to grade individual findings (use the review family's grading skills), to execute row-by-row closure mechanics on an existing defect register (use `correction_loop`), to extract structural craft rules from a single source artifact (use `structural_reference_extraction`), to tune domain math or resource curves (use `systemic_balance_and_limits`), or to govern the form of skill files themselves (use `skill_authoring`).

## Governing rules

- **Owner-determination filter.** Escalate a decision to the owner only when it is a genuine taste, tone, or user-feel fork that explicit reference seeds do not already answer. Settle unseeded engineering, schema, formatting, and default-parameter choices silently and record the chosen default in the specification; escalating routine engineering defaults stalls progress and trains the owner to ignore escalations.
- **Typed single source of truth (SSOT).** Keep numeric catalogs, enum sets, unit conversions, capacities, and threshold constants out of duplicated prose. Define each value once in a typed schema or structured table, reference it by identifier from prose, and enforce dimensional or algebraic invariants automatically (for example, `ticks == minutes * rate` or `sum(part_budgets) <= total_budget`) so drift fails mechanically rather than by manual rereading.
- **Seed-to-headless primitive extraction with tiered provenance.** Separate abstract, engine-agnostic domain primitives from concrete reference seeds. When distilling rules from external seeds, rank evidence in tiers: primary specifications and official archives first, dedicated reference wikis and structured walkthroughs second, commentary and essays third; store provenance records outside the operative rule text so rules remain crisp and testable without conflating canon with interpretation.
- **Dynamic boundaries and variable-N registries.** Express boundaries, limits, and active memberships as mutable predicates and keyed dictionaries rather than fixed positional slots or hardcoded integer counts. Treat numeric counts cited in examples as illustrative seeds, never as structural caps, so adding or removing entities never breaks schema validation or downstream traversals.
- **Addenda-aware manifest and drift validation.** Validate file manifests, cross-references, and drift checks against both the base specification and all registered living addenda. When a fixer updates an artifact during a bounded pass, require a tick-end status sync moving touched register rows to `implemented-unverified` (with landing reference) before any independent verifier reads the register, since a verifier reading stale `open` rows duplicates work or misses unverified landings.
- **Queueing stability and explicit out-of-scope pruning.** Keep work and finding queues stable (`rho < 1`, meaning arrival rate remains strictly below resolution rate): deduplicate candidate findings against open and recently closed rows before opening a new row, and throttle new-finding generation whenever active queue length grows across consecutive passes. Prune explicitly out-of-scope categories to zero percent active budget so excluded items do not occupy open blockers, triage queues, or recurring verification cycles.

## Procedure

1. **Filter open forks.** Input: list of open questions or blockers. Act: classify each item as either an answered seed, an unseeded engineering default, or a genuine taste/tone/user-feel fork. Output: routine defaults written directly into the specification; only genuine forks routed to the owner.
2. **Collapse prose literals into a typed SSOT.** Input: narrative specification files and existing tables. Act: extract repeated numeric constants, enums, unit conversions, and thresholds into one typed schema or structured table, replace duplicate prose numbers with identifier references, and add invariant checks covering conversions and totals. Output: passing invariant check with zero duplicated authoritative literals.
3. **Normalize seed extraction and provenance.** Input: seed materials and candidate domain rules. Act: rewrite each rule as a headless, implementation-agnostic primitive, assign a provenance tier to its supporting evidence, and file the evidence pointers in the external reference record rather than inline on the rule. Output: clean primitive catalog plus separated tiered-provenance register.
4. **Generalize fixed counts and static boundaries.** Input: actor lists, zone definitions, capacity tables, and example constraints. Act: convert fixed arrays and hardcoded counts into keyed dictionaries and predicate-based boundaries, labeling any illustrative numbers strictly as seeds. Output: schema and validators that pass for `N = 0`, `N = 1`, and `N > seed_count`.
5. **Run addenda-aware drift checks and tick-end status sync.** Input: base manifest, registered addenda, and the fixer's touched items. Act: run manifest/drift validation across the union of base files and addenda, then sync every modified finding row to `implemented-unverified` with its landing pointer before handing off to verification. Output: drift report with zero unregistered addenda and a synchronized register snapshot for the independent verifier.
6. **Check queue stability and prune excluded scope.** Input: active blocker register and scope exclusions list. Act: measure arrival count versus closure count over the recent window, merge duplicates before opening new rows, throttle exploratory arrivals if the backlog grew, and move explicitly out-of-scope items out of active blockers at zero percent budget. Output: stable queue (`rho < 1`) with zero active budget consumed by excluded scope.

## Verification

- **Mechanical checks.** Automated checks pass for: (a) invariant equations on the typed SSOT (`ticks == minutes * rate` style identities and budget sums), (b) zero unregistered addenda or broken cross-references in the manifest scan, (c) variable-N schema validation across edge counts (`0`, `1`, `seed + 1`), and (d) queue accounting computed directly from register rows (arrival rate, closure rate, active count by status, and zero rows tagged with excluded scope).
- **Judgment check.** An independent reviewer verifies that every item escalated to the owner represents a genuine taste, tone, or user-feel fork unanswered by explicit seeds, that prose carries references rather than duplicated constants, and that every fixer pass left register statuses synchronized before verification began.
- **Failure signature.** Any unseeded engineering choice sitting in an owner queue, any authoritative number duplicated across prose and schema without an invariant check, any hardcoded example count rejecting valid entity additions, any verifier inspecting pre-sync stale rows, or any excluded-scope item consuming active queue budget.

## Anti-patterns

- Escalating routine engineering defaults, naming conventions, or internal data-shape choices to the owner.
- Duplicating numeric constants, enums, or unit conversions in prose alongside a schema instead of referencing one SSOT.
- Embedding provenance narratives or source debates directly inside operative rule definitions.
- Hardcoding an example count as a structural maximum or assuming fixed positional actor slots.
- Running drift validation only against the base document while omitting registered living addenda.
- Handing work to an independent verifier before the fixer syncs touched rows to `implemented-unverified`.
- Opening duplicate finding rows or admitting exploratory arrivals faster than the queue closes (`rho >= 1`).
- Retaining explicitly out-of-scope domains inside active blocker lists or recurring verification budgets.
