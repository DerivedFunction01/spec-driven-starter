# Pillar Breadth Audit

## Purpose and when to use

Use this skill to detect **missing, stubbed, or incompatible whole-domain pillars** and **broken cross-lane integration seams** across a multi-module specification. Disjoint module reviews and convergence throttling excel at driving local defect queues toward zero, yet leave a structural blind spot: every individual lane can appear clean and converged while foundational capabilities spanning multiple modules remain absent, unowned, or contradictory.

Trigger this skill when any of these conditions hold:

- A multi-module specification approaches a milestone gate, version promotion, or external handoff.
- Disjoint lane reviews report low churn and strong convergence, yet stakeholders suspect whole categories of expected system behavior are missing.
- Reference rotation samples only isolated seeds with tight per-cycle limits, leaving baseline domain pillars unaudited.
- A new target domain, operating regime, platform boundary, or major subsystem is added to an existing specification.

Route adjacent duties to their owning sibling skills:

- Row-by-row intake, triage, fixing, independent verification, and closure of an existing defect register: `correction_loop`.
- Mechanical conservation, lifespan, closed-loop recovery, and counterfactual tests on individual components: `component_gap_detection`.
- Open-ended exploration runs across a corpus or external field: `deep_research`.
- Auditing a programme's own claims of exhaustion, diminishing returns, or grading integrity: `meta_analysis`.
- Deep relational mechanism extraction and tradeoff comparison from three or more specific reference works: `structural_reference_extraction`.
- Single-module code quality, static analysis, and security checklists: `code_quality_review`.
- Visual, layout, and interface polish critiques: `harsh_ui_critic`.

## Governing rules

- Temporal contract: continuous.
- **Breadth over depth, read-only pass.** Inspect the complete cross-cutting domain surface without editing specification modules or drilling into line-level bug fixes. Combining macro discovery with local remediation anchors the auditor to existing text and conceals omitted pillars.
- **Seed expectations externally before reading module indexes.** Assemble the domain pillar inventory from `references/pillar_taxonomies.md`, quality-attribute scenarios, and declared domain references before reading the specification's own table of contents. An absent pillar never flags itself inside a document that omits it.
- **Require cross-cutting scope.** Focus on pillars that span multiple modules or ownership lanes (for example, three or more lanes in a large specification, configurable to system scale). Single-module omissions belong in `component_gap_detection` or module-level review.
- **Inspect seams from both directions.** Read adjacent module inclusions, exclusions, and shared assumptions side by side. Individually disciplined packages routinely fail at their shared boundary when both exclude the same tie-in or assume incompatible ownership models.
- **Decouple breadth cadence from convergence throttling.** Execute Pillar Breadth Audits on a slower macro cadence independent of high-frequency defect-closure loops, queue-size targets, or arrival-rate throttles. Divergent coverage discovery and convergent queue stabilization serve opposite goals; forcing breadth discovery under fast-loop throttling guarantees blind spots persist whenever local queues are busy.
- **Keep exploration depth configurable.** This audit classifies coverage and routes gaps; it does not author deep subsystem specifications inline. Route unresolved, high-coupling gaps to a dedicated study with a team-configured depth budget.
- **Anchor every grade to explicit evidence.** Cite the exact module, section, schema, or contract inspected for each grade. Any pillar touching an unreachable or uninspected module is graded `UNVERIFIED` and listed as an enumeration gap, never assumed present.
- **Disclose audit independence.** State on the report header whether the auditor authored any audited module. A pass performed by an author of the audited specification must be marked `SELF_CHECK` rather than `INDEPENDENT`.
- **External catches convert under the family's conversion act, into the taxonomy file.** External catches convert into durable detector rules under `component_gap_detection`'s miss-to-rule conversion, applied to this audit's pillar inventory; a catch the inventory would have produced is recorded in this pass as a grading gap against its pillar. The conversion's durable home is the taxonomy file itself (`references/pillar_taxonomies.md`): a converted catch amends the taxonomy in the starter (a new axis, or an existing axis extended) and syncs down with the skill, so the next pass's Step 1 seeds from the converted inventory rather than re-deriving it from the pass's own artifacts.

## Procedure

- Rotation: every pass grades every pillar in the inventory across every lane in its expected footprint, and the audit recurs on its own macro cadence, decoupled from fast-loop convergence throttling; no rotation substitutes for the full sweep.
- Stopping: the audit classifies and routes; depth work on one gap leaves the pass with a declared depth budget to a dedicated study instead of absorbing the pass.

Run all six steps in order. Each step specifies its input, its act, and the output that proves completion.

### Step 1: Build the Domain Pillar Inventory

