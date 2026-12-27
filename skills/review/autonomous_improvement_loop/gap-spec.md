# Autonomous Improvement Loop: gap specification method

The method a round uses to pin down the spec for a gap or a refinement, under the governing rules in `SKILL.md`. A gap spec is the record that states what is missing or what should change, what evidence prices that statement, and where the resulting bar lands. Specs derived without this method, from the nearest skill or an unpriced external claim, do not bind a round.

## Question routing

Route each question to the skill that owns its verdict; a spec that answers a question from the wrong home is re-derived, not patched.

- Whether a required component exists at all, a dependency ends in a hard cliff, a loop stands open, a counterfactual stands unbranched, or a requirement stands uncovered: `component_gap_detection`, whose Gap Ledger carries the finding.
- Whether a whole domain pillar stands covered across lanes, and whether the seams between lanes agree from both directions: `pillar_breadth_audit`.
- Whether a claim, a closure, or a baseline survives independent falsification: `adversarial_challenger`, whose verdict governs the challenge; citation standing inside a challenged claim routes through it to `source_verification`.
- Whether a cited source stands, what it actually supports, and whether a claim's citation is traceable to it: `source_verification`.
- Whether a constant, an enumeration, or a rule is single-homed, whether drift has entered between copies, and whether an addendum should fold into its baseline: `spec_governance_and_hygiene`.
- How a priced finding is corrected, verified, and closed, and what the register's accounting reads: `correction_loop`, which carries the resulting rows.
- What a programme's own bounds, thresholds, and declared values are, and in what form they are declared: `instance_extension`, at the programme's instance root.
- How the loop's own rounds, amendments, and promotions are judged: this skill, under its governing rules and `checklists.md`.

## Internal evidence first

Read the programme's own record before any external claim is priced, in this order, and record what each home held:

1. The programme's registers and open rows, including the contradiction and recurrence signals standing on them.
2. The loop's own records: the round ledger, the tried ledger with its lineage, and the accumulated regression set with its failure entries.
3. The programme's instance specifications and their derived views, read in their computed states.
4. Prior specimens: landed audit verdicts, promoted checkpoints, and the programme's own earlier gap specs on the same subject.
5. The core texts themselves: the owning skill's rules, checklists, and reference modules.

Source rotation stands counted on the same record: the distinct internal sources a round's outputs and inputs drew from, read against the trailing window. A narrowing source pool stands recorded as a finding on the spec, never absorbed as coverage.

Internal silence is a searched result, not a recollection: a home counts as silent only when it was read for this question and held no standing answer. A spec that reaches outside before the internal homes stand read fails the method, whatever its conclusion.

## External research: entry and sources

External research enters only where the internal corpus is silent on the question, or where an internal answer stands contradicted by a priced specimen and the contradiction must be resolved. It never enters to decorate a spec the internal record already prices.

A source counts when it is read at its origin and carries a retrievable pointer. Source classes, in the order they are priced:

- The owning standards, specifications, and design systems for the domain the gap stands in.
- Primary material from the practice that owns the form: the framework's or system's own documentation, papers, and records.
- Independent commentary and secondary analysis, priced last and never as the sole support for a general bar.

A claim no source class supports is the spec author's judgment and stands recorded as judgment, never dressed as research.

## Candidate bars and specimen pricing

A researched bar enters as a candidate corpus default, never as a fact the round asserts. Before a candidate binds:

- It is priced against an internal specimen: applied to a standing case from the programme's own record, with the outcomes under the candidate and under the standing bar compared, and the agreement or divergence recorded on the spec.
- A candidate the specimen contradicts is rejected or restated to the scope the specimen supports; the restatement is the spec's, and the specimen's divergence stays on the record.
- A candidate with no internal specimen to price against does not bind: it stands recorded as an unpriced candidate with the specimen it needs named, and the gap routes onward without it.
- A programme may restate a candidate in its instance declarations; the restatement replaces the candidate for that programme entire, and the core keeps the candidate form only.

Where a candidate lands follows its kind: a general, constants-free bar lands in the owning core text, checklist, or executable gate; a programme-specific ruling lands as an instance declaration; an executable check lands in a gate or validator. A bar recorded only in the gap spec has not landed.

## The gap spec record

Every gap or refinement a round specs stands as a record carrying: the question, in one statement; the routed question owner; the internal evidence read, by home, with what each held; the external sources priced, by class and pointer, or the record that none entered; the candidate bar where one stands; the specimen pricing and its outcome; the decision (adopted as a core bar, restated by the instance, routed to its owning skill, or rejected with its ground); the landing home; and the verification that will read the landed bar. A spec missing its routing or its evidence order does not stand, and a round that acts on it records the act unexercised under `checklists.md`.
