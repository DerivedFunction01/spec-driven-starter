# Review family coverage census

The coverage instrument for the starter's review skills. Duty cells are drawn from the published taxonomies named per row — ISO/IEC 25010:2023, Google's code-review canon, OWASP ASVS and Top 10, CWE, WCAG 2.2, NIST SSDF, SLSA, DAMA-DMBOK, Diátaxis — as assembled in the review-decomposition research register (38 duties). Each cell states its owner in this family, its work-type (mechanical, measurement, judgment), and its instrument where one decides it. `Unowned` is an allowed, visible value: an unowned cell carries its disposition on its face. A duty that appears nowhere in this census is a census gap, and the critic's open-census rule records it when a run encounters it.

Owner key: `critic` = harsh_ui_critic (core, mode files, census modules); `code review` = code_quality_review; `component_gap_detection` = component_gap_detection; `instruments` = a named deterministic tool class decides it, and the owning skill states the delegation; `meta` = meta_analysis; `unowned` = no owner stands.

| # | Duty | Owner | Type | Instrument / note |
|---|---|---|---|---|
| 1 | Correctness and logic in code changes | code review | judgment | mechanical patterns delegated to SAST-class instruments |
| 2 | Design and architecture fit of a change | code review | judgment | ranked first in Google's canon; no instrument decides it |
| 3 | Injection and encoding | instruments | mechanical | SAST rule packs (OWASP A03, CWE-79/89/78) |
| 4 | Access control and authorisation | code review (security checklist) | judgment | OWASP A01, ASVS V8; scanners rarely decide it |
| 5 | Authentication and session | code review (security checklist) | judgment | ASVS V6/V7/V9/V10; mechanical halves instrument-owned |
| 6 | Cryptography use | code review (security checklist) | judgment | ASVS V11/V12; known-weak patterns instrument-owned |
| 7 | Insecure design and business-logic abuse | code review (security checklist) | judgment | OWASP A04; the archetypal silent class |
| 8 | Threat modelling | code review (security checklist) | judgment | STRIDE per data-flow element |
| 9 | Security misconfiguration and hardening | instruments | mechanical | config/IaC scanners (OWASP A05) |
| 10 | Vulnerable and outdated components | instruments | mechanical | SCA and CVE feeds (OWASP A06) |
| 11 | Supply-chain integrity and provenance | unowned | mechanical | SLSA/SSDF classes; disposition: lifecycle duty, sits with the build pipeline's owners, revisited when a pipeline programme commissions it |
| 12 | Product logging, monitoring, auditability | code review (security checklist) | judgment | OWASP A09, ASVS V16 |
| 13 | SSRF and outbound-request control | code review (security checklist) | judgment | OWASP A10; pattern half instrument-owned |
| 14 | Secrets in code and history | instruments | mechanical | secrets scanners |
| 15 | Privacy and data protection | code review (security checklist) | judgment | ASVS V14; PII-detection instruments support |
| 16 | Accessibility, automatable subset | critic (accessibility module) | mechanical | axe-class rule families, the automatable share of WCAG |
| 17 | Accessibility, manual discipline | critic (accessibility module) | judgment | WCAG 2.2 families automation cannot decide |
| 18 | Performance, lab budgets | unowned | measurement | disposition: no programme here commissions budgeted builds yet; the cell stands named for the first programme that does |
| 19 | Performance, field / real-user | unowned | measurement | disposition: as row 18; field data is a separate duty from lab budgets and is not discharged by them |
| 20 | Performance, backend and algorithmic | code review | judgment | capacity and growth half stands unowned with row 18's disposition |
| 21 | Test assertion strength | code review | measurement | mutation score where a mutation instrument stands; coverage is never detection evidence |
| 22 | Test design (hermetic, deterministic, sized) | code review | measurement + judgment | flakiness and size measures where the harness carries them |
| 23 | Reliability and operability of a change | unowned | judgment | disposition: ISO 25010 Reliability; no step in the current programme claims it — named for a future operability commission |
| 24 | Observability of the built system | unowned | judgment | disposition: as row 23; absence is invisible until an incident |
| 25 | API and contract compatibility | instruments | mechanical | contract-diff instruments; the owning skill states the delegation |
| 26 | Data quality and provenance | critic (data census module) for rendered data; unowned for pipeline data | measurement | disposition: the pipeline slice (DAMA dimensions) stands unowned until a data programme commissions it |
| 27 | Documentation truth | code review for per-change docs; meta for programme claims | judgment | lint instruments cover prose only, never truth |
| 28 | Internationalisation readiness | critic (hostile-data leg) in part | mechanical + judgment | disposition: the growth stress stands; extraction and pseudo-localisation instruments are unowned until a programme ships a second locale |
| 29 | Visual regression against a baseline | instruments | measurement | diff tools detect change, never correctness; the critic consumes their output |
| 30 | Rendered-asset and model fidelity | critic (fidelity module) | judgment | declared fidelity per gate, proof-shaped evidence; no external instrument owns this class |
| 31 | Interaction and UX states | critic | judgment | Review journeys and the state census |
| 32 | Compatibility and portability | critic in part (widths, themes, appearances) | measurement | remainder unowned with row 18's disposition |
| 33 | Maintainability and complexity | code review | measurement + judgment | complexity and duplication measures instrument-fed |
| 34 | Style and formatting | instruments | mechanical | formatters decide it entire |
| 35 | Licensing of dependencies and assets | instruments for identification | mechanical | policy judgment unowned; disposition: identification is instrument-owned, licence policy is an owner determination when it first binds |
| 36 | Configuration, IaC, and CI review | instruments | mechanical | config scanners |
| 37 | Migration and data-loss review | code review | judgment | rollback and irreversibility leg |
| 38 | Safety (harm, fail-safe behaviour) | unowned | judgment | disposition: ISO 25010:2023's ninth characteristic; applicability is programme-declared, and the cell stands named so a programme that needs it finds the gap priced, not hidden |
| 39 | Claim-enumeration completeness — the audit's own coverage of the claims it judges | meta_analysis (core, open-claims rule) | judgment | the family's self-referential row: an enumeration bounded by the surfaces it searched, with unreachable classes recorded as enumeration gaps on the register's face |
| 40 | Component-form coverage — the converged forms, dimensions, and defaults a review judges components against | critic (reference corpus) | mechanical + judgment | the corpus modules carry the families the research programme priced; a family with no entry is a reference gap recorded by the run, and the tolerance-display cell stands as the corpus's named unresearched cell |
| 41 | Distinctiveness — the unexamined default, identity layers over converged forms | critic (distinctiveness module) | mechanical + judgment | default-equality and tell-stacking are mechanical; identity coherence and motivated departure are judgment, per the module's split |
| 42 | Correction of graded findings — the loop from register row to closed-verified fix | correction_loop | mechanical + judgment | the family's downstream act: the review skills find and grade, this skill corrects and closes; its closure rule (verifier, never fixer) is the independence rule of rows 1–41 applied to their findings |
| 43 | Whole-domain pillar coverage — cross-cutting capabilities and cross-lane seams across a multi-module specification | pillar_breadth_audit | judgment | the family's macro-cadence act: the pillar inventory is seeded from external taxonomies before the spec's own index is read, every pillar graded present, stub, absent, incompatible, or unverified, and seams checked from both directions; runs decoupled from the fast loops' convergence throttling |
| 44 | Independent falsification and promotion gating — a clean-context pass that re-attacks previously closed work and rules on a baseline's promotion | adversarial_challenger | mechanical + judgment | the family's gate act: independence recorded on the verdict artifact, executed evidence behind every executable-class claim, a falsification probe against closed work each cycle, and a verdict that reads the correction register's weighted health and divergence state rather than raw closure counts |
| 45 | Whole-component gap detection — missing components, hard-cliff dependencies, open loops, unbranched counterfactuals, derived drift, and uncovered requirements in a system or specification, graded against an external baseline | component_gap_detection | judgment | the deliverable is the Gap Ledger; detection only — the ledger hands to the remediation workflow, and no row's status ever reads fixed inside this skill |
| 46 | Miss-to-rule conversion — an external catch the owning pass missed, converted into a durable detector rule seeded into the baseline the next pass reads from | component_gap_detection | mechanical + judgment | the family's one conversion act: the rule takes the three-part form (condition, test question, expected evidence); pillar_breadth_audit applies it to its pillar inventory by pointer and keeps its own grading-gap recording |
| 47 | Recurring autonomous improvement — multi-round loops that dispatch work, verify closures independently, amend their own rules under declared triggers, and promote immutable baseline checkpoints | autonomous_improvement_loop | mechanical + judgment | the family's loop act: a coverage and dispatch grid with anti-starvation rotation, two-track convergence with anti-self-grading state flips, the closed-loop amendment gate (a triggered miss becomes a structural amendment replayed against the accumulated regression set, never a passive report, and the loop never amends its own gate or governance), the anti-no-op proof-of-work ledger, and batched blind-audit promotion trains whose checkpoints record their provenance; every cadence, bound, and threshold resolves from the consuming project's instance_extension declarations |
| 48 | Creative narrative quality — voice, subtext, emotional and moral stakes, canon parity, environmental storytelling, and ending weight in narrative artifacts | creative_narrative_critic | mechanical + judgment | the family's creative gate: an independent clean-context pass issuing separate schema and creative verdicts over finished narrative artifacts, with closed gate and failure-code vocabularies; the design rules it verifies live in narrative_architecture, and narrative canon parity (its NC-02) has its single home here |
| 49 | Draft-residue and prose-sanity hygiene of living specifications — scratchpad debris, unresolved placeholders, vague quantifiers on load-bearing constants, sentinel and numbering defects | spec_governance_and_hygiene (hygiene checklist module) | mechanical | the scan list stands in the skill's `checklists.md` and runs as its Procedure step 8; replaced terminology carries its replacement marker, and the banned-separator set is instance-declared |

Maintenance: a landing that changes a row's owner updates this census in the same act. A new duty class discovered by any run is added as a row — owned or unowned — in the act that reports it.
