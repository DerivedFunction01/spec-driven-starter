# Skill Authoring

## 1. When to use this skill

- Use when authoring a new skill, revising an existing one, reviewing a skill change packet, or compacting a skill that has accreted residue.
- Do not use for the content a skill governs: this skill governs the skill file's form, never its subject.
- Do not use for rules landing in spec text that is not a skill (the supervision corpus, the method docs): their applicability determination is `spec_governance_and_hygiene`'s, and the corpus's own front matter carries its declarations.

## Governing rules

- Temporal contract: mixed by part. Authoring or revising one skill is once-and-done per commission, complete at that skill's landing verdict; stewardship of the standing catalog's form is continuous.
- Applicability is determined before a rule is composed: the author states the population the rule binds (the apparatus, domain, or condition a programme must have for the rule to fire) and sets it against the population its home reaches. A rule whose bound population is narrower than its home's carriage stands in that home only under an explicit vacuous-binding declaration naming the apparatus, or it routes to a home whose carriage matches: a skill the matching programmes carry, an instance extension, or the owning programme's own text.

## Procedure

- Determination: before drafting, state the candidate rule's bound population and its home's carriage population; a mismatch resolves by the governing rule's routes before any text is composed.
- Rotation: every catalogued skill stands re-read against the finalized form at its next revision or sync landing, oldest-unrevised first.
- Stopping: a form pass over one skill ends at that skill's verdict and never extends into rewriting a skill no commission has opened.

## 2. The finalized form

A finished skill file contains exactly these components, in this order of reading:

- **Purpose and when to use.** What the skill does and the conditions that call for it, including what it does not cover and which sibling skill takes that work instead: the next user decides from this section alone whether the skill applies.
- **Governing rules.** The standing constraints the work obeys, each stated as a requirement. A rule carries its reason in one line where the reason is load-bearing: where dropping it would let a reader comply with the letter and miss the point. The rules declare the work's temporal contract: once-and-done, continuous, or mixed by part; a continuous part's rules name how the work rotates across its full item set and the per-item stopping rule that ends work on one item, and a contract stated nowhere is a form defect of the skill. The declaration stands as a bullet of the form "Temporal contract: <mode>." with the mode from the closed set.
- **Procedure.** The steps in the order the work runs, each step naming its input, its act, and the output that proves it happened. A once-and-done procedure ends at the step whose output completes the work; a continuous procedure carries its rotation and its per-item stopping rule as steps, so the loop's coverage and its exits are executed, not implied. A continuous or mixed part's rotation and stopping rule stand as bullets headed "Rotation:" and "Stopping:" in this component.
- **Verification.** How the finished work is checked: the measure, the bar, and what a failure looks like. A skill whose result cannot be checked states what judgment substitutes and who carries it.
- **Anti-patterns.** The named failure forms the work must not take, each in one line: the shapes experience has already convicted, stated so the next user recognizes them on sight.

The components are the form; their headings are the skill's own. A heading names its component in the skill's terms: the form binds the components and their reading order, never the heading text.

Every sentence in the file serves the skill's next user performing the work. Content whose reader is the author's past self does not belong, whatever its historical value.

## 3. What never enters a skill

