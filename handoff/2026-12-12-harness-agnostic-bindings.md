# Harness-agnostic bindings

Status: complete

## Objective

Make every harness-specific fact in this repo a declared, validated binding under `harness/<id>/`, so Muse keeps working byte-for-byte, Grok Bot works, and a future harness is added by adding one binding directory and running the gate, with no edits to generic skills, docs or scanners. Ends when: `harness/capabilities.json` is the one capability vocabulary; `harness/muse/` and `harness/grok-bot/` validate in the gate; the binding-token scanner derives its flags from the bindings; `harness/README.md` and `harness/connectors.md` render from the bindings with a Muse parity test; a per-harness skill installer emits Grok frontmatter without touching tracked skill files; the sibling plan in the workhorse-core repo (`2026-12-12-harness-binding-adoption.md`) has landed its propagation.

## Rulings

- Parallelization: S1 runs first alone (it produces `harness/capabilities.json` and the loader every later step consumes). S2 (lanes `muse`, `grok`), S3 and S4 then run concurrently over the landed S1 artifacts. S5 (lanes `tool`, `docs`) and S6 start when S2 lands. S7 starts when S4, S5 and S6 land. S8 (full option only) starts when S5 lands and runs beside S6 and S7. Serial exceptions are named per step: S1 is serial on `harness/capabilities.json` (consumed artifact), S3 on `skill_form.py`, S4 on `registry.py` (the one scanner tuple), S6 on `tools/install_skills.py`, S7 on `README.md` and `tools/spec-sync.example.json`, S8 on `tools/render_harness.py` (shared with S5). No step is exposed to another step's verdict: all coupling is artifact flow, so there are no invalidation risks to price. Plan wall-clock is the critical path S1, S2, S5, S7 at about 75m (about 80m with S8), never the sum of the steps.
- Muse stays unchanged: no tracked file under `skills/`, `AGENTS.md` or `docs/` changes meaning; the rendered Muse section must reproduce the eight rows currently at `harness/README.md:32-39` and the two bullets at `harness/connectors.md:13-14` verbatim, enforced by a parity test.
- One source for binding data: `harness/<id>/binding.json`. Rendered docs (`harness/README.md`, `harness/connectors.md`) stay tracked because spec-sync copies them to repos that carry no renderer; the gate fails when a rendered file differs from its render.
- JSON, stdlib only: `pyproject.toml:21` declares no runtime dependencies, so bindings are JSON and the loader and validator are stdlib Python in `backend/foundation/harness_bindings.py` (foundation imports nothing internal).
- The vocabulary is closed: a binding may name only ids in `harness/capabilities.json`; each id carries a `required` flag; each binding entry has a `form` of `tool`, `markup`, `convention` or `none`; `none` requires a one-sentence `fallback`; a required capability with no entry is refused. Adding a capability is an edit to the vocabulary and every binding in one change.
- The binding-token scanner flags tokens declared by any binding (`flag_tokens` and tool prefixes) plus the existing built-in vendor-name floor (`skill_form.py:72-83`), outside `harness/`. An undeclared future harness is caught the moment its binding directory exists; before that, only the built-in floor applies. Generic names that are ordinary words (for example a tool called `read`) are never flag tokens; a binding declares distinguishing tokens only.
- Skill metadata has one source: `skills/<name>/skill.yaml` plus the SKILL.md body, unchanged. A binding's `skill_format` field selects emission: `manifest` (Muse: both files as they are) or `frontmatter` (Grok: SKILL.md prefixed with `name` and `description` taken from skill.yaml). Emission happens at install time into an untracked destination, never as tracked copies.
- AGENTS.md stays the one instruction source (`AGENTS.md:9-11`, `docs/fundamentals.md:197-205`). Pointer-file generation is full-option only (S8), off unless a binding declares `instruction_pointer`.
- The approval model is repo text, not a binding: `docs/supervision-rules.md:1487-1500` (hard-stop floor, permission cards) is unchanged; the vocabulary entry `approval.card` only maps the surface name (Muse: permission card; Grok Bot: approval card).
- Real platform registrations stay out of tracked files in the sibling repo (contract 01 lines 148-153); this plan touches only the tool half of a binding.
- Options: minimal = S1, S2, S3 (about 45m critical path; no validator, no render, no installer, so drift is human-checked); recommended = S1 to S7; full = S1 to S8. Build the recommended option unless the owner rules otherwise.
- Skill-versus-template conflict: `docs/templates/plan-template.md` places a `## Formation` section before Objective; the coding_plan skill's plan syntax lists no such section, so this plan follows the skill and states its formation in the parallelization ruling. The skill's closing step (showcase file, tappable options) is performed by the launching agent, not this file.
- Gate scope: every `verify:` uses the change-aware `check.py <paths>` (positional paths are pytest paths, `check.py --help`) plus `--scan` for the tree-wide scanners; no step runs `--all`.
- New code names no harness: loader, scanners and tools read names from bindings. `port_boundary` and the existing scanners (`length`, `settings_seam`, `path_discipline`, `writer_uniqueness`) apply to the new modules and tools unchanged.

