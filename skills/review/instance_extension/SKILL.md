---
name: instance_extension
description: Extend a synced skill core with project-specific declarations in a uniform form: one JSON spec per project and skill, sentinel-anchored entries with a basis, a composed reading at the point of use, and computed extension states (current, redundant, overridden, orphaned) from a checker, so a core sync updates the core while extensions stand alone, visible, and priced for retirement.
---

# Instance Extension

Use this skill when a project adopts or extends a synced skill core with declarations of its own (values the core names as programme-declared, checks the core does not carry, restated bars, client preferences), and when a core change lands against standing extensions and someone must know which entries still stand. The skill carries the form only: the declaration shape, the location and registry rule, the composition rule, the four states and their cures, the checker's contract, and the bundle-channel application for projects that are not sync carriers. The extensions themselves are programme records and never land in the starter.

Do not use it to change a core (the owning skill's own revision carries that), to record a one-off decision with no standing declaration behind it (the programme's decision record carries that), or to hold project content inside a skill (skill_authoring's form bars project specifics from skills outright).

For recurring autonomous loops governed by `autonomous_improvement_loop`, programmes supply all operational `declared_bounds` (tick cadence, forced-gate interval, starvation age bounds, rule amendment strike thresholds, plateau threshold, specialist panel count, blocking-severity gate definitions, and snapshot identifier format) as `declare` entries in their instance root rather than inside the core skill.

## Governing rules

- Temporal contract: continuous. The checker's coverage is the whole set: every entry in every spec a target carries is enumerated and assigned its computed state on every run. Work on one entry is bounded: an entry whose cure cannot complete inside the pass that surfaced it is carried as a named open item in the programme's record, with its state and its owner, and the pass moves to the rest of the set.
- **One spec per project and skill.** The extension spec is a JSON file named `<skill>.json`, holding an array of entries. It lives outside the synced skill tree, under the project's instance root: `<instance_root>/<skill>.json`. The instance root is declared per target in the sync registry (the optional `instance_root` field); tooling enumerates a project's extensions from the registry, never by searching the tree. No extension path ever appears in the skill catalogue, so a sync can neither copy nor overwrite an extension.

- **An entry carries exactly seven fields.** `anchor` (the core anchor: the module file, and the item the entry attaches to, named by the item's stable identifier), `sentinel` (the literal identifier token the checker resolves in the core at that anchor; detection is sentinel matching, never prose parsing), `kind` (one of the closed set below), `summary` (one line, mandatory: what the checker surfaces in its lists and the rendered view; a summary restating the anchor and kind is a defect of the entry), `value` (the declared value or the added rule, stated once), `basis` (the pointer the entry stands on: an owner ruling, a client pick, or programme evidence, each with its record location), and `against` (the content hash of the core item at the anchor when the entry was written, or the starter commit carrying it).

- **The kind set is closed.** `new-item` (an item the core does not carry, standing as its own check, block, or rule), `revise-item` (replaces an existing core item's bar or text for this project, including restating a bar where the core allows restatement), `augment-item` (adds a condition, row, or clause to an existing core item without replacing it), `declare` (supplies a value the core names as programme-declared: a scale, a cadence, a weight set, a bound, a count), `preference` (a client-preference record entry, with its precedence position carried in the value).

- **No basis, no standing; no anchor, no entry.** An entry without a basis is an opinion and takes no standing. An entry whose anchor does not resolve in the current core is not an entry that grades anything; it stands orphaned until re-anchored or retired.

- **Composition: declare, add, tighten; never relax.** The instance may declare a value the core leaves open, add items, and tighten a bar. It never relaxes a core bar, an evidence rule, or a verdict vocabulary. Where an entry and the core conflict outside the declared slots, the core governs and the entry's state is overridden.

- **The per-entry effort bound is a required declaration.** The slot's sentinel is `per-entry-effort-bound`. A skill core names the slot required by carrying the sentinel in the passage that names the slot; this core names it required, for specs written against this skill. A programme's spec written against a skill whose core names the slot required carries a `declare` entry against the sentinel, anchored at the naming passage, stating the bound on the effort one entry's cure may consume, as a count of passes or a duration in the programme's own unit. Work on an entry that reaches the bound stops on that entry: the entry is carried as a named open item with its state and owner, or the overrun stands as a priced exception in the programme's correction register under `correction_loop`'s exception form. A spec carrying no entry against the sentinel has declared no bound, and the checker surfaces the absence as a finding (the checker's contract, below).

- **State is computed, never stored.** An entry carries no state field. The checker assigns one of four states (current, redundant, overridden, orphaned) into its output and the derived view on every run. A stored state rots against the next core change; the spec stays a pure declaration.
- **A change of state fires the propagation act.** When a core sync lands, a corpus is re-pinned, or a vocabulary value is superseded, the change is not complete at the object it touched: the act enumerates everything stamped against the old state and records each as re-derived, stale, or retired. For instance entries the enumeration is the checker's run against the new core, its computed states the record; for the join discipline in `spec_governance_and_hygiene`'s contracts module, those computed states are the `stamped-against` joins' check state of record, and this act and the join outbox are one firing with one record. For claims and prices stamped against the old state in other registers (saturation and exhaustion claims, completeness-map rows citing the old corpus, prices computed against the old set), the owning register's keeper performs the same enumeration in that register's form, inside the same consolidation act that carried the change. A claim left stamped against a superseded state with no recorded disposition stands as stale on its register's face, never as silently current.

- **The derived view is generated, never authored.** Per project and skill, the checker renders `<skill>.extensions.md` beside the spec, listing every entry's summary, kind, anchor, and computed state, with candidate core matches for the judgment states. The view is what humans read. A hand edit to the view is a defect, cured by regenerating; the JSON spec is the only authored surface.

- **Reading is composition at the point of use.** A reader composes core + extension where the work happens: the core as synced, then the extension file for that project and skill; `declare` entries fill the core's named slots, item entries append or restate their checks, `preference` entries supply the bar where they stand. No tool merges core and extension into one file.

- **Sync never touches an extension.** A sync copies catalogued core files only. For a target with an instance root, a sync run executes the instance check after the copy and appends its summary and any non-current entries to the run's report: surfaced, never merged, never blocking the copy, and never a refusal ground for the dirty guard, whose scope stays exactly the catalogued destinations.

- **Non-carriers take the form by bundle.** A project that is not a sync carrier holds its extension specs in the same form at its own root; the check runs against the bundle copy at intake, and the states are reported to the programme. The form does not change with the channel.

## The checker's contract

The checker is `tools/instance_check.py` in the starter, run as `python3 tools/instance_check.py --target <name>` (registry and core taken from the registry's `canonical_root`; `--no-write-views` suppresses view regeneration). Its mechanics are fixed here so any implementation grades alike:

- The anchored item block is the run of consecutive non-blank lines containing the sentinel's first occurrence in the anchor's module file. The block hash is the SHA-256 of that block, lines stripped of trailing whitespace, joined by single newlines. An entry's `against` stamp is that hash at writing time.
- Anchor resolution: the module file exists in the canonical core and the sentinel occurs in it. Unresolvable anchor: the entry is **orphaned**.
- `new-item`: the sentinel resolves in the core → **redundant** (the core now carries the item); it does not → **current**.
- `revise-item`, `augment-item`, `preference`: block hash equals the `against` stamp → **current**; the hash differs → **overridden** (the core moved under the entry; the view lists candidate matches so the grader can tell a rename from a contradiction, and the entry is re-based or retired, never silently trusted).
- `declare`: block hash equals the stamp → **current**; the hash differs and the entry's value now stands in the block as the core's own statement → **redundant**; the hash differs otherwise → **overridden**.
- Required declarations: the checker carries a table of (skill, sentinel) pairs a target's spec must declare, initially (`instance_extension`, `per-entry-effort-bound`). A spec for a listed skill carrying no `declare` entry against the pair's sentinel emits an absence finding on the check's record, listed with the spec's problems as `missing-declaration`. An exhaustive check over a target whose programme has declared no bound surfaces the absence as that finding, never as silent absorption.
- The checker prints, per skill, `<target> <skill>: N current, N redundant, N overridden, N orphaned`, lists every non-current entry with its anchor and candidate matches, and regenerates the derived views. It proves text movement, not meaning: a state resting on a candidate match is the grader's call to confirm in the programme's record, never written back into the spec.

## Procedure

- Rotation: every check enumerates every entry in every spec the target carries and assigns each its computed state; after a core sync lands on the target, the appended instance summary is read and step 4 worked for anything non-current before the next grading run prices the project against a moved core.
- Stopping: work on one entry ends when its state is cured, or when the entry is carried as a named open item in the programme's record with its owner named; the pass then moves to the rest of the set.

1. **Adopt.** Declare the project's `instance_root` in the sync registry and create the root. Nothing else about the target's sync entry changes.
2. **Declare.** For each standing declaration, write one entry in `<instance_root>/<skill>.json`: resolve the anchor in the current core, take the sentinel from the core item's own identifier, stamp `against` with the block hash (the checker prints it for a named anchor on request), state the value once, and cite the basis with its record location. A declaration that cannot name its basis is not written.
3. **Check.** Run the checker for the target. Read the summary and the derived view; every entry stands in one of the four states, in the open.
4. **Cure the states.** Redundant: delete the entry; the view's state line is the evidence the deletion is safe, and the core now carries the item for every project. Overridden: re-base the entry on a new basis against the current core, or retire it; an overridden entry grades nothing while it stands. Orphaned: re-anchor to the item's new home or retire the entry. Current: no act.
5. **Compose at use.** Any run that grades, reviews, or decides under the core for this project reads the extension file after the core and applies the composition rule; a run that cannot find the extension file for a project known to hold one says so on its record rather than grading the bare core in silence.
6. **Ride the sync.** After a core sync lands on the target, read the appended instance summary in the sync report and work step 4 for anything non-current before the next grading run prices the project against a moved core.
7. **Bundle channel.** For a non-carrier project, run the same checker against the bundle copy at intake and report the states to the programme; the cure acts are the programme's, in its own record.

## Verification

- Every extension spec parses, every entry carries exactly the seven fields with a kind from the closed set, and every anchor resolves or stands orphaned on the view; no entry carries a state field.
- A checker run over a target with no extensions reports none, and a run over fixture projects (fictional only) reproduces one entry in each of the four states.
- The derived view regenerates byte-identically over unchanged inputs, and differs from the spec in no entry's summary, kind, or anchor.
- A sync run over a target with an instance root appends the instance summary and leaves every extension file byte-untouched; an extension file is never a sync destination, proven by fixture.
- At a migration's landing, the checker summary shows zero orphaned, and every redundant or overridden entry is cured in the migration or carried as a named open item in the programme's record.

## Anti-patterns

- Storing a state, a last-checked stamp, or a verdict inside the spec: the spec is a declaration; everything derived belongs to the checker and the view.
- Hand-editing the derived view, or quoting the view after the core moved without re-running the checker.
- Detecting absorption or contradiction by prose similarity: sentinel and hash are the mechanics; judgment enters through the candidate list, in the open.
- An extension that relaxes a core bar, renames a verdict, or waives an evidence rule: outside the declared slots the core governs, and the entry is overridden on its face.
- Registering an extension file in the skill catalogue, or placing the instance root inside the synced skill tree: the sync must stay blind to extensions by construction, not by care.
- Merging core and extension into one composed file "for convenience": the composed reading is an act at the point of use, and a merged file is a fork of the core that the next sync silently strands.
- An entry whose summary restates its anchor and kind, whose value paraphrases the core instead of declaring the project's own position, or whose basis names a person instead of a record.
