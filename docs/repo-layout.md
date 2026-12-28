# Repo layout

The canonical layout a repo under this spec stands in: one named form covering skills, docs, and scanners, which a repo either matches or measurably does not. The layout is applied and verified by machinery, the sync tooling and the layout check, never hand-assembled per repo; a tree assembled by hand to look like the layout is not the layout until the check reads it clean.

## Skills

A repo's skills stand under one skill root, named in its registry entry (`skill_root`, default `skills`). Every carried skill stands at the grouped destination `{skill_root}/{group}/{skill}`, where the group is the segment the canonical catalog carries the skill under; the catalog's group set is the closed set of group names, and no skill stands at a flat destination. A skill's anatomy is fixed: `SKILL.md` and `skill.yaml` at the destination, with any further modules the entry's catalog list names, each reachable from the core's own references. A destination override stands only as a registry-declared exception on the target's entry, and it stands on a named repo-local consumer that reads that path; an override with no living consumer folds back to the grouped destination. Directories under the skill root that no registry entry accounts for are findings, not local extensions of the layout: a repo's own skills stand accounted for only by an `own_skills` declaration on its registry entry naming their directories, and an undeclared skill-shaped directory is a finding whatever its provenance.

## Docs

`AGENTS.md` stands at the repo root. Carried documents land at their canonical relative paths, as the target's files carriage declares them; a carried doc at a hand-moved path is a layout finding even when its content is current. The instance area stands at the entry's declared `instance_root`: one authored spec per skill at `{instance_root}/{skill}.json`, with the checker's derived views beside them, generated and never authored. A repo's own documents are its own; the layout governs the carried set, the instance area, and the root file, and claims nothing past them.

## Scanners and the gate

A gate-carrying repo stands the gate catalog at identical relative paths under `tools/gate/`, entered through the catalog's own entry, `tools/gate/check.mjs`. The catalog is the registry's `gate_catalog`, drawn from the starter's scanner tree; a gate file at a repo-local path, or a repo-local variant of a catalogued file, is a layout finding. A repo-side runner or configuration that invokes the catalog's entry is the repo's own form and no part of the layout. A repo that carries no gate stands none of this area, and the absence is its registered form, not a gap.

## Roles

Every repo stands a roles place at `docs/roles.md`, one home, present in every adopted repo. Each role stands as one section, present-state, stated as pointers and restating nothing the pointed-at surfaces carry: the role's charge in one line; the skills it runs, by their catalog names; the checklist sections it executes, by file and section; and how its loop turns, its cadence, inputs, and outputs, each as a pointer to the surface that declares it (an instance declaration, a schedule of record, a register). A role section that restates a skill's procedure or a checklist's items is a defect of the section. Where a repo works without standing roles, the place still stands and states so in one line with its reason, so a reader who comes to the place for the roles finds the answer there rather than inferring it from an absence. Roles a repo's programme record defines elsewhere are reconciled into the place; the place is the one home a blind reader walks to.

## Carriage and derivation

A repo's layout instance is its registry entry: skill root, instance root, the skills set, the files set, the gate flag, and any destination overrides. Destination computation has one home, the sync tool; no repo, plan, or seat computes a destination by hand. A new repo joins by an entry written from the registry's example form, its tree scaffolded to this definition before its first content landing. Runtime state stands untracked under the repo's `var/` area and is no part of the layout.

## Verification

`tools/layout_check.py` reads a target's tree at its branch of record and reports, per target, either clean or the findings by class: a carried skill missing or misplaced, a skill-shaped directory no entry accounts for, a carried document missing, a gate file missing on a gate target, an instance area out of form, the roles place absent, the root file absent. The check reads structure; content equality of carried files is the sync tool's recheck, and the two together are the layout's proof. The starter's own tree stands under the same definition, read by the check's self form.

The layout's acceptance measure is the blind read, not the check. A reader with no prior context for the repo and no access to any other repo's records opens the repo at its branch of record and walks only the repo's own prescribed reading chain, counting every file opened and every line read, until it can state the roles standing in the repo, each with its charge, its skills, and its loop form, or until the chain is exhausted. The walk reports the files opened, the lines read, the roles found complete or incomplete, and where it stopped. An adoption report carries its repo's blind-read figures in this form, against the standing baseline the measure was first taken on; the layout stands proven for a repo when its roles are found complete inside a walk noticeably smaller than that baseline, and unproven however clean its check reads.

## Adoption

A registered repo adopts by standing its entry in the form above, running the sync, standing its roles place, and reading the layout check clean; the full-registry audit is the registry-wide close. A gate target adopts the same way with its gate flag set. A repo being created adopts at creation: entry first, scaffold second, the check clean before content lands. An adoption report states the check's read per repo; a repo whose check does not read clean stands unadopted, whatever its tree resembles.