## Steps

### Step 1 — Capability vocabulary, binding format, loader

Create the vocabulary, the loader/validator, and the inventory below as the vocabulary's source. `harness/capabilities.json`: `{"version":1,"capabilities":{"<id>":{"kind":"tool|markup|convention|model","summary":"…","required":true|false,"generic_phrase":"…"}}}` with ids: `file.read`, `file.write`, `file.edit`, `shell.exec`, `file.present`, `options.offer` (required); `connector.find`, `skill.find`, `approval.card`, `schedule.recurring`, `agent.spawn`, `vcs.remote`, `plan.viewer`, `thread.wake` (optional). `backend/foundation/harness_bindings.py`: `load_vocabulary(root)`, `load_bindings(root)`, `validate_binding(binding, vocabulary)` returning problem strings; binding shape: `{"id","display","version","capabilities":{"<id>":{"form","name"|"template"|"text","fallback"}},"flag_tokens":[…],"tool_prefixes":[…],"skill_format":"manifest|frontmatter","instruction_pointer":null|{"path","text"}}`.

Inventory (evidence; Muse binding; Grok Bot equivalent; none and fallback):

- Read, write, edit a file, run shell — `harness/README.md:32-35` — `muse.read`, `muse.write`, `muse.edit`, `muse.exec` — Read, `writeFile`, Shell (`bot/box` exports read, glob, grep, writeFile, shell, awaitShell) — Grok has no edit function: fallback is read then rewrite the whole file with write; skills say "file-edit tool" at `coding_plan/SKILL.md:8` and "file-write tool" at `:7`.
- Present a file — `harness/README.md:36` — markup `![name](sandbox://workspace/path)` — Page (canvas) or file attachment — fallback labeled link (the skill already allows it, `coding_plan/SKILL.md:91`).
- Offer tappable next actions — `harness/README.md:37`, `coding_plan/SKILL.md:93` — `muse.create_options` — question card — fallback: numbered options in prose.
- Find a connector — `harness/README.md:38`, `harness/connectors.md:13` — `muse.connector_search` — connector catalog via plugin search — fallback: web search for a maintained API or MCP server (`harness/connectors.md:15-17`).
- Find a skill — `harness/README.md:39`, `harness/connectors.md:14` — `muse.skill_search` — Skill tool with a query — fallback: list the skills directory.
- GitHub access — `harness/connectors.md:10-12` — "the GitHub connector" — read-only GitHub API connector plus git over SSH on port 443; no gh CLI — none for pull requests: hand the diff to the owner.
- Skill metadata — `skills/*/skill.yaml` (name, title, description, category, include_in_prompt), no SKILL.md frontmatter (`coding_plan/skill.yaml`); `tools/spec-sync.example.json` syncs both files — Grok requires SKILL.md with YAML frontmatter `name` and `description` — installer emits frontmatter (S6).
- Instruction file — `AGENTS.md:9-11` ("bridge file, editor-rules entry" are pointers) — Muse: not stated in the repo; Grok Bot: whether it auto-reads AGENTS.md is unknown (open question) — fallback: the skill text and README tell the agent to read AGENTS.md first.
- Permission and approval model — `docs/supervision-rules.md:1487-1500`, `AGENTS.md` of workhorse-core (hard-stop floor) — permission cards — approval cards for sends and purchases — maps one to one; no text change.
- Wake and thread model — `pipeline/dispatch/wake.py:1-20` (workhorse-core), `harness/connector-setup.md` — wakes addressed to a thread, delivered by the registry transport — routines (scheduled or event prompts) and background subagents — see the sibling plan.
- Plan viewer and workbench — `coding_plan/SKILL.md:44,62,81-84`, `workbench.yaml` — a deployment viewer that validates wb-step and wb-question sentinels — none on Grok Bot; the skill already says to validate by hand.
- Connector client — `connector/client.py`, `harness/connector-setup.md:14` ("a Muse-side consumer registers the same contract as a custom connector") — CLI over HTTP; env `HARNESS_CONNECTOR_URL`, `HARNESS_CALLER`, `HARNESS_CONNECTOR_TOKEN` — Grok runs the CLI from Shell; reaching the home host needs a tailnet route and a secret-injection route (open question).
- Scanner keyed to Muse — `skill_form.py:72-76` (`muse.` prefix), `tests/scanners/content/test_scanner_skill_form.py:68-72`, `README.md:83` — generalized by S3 — Grok tokens come from its binding.
- Restatement allow-list keyed to Muse words — `restatement.py:32-34` — no skill carries that sentence today (grep finds `muse.connector_search` only in `harness/connectors.md` and the scanner test), so the entry looks dead; S3 confirms and removes it.
- Registry runtime half — workhorse-core `contracts/01-caller-routing-registry.md:148-190`, `pipeline/registry/bindings.py:42-43` — kind `agent-platform`, transports cli, webhook, stdout — Grok Bot: no known chat CLI; closest is `stdout` read by a routine (open question).