- **Input:** The system's stated domain and operating regime, the full list of specification modules or ownership lanes, declared reference seeds, and the cross-domain checklist in `references/pillar_taxonomies.md`.
- **Act:** Select every relevant universal axis and domain pack before opening individual module indexes. Instantiate concrete cross-cutting pillars with: a stable identifier, a plain one-sentence capability or quality-attribute definition (including trigger and expected response where helpful), the expected lanes it spans, and the domain expectation implying it. Record any explicitly excluded pillar along with the owner's stated exclusion rationale.
- **Output:** A pre-populated Pillar Inventory listing every expected cross-cutting pillar, its target lane footprint, and all explicit scope exclusions.

### Step 2: Grade Coverage Across the Full Surface

- **Input:** The Pillar Inventory from Step 1 and the complete readable set of specification modules, schemas, and interface contracts.
- **Act:** Inspect every pillar across every lane in its expected footprint. Assign exactly one coverage grade from the closed set below:
  - `PRESENT`: Authoritative contracts, data or state models, failure behavior, and ownership are specified consistently across every lane the pillar spans.
  - `STUB`: The pillar is named, sketched, or partially defined in one or more lanes, but lacks concrete contracts, boundary rules, or cross-lane integration.
  - `ABSENT`: No authoritative specification exists for the pillar despite being implied by the domain inventory and not explicitly excluded.
  - `INCOMPATIBLE`: Two or more lanes specify conflicting assumptions, types, units, invariants, timing models, or lifecycle rules for the same pillar.
  - `UNVERIFIED`: One or more required lanes were inaccessible or could not be inspected during this pass.
- **Output:** A graded Pillar Coverage Matrix pairing each pillar ID with its grade, expected lanes, found lanes, missing lanes, and exact evidence pointers.

### Step 3: Execute Cross-Lane Seam Checks

- **Input:** The graded Pillar Coverage Matrix from Step 2 and the shared contracts or handoff boundaries linking adjacent lanes.
- **Act:** For every pillar graded `PRESENT`, `STUB`, or `INCOMPATIBLE`, walk every shared boundary between lanes it touches from both directions. Classify each seam pattern (for example, shared kernel, upstream/downstream contract, translation layer, or intentionally separate) and verify four properties:
  - **Terminology and type parity:** Do adjacent lanes use compatible identifiers, units, enumerations, and semantics for the shared concept?
  - **Producer and consumer alignment:** Does every output, event, command, or acknowledgment emitted upstream match what downstream lanes consume, with no unowned tie-in omitted by both sides?
  - **Single authoritative owner:** Does exactly one lane own authoritative mutations or policy decisions for each shared concern, with no duplicate writers or unowned gaps?
  - **Degraded and failure continuity:** When one lane enters an empty, blocked, timeout, or degraded state, do coupled lanes specify compatible fallback, retry, or safe-stop behavior?
- **Output:** A Cross-Lane Seam Log recording every inspected boundary, its integration pattern, verified seams, and concrete seam defects.

### Step 4: Enforce Anti-Throttling Separation

- **Input:** The team's existing review cadence, queue-stability controls, and the Pillar Coverage Matrix plus Cross-Lane Seam Log.
- **Act:** Verify that this audit executes on its own macro cadence (such as once per milestone, phase boundary, release candidate, or slow periodic sweep) separate from fast-loop convergence review and defect-closure quotas. Do not drop, truncate, cap, or downgrade `ABSENT`, `INCOMPATIBLE`, or seam findings to satisfy fast-loop queue-length targets, reopen-rate metrics, or per-cycle sampling limits. Store macro breadth findings in a separate breadth register so local convergence dashboards stay legible without masking domain-level gaps.
- **Output:** An anti-throttling attestation naming the macro cadence tier, confirming zero suppression of findings by fast-loop throttles, and confirming separate register placement.

### Step 5: Convert External Catches into Detector Rules

- **Input:** External review catches, incident records, and postmortem misses received since the last pass, each checked against the current Pillar Inventory and seam checks.
- **Act:** For every catch the existing inventory would not have produced, the catch converts under `component_gap_detection`'s miss-to-rule conversion, applied to this audit's pillar inventory, and the converted rule lands in the taxonomy file (`references/pillar_taxonomies.md`) as an amendment to the starter copy, synced down with the skill in the same act. A catch the inventory would have produced is evidence the grading or the seams missed it, and is recorded as such against the relevant pillar.
- **Output:** The conversion list: each catch, whether the inventory already covered it, and the detector rule added (with its taxonomy landing) or the grading gap recorded.

### Step 6: Route Findings to Backlog vs. Depth-N Study

