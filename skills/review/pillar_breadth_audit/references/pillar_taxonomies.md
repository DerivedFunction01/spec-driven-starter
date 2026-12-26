# Generic Cross-Domain Pillar Taxonomies

Use this checklist during Step 1 of `pillar_breadth_audit` to seed an external, domain-agnostic inventory of cross-cutting pillars before reading the audited specification's own table of contents. Select every universal axis and domain pack that matches the system under review, refine with domain-specific reference expectations, and explicitly record any excluded axis with its rationale.

## Universal cross-cutting axes

- **Lifecycle and state transitions:** creation, activation, suspension, recovery, deprecation, archival, and permanent deletion across all owning modules.
- **Identity, addressing, and naming:** canonical identifiers, versioning, namespace isolation, collision handling, and reference stability across boundaries.
- **Permissions, trust boundaries, and authority:** read, write, approve, override, and audit permissions, least-privilege boundaries, and delegation rules.
- **Resource accounting and limits:** budgets, quotas, capacities, time horizons, degradation curves, contention resolution, and exhaustion behavior.
- **Observability, diagnostics, and feedback:** telemetry, logging, provenance traces, pre-failure warnings, error surfacing, and operator-facing or user-facing feedback.
- **Failure modes, fallback, and resilience:** partial outage handling, retry boundaries, acknowledgment semantics, idempotency, rollback, safe defaults, and graceful degradation.
- **Data and schema evolution:** backward compatibility, migrations, deprecation windows, serialization contracts, and single-source-of-truth ownership.
- **Onboarding, discoverability, and mental models:** how a first-time user, operator, or contributor learns core concepts, controls, invariants, and recovery steps.
- **Accessibility, localization, and inclusivity:** input/output flexibility, readable contracts, cultural or regional assumptions, and degraded-capability support.
- **Verification and testability:** deterministic replay, fixture support, invariant assertions, acceptance criteria, and observable proof paths.

## Domain pack: Games and simulations

- **Core loop and pacing rhythm:** macro progression, micro interaction loops, downtime, tension release, and endgame or steady-state closure.
- **Economy and resource sinks:** sources, transforms, faucets, sinks, inflation bounds, trade rules, and scarcity recovery paths.
- **Spatial, temporal, and physical coherence:** movement, collision, timekeeping, simulation tick determinism, persistence across zone transitions, and save/load parity.
- **Agency, feedback, and affordances:** clear state legibility, reversible versus irreversible actions, causal consequence propagation, and failure-state recovery.
- **AI, ecology, and world reactivity:** autonomous actor incentives, scheduling, memory persistence, faction or system response, and off-screen simulation bounds.
- **Content scaling and extensibility:** modular data definitions, authoring validation, difficulty or complexity ramps, and regression safety across content additions.

## Domain pack: Web platforms, software applications, and APIs

- **Contract and interface boundaries:** API versioning, request/response validation, error envelopes, pagination, rate limiting, and client/server ownership separation.
- **Authentication, authorization, and tenancy:** session lifecycle, token revocation, role matrices, tenant isolation, and secret management.
- **Consistency, concurrency, and durability:** transaction scopes, idempotency keys, optimistic/pessimistic locking, cache invalidation, and backup/restore drills.
- **Security and privacy baseline:** input sanitization, audit trails, data retention and deletion, encryption boundaries, and abuse mitigation.
- **Operations and deployment:** configuration seams, environment parity, zero-downtime migrations, rollback triggers, health probes, and incident runbooks.
- **User experience continuity:** empty states, loading and error states, offline or flaky-network behavior, undo/redo, and responsive layout integrity.

## Domain pack: Hardware, embedded, and engineering systems

- **Power, thermal, and environmental envelopes:** nominal and peak budgets, derating curves, sleep/wake transitions, thermal throttling, and operating extremes.
- **Physical interfaces and mechanical tolerances:** connectors, clearances, mounting, ingress protection, vibration/shock limits, and field replaceability.
- **Timing, determinism, and safety interlocks:** real-time deadlines, watchdog recovery, fail-safe states, hardware/software interlocks, and emergency shutdown.
- **Diagnostics, calibration, and self-test:** power-on self-test, sensor drift compensation, fault isolation codes, and field servicing procedures.
- **Lifecycle, reliability, and wear-out:** duty-cycle life, consumables, maintenance intervals, spare-parts compatibility, and end-of-life decommissioning.
- **Manufacturing, compliance, and supply chain:** bill-of-materials traceability, second-source substitutability, regulatory standards, and end-of-line test fixtures.

## Domain pack: Operations, workflows, and human processes

- **Roles, handoffs, and escalation paths:** clear ownership at each boundary, backup coverage, conflict resolution, approval authority, and escalation triggers.
- **Intake, triage, and queue hygiene:** entry criteria, deduplication, prioritization rules, latency expectations, and backlog-review cadences.
- **Exceptions, overrides, and auditability:** documented waiver procedures, time-bounded exceptions, rationale recording, and periodic revisit obligations.
- **Continuity, turnover, and onboarding:** runbooks, cross-training, handoff artifacts, single-point-of-expertise mitigation, and knowledge archival.
- **Feedback loops and continuous improvement:** post-incident learning, root-cause classification, metric-gaming safeguards, and policy revision workflows.
- **Compliance and external dependencies:** external service commitments, legal or regulatory checkpoints, privacy obligations, and change-notification paths.

## Domain pack: Research programs and content systems

- **Framing, scope, and falsifiability:** explicit hypotheses or editorial mandates, inclusion/exclusion boundaries, and disconfirmation criteria.
- **Evidence tiers and provenance:** separation of primary data, secondary synthesis, and interpretation, with durable citations independent of summary prose.
- **Sampling bias and coverage balance:** active checks against monoculture sources, survivorship bias, cherry-picking, and underrepresented edge cases.
- **Editorial or peer-review independence:** separation between authoring, review, and sign-off, with conflict-of-interest disclosure.
- **Versioning, corrections, and retraction:** immutable snapshots, transparent correction propagation, and handling of superseded claims.
- **Audience usability and discoverability:** information architecture, glossary alignment, navigation aids, and accessible summaries for non-specialist readers.