files: `harness/capabilities.json`, `backend/foundation/harness_bindings.py`, `tests/platform/test_harness_bindings.py`
verify: `python3 check.py tests/platform/test_harness_bindings.py` and `python3 check.py --scan`
done when: the loader validates a fixture binding in tests, refuses unknown ids, a missing required id, a `none` entry with no fallback, and an unknown `form`.
est: 25m (deterministic design and build)
<!-- wb-step
step=1
todos=hb-1
requires=
est=25m
serial=harness/capabilities.json
-->

### Step 2 — The Muse and Grok Bot bindings

Two lanes. Lane `muse`: `harness/muse/binding.json` transcribes `harness/README.md:30-39` and `harness/connectors.md:10-17` exactly (tools as `tool` entries, the attachment line as a `markup` template, `skill_format` `manifest`, `flag_tokens` empty, `tool_prefixes` `["muse."]`, `instruction_pointer` null). Lane `grok`: `harness/grok-bot/binding.json` from the inventory: `file.read` tool Read, `file.write` tool Write, `file.edit` form `none` with the rewrite fallback, `shell.exec` Shell, `file.present` convention (Page or attachment, fallback link), `options.offer` convention (question card, fallback numbered prose), `connector.find` convention (plugin search), `skill.find` convention (Skill query), `approval.card` convention, `schedule.recurring` convention (routines), `agent.spawn` convention (background subagents), `vcs.remote` convention (git over SSH on port 443, no gh), `plan.viewer` `none` (validate by hand), `skill_format` `frontmatter`, `flag_tokens` `["Grok Bot","bot/box","bot/pages"]`.
files: `harness/muse/binding.json`, `harness/grok-bot/binding.json`
verify: `python3 check.py tests/platform/test_harness_bindings.py` (add a case loading both real bindings against the real vocabulary)
done when: both bindings validate against `harness/capabilities.json` with no problems.
est: 10m (inventoried mechanical edit)
<!-- wb-step
step=2
todos=hb-2-muse|hb-2-grok
requires=hb-1
est=10m
fanout=muse|grok
-->

### Step 3 — Generalize the binding-token flag

`backend/foundation/scanners/content/skill_form.py`: keep `BINDING_SHAPES` (lines 72-83) as the built-in floor; extend `binding_population`/`_scan_binding_file` (lines 99-110, 223-249) to also build patterns from `load_bindings(root)` (`flag_tokens` as escaped word-bounded literals, `tool_prefixes` as `\b<prefix>[a-z][a-z0-9_]*`); skip a binding whose file fails to load (the S4 validator reports that). `restatement.py`: remove the `museconnectorsearch` entry (lines 32-34) after confirming no tracked document carries the sentence. `tests/scanners/content/test_scanner_skill_form.py`: keep tests at lines 68-72 and 89-92 passing; add cases: a tree with a synthetic third binding (`flag_tokens` ["Acme Agent"]) flags that token in a skill and passes it under `harness/<id>/`; an ordinary-word tool name is not flagged.
files: `backend/foundation/scanners/content/skill_form.py`, `backend/foundation/scanners/content/restatement.py`, `tests/scanners/content/test_scanner_skill_form.py`
verify: `python3 check.py tests/scanners/content/test_scanner_skill_form.py` and `python3 check.py --scan`
done when: the real tree scans clean, a skill containing `muse.read` or a synthetic third harness's token fails, and the same text under `harness/` passes.
est: 20m (deterministic design and build)
<!-- wb-step
step=3
todos=hb-3
requires=hb-1
est=20m
serial=backend/foundation/scanners/content/skill_form.py
-->