- **Input:** All `ABSENT`, `STUB`, `INCOMPATIBLE`, and `UNVERIFIED` pillars plus broken cross-lane seams from Steps 2 and 3.
- **Act:** Assign every non-`PRESENT` finding to exactly one downstream route:
  - **BACKLOG:** Well-scoped missing contracts, missing trace links, or contained seam mismatches whose expected behavior is already clear. Hand off to `correction_loop` once accepted into the active register, or to `component_gap_detection` when component-level conservation, lifespan, or counterfactual checks are needed.
  - **DEPTH_N_STUDY:** High-coupling, ambiguous, or architectural gaps (especially `ABSENT` or `INCOMPATIBLE` pillars spanning many lanes) where multiple viable designs or major tradeoffs exist. Attach a configurable study depth budget `N` chosen by the owning team, and recommend `structural_reference_extraction` first when diverse external mechanisms should be surveyed before authoring.
  - **SCOPE_EXCLUSION:** Pillars intentionally outside the project boundary, routed for a formal owner exclusion ruling so subsequent breadth sweeps do not re-flag them.
  - **ACCESS_FOLLOW_UP:** `UNVERIFIED` items paired with the exact inaccessible surface required to finish grading.
- **Output:** A Routed Action Register partitioning every non-`PRESENT` item cleanly across the four routes, with zero edits applied to the audited specification.

**The report.** The audit delivers a structured Pillar Breadth Audit Report with these five sections in order:

- **Audit Header:** scope boundary, inspected modules, unreachable modules, audit position (`INDEPENDENT` or `SELF_CHECK`), macro cadence tier, and anti-throttling attestation.
- **Pillar Coverage Summary:** exact counts of `PRESENT`, `STUB`, `ABSENT`, `INCOMPATIBLE`, `UNVERIFIED`, and explicitly excluded pillars. Where the programme declares maturity stages for its pillars, the counts are also split by stage, so a pillar early in declared adoption does not read identically to one stalled at the same grade.
- **Graded Pillar Inventory:** one structured record per pillar containing `id`, `axis`, `grade`, `lanes_expected`, `lanes_found`, `evidence_pointers`, and `gap_summary`.
- **Cross-Lane Seam Findings:** one structured record per broken, conflicting, or unowned seam containing `seam_id`, `pillar_id`, `lanes_involved`, `integration_pattern`, `seam_defect_type`, `evidence_pointers`, and `impact`.
- **Routed Action Register:** every non-`PRESENT` pillar and seam defect assigned to `BACKLOG`, `DEPTH_N_STUDY` (with configurable depth budget and optional prerequisite skill), `SCOPE_EXCLUSION`, or `ACCESS_FOLLOW_UP`, closing with the conversion list from Step 5.

## Verification

- **Mechanical checks:** Every pillar from Step 1 carries exactly one valid grade (`PRESENT`, `STUB`, `ABSENT`, `INCOMPATIBLE`, or `UNVERIFIED`) and a non-empty `evidence_pointers` or unreachable-surface note. Summary counts match the sum of graded pillar records. Every non-`PRESENT` pillar and every seam defect appears in the Routed Action Register. Every external catch supplied to the pass appears in the conversion list, with a detector rule added or a grading gap recorded. Zero audited specification files were modified during the pass.
- **Judgment checks:** An independent reviewer confirms that the Pillar Inventory was seeded from external domain axes rather than existing module headings, that seam checks examined boundaries from both sides, and that no `ABSENT` or `INCOMPATIBLE` finding was omitted or suppressed to preserve fast-loop convergence metrics.
- **Failure conditions:** The audit fails if it returns prose-only observations without a graded Pillar Inventory, skips external domain taxonomy selection, suppresses findings under fast-loop queue throttling, modifies specification files in place, or drops `UNVERIFIED` modules from the denominator.

## Anti-patterns

- Anchoring the Pillar Inventory to the specification's own table of contents, guaranteeing omitted pillars remain invisible.
- Applying fast-loop queue-stability caps or backlog throttles to suppress or defer macro breadth sweeps.
- Treating a near-zero reopen rate in disjoint module reviews as evidence of whole-domain completeness.
- Relying on tight-cap lateral seed rotation alone without auditing baseline cross-cutting pillars.
- Grading a pillar `PRESENT` because one module names it without cross-lane contracts, single ownership, or degraded behavior.
- Checking only one side of a shared boundary and assuming the adjacent module implements the matching tie-in.
- Mixing line-level defect fixing, wording polish, or component conservation math into the breadth audit pass.
- Silently dropping inaccessible or `UNVERIFIED` modules from the coverage summary denominator.