- **Calendar dates.** A skill states the present rule; a date can only age it. Dates as data inside an example or a functional matching string are data, not narration, and stay.
- **Changelogs and delta logs.** No section, appendix, or running note records what the file used to say or when it changed.
- **Superseded rules kept beside their replacements.** The old text is deleted when the new text lands; a file that carries both teaches the reader to pick, and the pick will sometimes be wrong.
- **Provenance tags.** No attribution marker rides on a rule: no Basis tag, no source label, no ruling credit. A rule stands on its statement; its evidence lives outside the file (§4).
- **Restated dynamic facts.** A skill does not restate an enumeration, a count, or a dynamic value whose owner is a module, a register, or a check's output; it names the owner and points. A restatement stands only where its need is stated at the site. A skill's own closed vocabularies, and counts of its own contents, are its own content and stand as such; the defect is carrying another surface's fact where it drifts against its owner.
- **Trial and build narrative.** What was tried, what a specimen showed, and how a build went are the commissioning program's record, not the skill's content.
- **Project- and specimen-specific content.** Named projects, decks, filings, and one-off specimens never appear as examples carrying rules. An example is generic or it is a pointer to the record that holds the specific case.
- **Generic wording over narrow binding.** A rule that names no project and states no threshold can still be one programme family's rule: where its binding needs an apparatus most programmes lack, it is project-specific in effect, and the applicability determination governs it, not its wording.
- **Environment-specific bindings.** A skill names capabilities only: no connector, platform, or service named for one environment, no tool names of one harness, and no reference to any discovery mechanism. The same genericity covers platform, agent, and vendor names themselves, in skills and docs alike: a name appears only where the text is about that platform (a platform's own binding file) or in a functional matching string or a verbatim source excerpt. Where a skill speaks of connectors, the text states what the connector must do, in generic form; the binding to a concrete environment lives with that environment, never in the skill.
- **Scaffolding.** Intake forms for a single build, one program's thresholds restated as universals, and instructions to a past process (a migration, a cleanup) all expire with their occasion and are removed with it.

## 4. Update discipline

- A skill is updated in place to state the present. A rule change replaces the old text in the same edit; a correction never appends.
- When a revision removes a rule, the removal leaves no marker: no tombstone line, no note that something stood there.
- Supporting research, evidence, and provenance live outside the skill, in the commissioning program's archive or records. The skill carries at most a pointer to that home, and only where the next user would need to consult it mid-work.
- Compaction is a normal revision, not an event: when a file has accreted residue from the §3 list, strip the residue and keep every standing rule's operative text. A compaction that changes what a rule requires is a rule change and is reviewed as one.
- A change packet proposing skill edits is judged against §§2-3 before its content is judged: residue in the packet is returned for stripping, not landed and cleaned later.

## 5. One act, one home: the split rule

- A duty with its own trigger, deliverable, and verdict becomes its own skill, routed to by pointer from its neighbours; a duty folds into an existing skill only when it is the same act: same trigger, same bound, same deliverable. Size alone never splits a skill, and kinship of topic never merges two acts. A project's own declarations against a skill are not a skill duty at all: they take the form `instance_extension` carries, at the project's instance root, and never land in the starter. The determination is made on the declaration's bound population, not its wording: a declaration whose population is one project's apparatus is that project's, wherever it was drafted.
- Where a skill's duties share one act but divide by evidence instrument or defect family, the split runs inside the skill: module files under the one skill, indexed from its core, each carrying its family: never separate skills carrying fragments of one verdict.
- A split by reviewer persona or role costume is not a split: units that differ only in the persona their reader is told to adopt are one unit with theatre added, and are merged back on detection.

## 6. Verification

- The skill-form scanner in the gate is the mechanical leg: it flags dates, changelog headings, superseded-rule language, and provenance tags across the skills tree, and environment-binding shapes (one environment's tool names, platform-connector labels, and platform, agent, and vendor names) across the skills and docs trees, with binding-home paths outside the population, and the trees pass clean. The temporal-contract leg stands in the same mechanical leg: the scan fails a skill whose Governing rules component carries no temporal-contract declaration, and a continuous or mixed skill whose Procedure component carries no rotation or stopping declaration; the judgment leg treats an absent, implied, or inadequate contract as a form defect.
- The judgment leg is a read-through against §2: every component present, every rule stated as a requirement, no sentence whose reader is the author's past self. For any rule a revision adds or moves, the leg also reads its stated bound population against its home's carriage: an unstated non-obvious precondition is a form defect.
- A revision is verified against the tree it lands in, not its own file alone: a form defect in a sibling skill the revision touches is cured in the same pass or named as standing residue with its owner.

## 7. Landing path

- A skill's home is the starter: author and revise it there, never in a downstream repo or a local mirror first.
- Land through the starter's gate, then carry the file to every repo the sync registry names for it by filtered sync; the mirror copies are byte-identical to the starter copy.
- A landing that promotes a baseline carries its challenge stage: where a challenger declaration stands for the candidate, the promotion closes only with the challenger's verdict artifact on record, and a landing closed without one states the missing verdict on its face as an open item, never as compliance. The loop's flow names the stage and its firing rule; this procedure executes it, and the close report names the verdict artifact or the absence.
- A new skill is registered for sync in the same landing that creates it: an unregistered skill exists in one tree only and drifts from the first downstream need.
- Deregistration is the landing path's symmetric act: a skill leaving the catalog is removed from the registry and from every carrier in the same act, its impact read first (the sync tool's deregister verb, with its dependents read); a skill removed from the starter alone strands its downstream copies as unowned text.
- Placement follows the grouping rule: a skill joins a group folder under `skills/<group>/<name>/` when at least one other catalogued skill shares its intent family, where family means the skills route to each other as siblings, are selected by carriers as a set, or are censused as one family in a starter doc. A skill whose family has no second member stands alone at `skills/<name>/`; standalone is a normal state, and no group folder ever holds exactly one skill. The second landing in a family moves both members into a new group folder in the same act, and a group that drops to one member collapses back to standalone in the act that empties it. Group names are short intent nouns in snake_case, changed only by a re-layout. Carrier destinations and the workspace mirrors stay flat by skill name regardless of the canonical grouping.
- Check the home repo's doc register in the same act: a landing that changes a fact a living doc states, a skill the doc describes, a count it carries, a form it names, updates that doc before the landing closes.

## 8. Anti-patterns

- Appending a correction below the rule it corrects.
- Keeping the old rule "for context" beside its replacement.
- Tagging a rule with its evidence instead of filing the evidence.
- Writing the build's story into the file the build produced.
- Letting one program's specimen stand in the file as the general example.
- Reviewing a change packet's content while its form defects ride through.