### Step 4 — Binding validator scanner

Create `backend/foundation/scanners/content/harness_binding.py` (scanner `harness_binding`, rules `harness-binding/<problem>`): every `harness/*/binding.json` passes `validate_binding`; directory name equals `id`; no two bindings share a `flag_token` or prefix; at least one binding exists when `harness/` exists; `instruction_pointer` path stays inside the repo root. Register it in `backend/foundation/scanners/registry.py` next to `SKILL_FORM_SCANNER` (lines 80-100 tuple), add a mirror test (the registry test at `tests/scanners/test_scanners_registry.py:20-26` requires `tests/scanners/content/test_scanner_harness_binding.py`), and add a row to `docs/checks.md` (table at lines 93-118).
files: `backend/foundation/scanners/content/harness_binding.py`, `backend/foundation/scanners/registry.py`, `tests/scanners/content/test_scanner_harness_binding.py`, `docs/checks.md`
verify: `python3 check.py tests/scanners/content/test_scanner_harness_binding.py tests/scanners/test_scanners_registry.py` and `python3 check.py --scan`
done when: the real tree passes; temp-tree tests fail on a bad id, a missing required capability, a `none` without fallback, a duplicate token and a pointer path that escapes the root.
est: 25m (deterministic design and build)
<!-- wb-step
step=4
todos=hb-4
requires=hb-1
est=25m
serial=backend/foundation/scanners/registry.py
-->

### Step 5 — Render harness docs from bindings

Two lanes. Lane `tool`: `tools/render_harness.py` (standalone entry like `tools/sync_spec_files.py`, stdlib; modes default report-drift, `--apply` writes) renders the generated blocks of `harness/README.md` (one section per binding, rows in vocabulary order) and `harness/connectors.md`; blocks sit between `<!-- harness-render:<name> -->` markers; text outside the markers is hand-written. Tests in `tests/platform/test_render_harness.py` including the Muse parity test (rendered Muse rows equal the eight rows at `harness/README.md:32-39` and the connector bullets at `harness/connectors.md:13-14` as committed before this plan). Lane `docs`: add the markers and the generic "adding a harness" paragraph (add a directory, run the renderer, run the gate) to `harness/README.md` and `harness/connectors.md`, moving the Muse-only wording into the rendered Muse section and replacing `connectors.md:1,6` ("the Muse binding", "Muse-side") with generic wording. Writing files outside one designated module may trip `writer_uniqueness`; keep all writes in one function, or record a declared exception if the scanner requires it.
files: `tools/render_harness.py`, `tests/platform/test_render_harness.py`, `harness/README.md`, `harness/connectors.md`
verify: `python3 check.py tests/platform/test_render_harness.py` and `python3 tools/render_harness.py` (drift report only; no `--apply` in verification)
done when: the render reports no drift on the real tree, and the parity test passes.
est: 25m (deterministic design and build; the docs lane is shorter, the tool lane sets the price)
<!-- wb-step
step=5
todos=hb-5-tool|hb-5-docs
requires=hb-1|hb-2-muse|hb-2-grok
est=25m
fanout=tool|docs
-->

### Step 6 — Per-harness skill installer

`tools/install_skills.py` (stdlib, standalone): `--harness <id> --dest <dir>` reads `skills/*/` and the binding's `skill_format`; `manifest` copies SKILL.md and skill.yaml as they are; `frontmatter` writes SKILL.md as `---`, `name:`, `description:` (read from skill.yaml with a flat `key: value` reader; quoted and unquoted scalars), `---`, then the original body, and carries every other file in the skill folder over. It refuses a destination inside the repo's tracked tree (output goes to an untracked folder, for example under `var/`) and writes nothing when validation of the binding fails. Tests in `tests/platform/test_install_skills.py`: Muse output is byte-identical to the source; Grok output starts with frontmatter and the body is unchanged; a destination under tracked paths is refused.
files: `tools/install_skills.py`, `tests/platform/test_install_skills.py`
verify: `python3 check.py tests/platform/test_install_skills.py`
done when: installing both harnesses into temp folders gives the expected trees and the source tree shows no diff.
est: 20m (deterministic design and build)
<!-- wb-step
step=6
todos=hb-6
requires=hb-1|hb-2-muse|hb-2-grok
est=20m
serial=tools/install_skills.py
-->

