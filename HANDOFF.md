# Handoff — harness-agnostic bindings (starter)

Branch `harness-agnostic-bindings`, based on `main` at `069e100`.

## Done (plan `handoff/2026-12-12-harness-agnostic-bindings.md`, steps S1–S7)

- `2cddac2` harness: capability vocabulary and binding loader/validator (S1)
- `8d80894` harness: Muse and Grok Bot bindings (S2)
- `79279f6` skill_form: binding-declared tokens join the environment-binding flag; drop the dead Muse restatement exception (S3)
- `de82489` tests: ruff format the binding and skill-form drills
- `81f8e13` harness: render README and connectors sections from the bindings, with Muse parity drills (S5)
- `453f0aa` scanners: harness_binding validates bindings and rendered harness docs (S4)
- `2475e72` tools: install_skills emits skills per harness skill format (S6)
- `a135081` docs: harness-neutral README and connector-setup wording; spec-sync example carries the harness files (S7)

New files: `harness/capabilities.json`, `harness/muse/binding.json`, `harness/grok-bot/binding.json`, `backend/foundation/harness_bindings.py`, `backend/foundation/harness_render.py`, `backend/foundation/scanners/content/harness_binding.py`, `tools/render_harness.py`, `tools/install_skills.py`, plus tests under `tests/platform/` and `tests/scanners/content/`.

## Left

- S8 (pointer-file generation) was descoped by the owner and is not built.
- Deviation from the plan: the drift check for the rendered docs lives in the `harness_binding` scanner, and render logic is in `backend/foundation/harness_render.py` (shared by the scanner and the CLI). The `instruction_pointer` binding field is not accepted, because S8 is out of scope.

## Gate (before the handoff commit)

- `python3 check.py`: green (scanners 30/30 clean; clean tree, so no targeted tests ran).
- `python3 check.py --test tests/scanners tests/platform`: 340 passed, 0 failed.
- To rerun: `python3 init_venv.py`, then `python3 check.py` and `python3 check.py --test tests/scanners tests/platform`.
- Drift and installer: `python3 tools/render_harness.py` (expect `ok` twice) and `python3 tools/install_skills.py --harness grok-bot`.
- To sync workhorse-core: create the untracked `var/config/spec-sync.json` (shape in `tools/spec-sync.example.json`, with the workhorse-core repo path), then run `python3 tools/sync_spec_files.py` (report) or add `--apply`.

## Defaults taken (owner rulings recorded in the plans)

- Approval wording: kept "permission card" in the shared supervision text; Grok Bot's approval card is mapped only through the `approval.card` capability.
- Grok Bot registry transport: `stdout` (fictional fixture row `example-routine-agent` in workhorse-core); no new transport mode.
- Muse rows: kept verbatim; parity is enforced by `tests/platform/test_render_harness.py` in the starter.
- Grok Bot does not read AGENTS.md automatically, and S8 (pointer files) is out of scope.
- Grok skills load from the Grok skills folder with SKILL.md frontmatter (`name`, `description`). `tools/install_skills.py` defaults to `var/harness/<id>/skills` (untracked) and nothing was installed into the live Grok skills folder.

## Open questions

- Should workhorse-core carry the starter's binding validator? The default is no, so the bindings are guarded only by the starter gate and the spec-sync drift report.
- Does the Grok box need to reach the home connector host (tailnet route, `HARNESS_CONNECTOR_TOKEN` injection)? Not started.
- Where the live registry row for Grok Bot goes (`pipeline/registry/var/registry.json`, untracked) is not created yet.

## Notes

- `.plans/` is gitignored in both repos, so the plan files are copied into `handoff/`. Those copies are tracked Markdown and may trip the starter's doc scanners (portability `.plans/` references, restatement, living dates). Delete `handoff/` and this file before merging to main.
- Not pushed to main. Branch: `harness-agnostic-bindings`.