### Step 7 — Docs and spec-sync propagation

`README.md:83-87`: replace "(Muse tool names, connector discovery, the connector setup)" with harness-neutral wording that points at `harness/README.md`. `harness/connector-setup.md:14`: replace "a Muse-side consumer registers the same contract as a custom connector" with "an agent-platform consumer registers the same contract through its own connector mechanism". `tools/spec-sync.example.json`: add entries for `harness/capabilities.json`, `harness/muse/binding.json`, `harness/grok-bot/binding.json`, `harness/README.md`, `harness/connectors.md` (the fragment entry for `AGENTS.md` is unchanged); note that the machine-local `var/config/spec-sync.json` (untracked) gets the same entries before `tools/sync_spec_files.py --apply` runs in the sibling plan. `docs/checks.md` is owned by S4 and not edited here.
files: `README.md`, `harness/connector-setup.md`, `tools/spec-sync.example.json`
verify: `python3 check.py tests/platform/test_sync_spec_files.py tests/platform/test_sync_spec_files_fragment.py` and `python3 check.py --scan`
done when: the scan is clean and the example registry lists every harness file the target repo should carry.
est: 15m (inventoried mechanical edit)
<!-- wb-step
step=7
todos=hb-7
requires=hb-4|hb-5-tool|hb-5-docs|hb-6
est=15m
serial=README.md
-->

### Step 8 — Pointer-file generation (full option)

`tools/render_harness.py` gains `instruction_pointer` rendering: for each binding that declares one, write the pointer file at the declared repo-root path containing only the declared text (a sentence naming `AGENTS.md`), drift-reported like the other renders; no binding declares one yet, so the real tree gains no file until a harness needs it. Tests in `tests/platform/test_render_harness.py`: pointer rendered and drift-detected for a synthetic binding; a pointer whose text exceeds one short paragraph is refused (the one-source rule at `AGENTS.md:9-11`).
files: `tools/render_harness.py`, `tests/platform/test_render_harness.py`
verify: `python3 check.py tests/platform/test_render_harness.py`
done when: a synthetic binding with a pointer produces exactly one extra file and the real tree is unchanged.
est: 20m (deterministic design and build)
<!-- wb-step
step=8
todos=hb-8
requires=hb-5-tool
est=20m
serial=tools/render_harness.py
-->

## Open questions

- [ ] Does Grok Bot read AGENTS.md automatically, and where does it load skills from on this box?
  Recommendation: assume neither until confirmed; S6 emits to a destination the owner names, and S8 stays off.
  <!-- wb-question
  id=grok-instruction-file
  type=choice
  options=agents-md-read | needs-pointer | unknown
  recommended=unknown
  answer=
  -->
- [ ] Which option to build: minimal, recommended, or full?
  Recommendation: recommended (S1 to S7). Minimal leaves drift between bindings and rendered docs to human review; full adds pointer generation nobody needs yet.
  <!-- wb-question
  id=option-scope
  type=choice
  options=minimal | recommended | full
  recommended=recommended
  answer=
  -->
- [ ] Should the Muse approval wording ("permission card") stay in the shared supervision text, or become a neutral term with per-harness aliases?
  Recommendation: keep the text (it is a ruled hard-stop class) and map names through `approval.card` only.
  <!-- wb-question
  id=approval-term
  type=choice
  options=keep-text | neutral-term
  recommended=keep-text
  answer=
  -->
- [ ] Which Grok Bot file-edit fallback is acceptable for skills that say "file-edit tool"?
  Recommendation: whole-file rewrite through the write tool after a read; no shell redirects, matching `coding_plan/SKILL.md` rules.
- [ ] Are the Muse tool names in `harness/README.md:32-39` current, and does Muse read AGENTS.md or need a pointer file?
  Recommendation: treat the committed table as the truth; no pointer for Muse.

## Critical files

- `harness/capabilities.json` — the one vocabulary every binding and renderer consumes
- `backend/foundation/harness_bindings.py` — loader and validator shared by scanners and tools
- `backend/foundation/scanners/content/skill_form.py` — the Muse-keyed flag (lines 72-83, 99-110) that must become binding-driven
- `harness/README.md` — today's Muse table (lines 30-39) that becomes rendered output
- `tools/spec-sync.example.json` — how the data reaches workhorse-core
