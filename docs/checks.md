# Checks: the gate and the scanners

The gate is `check.py` at the repo root. Green is the definition
of ready to land; a red gate is never waived by narration.

## The gate

```sh
python3 init_venv.py   # once: build var/venv from pyproject.toml
python3 check.py       # the gate
```

Legs, fail-fast, each leg's exit code becoming the gate's:

1. **ruff format --check** — formatting, per `pyproject.toml`.
2. **ruff check** — lint (select E F I W UP B). Suppressions live
   in `pyproject.toml`, with rationale.
3. **Policy scanners** — the framework below; exit 1 when any
   error-severity finding exists.
4. **pytest** — the suite under `tests/`, xdist-parallel.

The gate runs under the repo venv: invoked with any other
interpreter it re-executes under `var/venv/bin/python`; with no
venv it prints the `init_venv.py` instruction and exits 2.

Modes: default targeted tests (below); `--all` full suite;
`--fast` static legs + scanners, no tests; `--scan` scanners only;
`--test` pytest only; `--fix` ruff format + safe lint fixes, then
exit; `--workers N` xdist workers (default 2); `--explain` prints
each targeting decision; positional paths go straight to pytest,
static legs still in full.

Targeted pytest (default): changed Python files (git status,
untracked included) map to their flat mirror tests —
`backend/<...>/y.py` or `tools/y.py` to `tests/test_y.py` when it
exists; a change to the scanner/checks harness, `check.py`,
`init_venv.py`, or `pyproject.toml` pulls in the whole suite. A
clean tree runs no tests and exits 0; when git cannot answer, the
full suite runs.

**Contract-surface scoping.** Targeting is the default, never the
scope proof. A change to a shared contract — `API.md` or anything
under `spec/` — gates every consuming surface: the whole suite runs
and `--explain` says why ("contract change …: all surfaces").
Reporting is per leg and per scanner, never one blended green; a
deliberately excluded surface is named, with its clearing check, in
the landing record — a red there is part of the change.

**Test-isolation proof.** When tests run, the gate hashes the real
state files under `var/` (venv excluded) before and after the suite.
Tests and fakes resolve every home, config, session, and state path
from the harness or a scratch directory, and clocks, caps, and
limits are injected, never hardcoded — any hash difference fails
the gate even when every test passes, and the report names the
files that changed.

## Tooling seam

`pyproject.toml` is the single tooling seam (metadata, dependency
spec, ruff and pytest config). Runtime dependencies are empty;
dev pins are exact — ruff, pytest, pytest-xdist, pytest-timeout —
installed by `init_venv.py` into `var/venv`.

## The scanners

Framework: `backend/foundation/scanners/` — one module per scanner
exporting `SCANNER`, shared `Finding`/`Scanner` types in `base.py`,
the registry in `registry.py`, the runner at
`backend/foundation/checks/runner.py`. Severities: **error** fails
the gate; **notice** prints but never fails.

Every scanner is repo-scoped, on by default, its population derived
from the tree, never from a declaration a package or folder makes;
a consuming repo carrying a subset of the registry is drift,
not a binding. Unconfigured is an error finding. The denylist
scanner's data is untracked by design (literals personal, outside
the tree); it runs by default regardless — the list supplies
literals where provisioned, never affects its standing; with no
list, it reports nothing.

| Scanner | Rule in one line |
| --- | --- |
| length | no tracked code file over the cap the scanner's constant sets — all count by default, no coverage register; the creep band below the cap lists every run as a notice; a band file grown past its committed `HEAD` count is a finding |
| portability | tracked text references only what a fresh clone resolves: no absolute or home-anchored paths, owner's name, or specific untracked plan files; with a repo set provisioned, tracked code names no other repository |
| denylist | no personal literals from the denylist where one is provisioned (below); with none, the scanner reports nothing |
| programme_tokens | no provisioned programme contract tokens (env prefixes, input names, state homes) in tracked content where an inventory is provisioned (below); with none, the scanner reports nothing |
| layers | backend imports point downward only across foundation < domain < infra < services < apps (AST) |
| no_reexport | no import statements in any `backend/**/__init__.py` |
| settings_seam | no environment access outside `backend/foundation/settings.py` (named harness exemptions: the provisioned-inventory scanners, denylist and programme_tokens) |
| literal | no SSN-shaped, credential-shaped, or token-shaped literals in tracked content |
| legacy_shims | no backward-compatibility wording in code or comments, no banned identifier parts, no bare CamelCase alias bindings |
| prose_length | docstring caps (module 4, def/class 3; tests 3/2) and comment-block caps; every over-cap block is a finding — the scanner carries no baseline or register, and a port that records a finding and passes it at that face has changed the contract, not implemented it |
| clean_exit | no process exits in the library tiers; entry points and `__main__` guards excepted |
| tracking | no tracked files under `var/` (git ls-files; degrades to a notice without git) |
| tests_tracked_only | test strings reference no `var/` or frozen-snapshot paths |
| route_coverage | every route served by the apps layer is enrolled in `spec/route-coverage.md`; exemptions name an expiry and die on schedule |
| port_boundary | provider names appear in code only under a `vendors/` path segment — provider specifics stay behind the port |
| privacy_pin | no staff-only field (`internal_*`, `staff_*`, pinned names) in a services-layer payload dict |
| asset_manifest | every binary or external asset the frontend uses is registered in `frontend/assets-manifest.json`; stale entries fail |
| security_baseline | no dynamic-execution / unsafe-deserialization patterns in backend code; the four security response headers are set in the apps layer |
| a11y_static | the static accessibility floor over frontend HTML: lang declared, images alted, controls and buttons named, no positive tabindex |
| perf_budget | frontend asset weight per class stays inside `frontend/budgets.json`, field-vitals thresholds there as positive numbers; no budget file is itself a finding |
| value_source | no document restates a source constant (the length cap, the sample port — the README quickstart keeps one literal — a field-vitals threshold); docs state the rule, name the source |
| harness_binding | every `harness/<id>/binding.json` validates against `harness/capabilities.json`, is named by its directory, shares no flag token; rendered harness docs match the bindings (`tools/render_harness.py`) |
| restatement | no sentence of ten words or more restated across tracked documents — one home per rule; the second document carries its delta or a pointer; fenced specimens not read; deliberate duplication named in the scanner's exception registry |
| time_ownership | date/time derivations (parse, normalize, format, epoch, homed now wrappers) live in the one module the scanner's family map names; foreign calendar machinery and sliced instant fields outside it are findings; a sanctioned copy off its shape fails as stale |
| path_discipline | root climbs, cwd-derived and home-anchored literal roots occur only inside a paths module or under a declaration in the scanner's data; a declaration whose file lost the pattern fails as stale; a hardcoded PATH assignment literal in tracked shell is a finding — scripts source the tree's one environment anchor |
| writer_uniqueness | state-shaped truncating writes and hand-rolled stage-then-rename sequences occur only at the designated writer home or under a declared seam; a seam whose file lost the pattern fails as stale |
| adapter_mirror | every store-protocol class defines its whole method set, read from the protocol class itself; population is every adapter-tier module, derived from the tree — none declared; partial implementations need an allowlist entry; an entry covering a fully mirroring class fails as stale |
| folder_density | no folder over the direct-child file cap the scanner's constant sets — all folders and tracked files count, no coverage register; the band below the cap lists every run as a notice; a band folder grown past its committed `HEAD` count is a finding. Compliance is by grouping along real seams; scattering a family or parking in the band are findings in substance |
| skill_form | skill prose states the present only — no dates, changelog headings, superseded-rule language, or provenance tags; skills and docs carry no environment-binding shapes; every `SKILL.md` declares its temporal contract in its Governing rules component, a continuous or mixed contract declares rotation and stopping in its Procedure component, and a component structure the segmenter cannot map fails closed |
| equivalence | twin Node/Python scanner forms agree — every declared twin pair runs over the shared fixture corpus and fails on verdict disagreement; a recorded override in `tools/gate/equivalence-overrides.json` is the only release |
| estimates | plan steps and todos carry estimates — entries carry `[est: <duration>]` tokens, summed; over thirty minutes the bracket's justification names one of the closed set of long-duration classes |
| living_dates | no dates in living docs or comments — dates as data pass (string literals, fixtures, served values, and code inside a document); archives are excluded by directory convention only |

Portability exceptions: only files named in the scanner's
`EXCEPTION_FILES` registry may carry a directive line naming one
exact matched string and its reason (em-dash separated); a directive
anywhere else is a finding; exceptions never apply to the denylist.

## Store contract tests

Where a store port exists, one contract test per port runs
unchanged against every store implementation (the fake included):
load/save round-trip, replace-on-save, empty-before-first-save. A
regenerable-class store substitutes its drill: rebuild from source
into the fake and compare.

## Adding a scanner: the quartet

A scanner lands as four pieces, all in one change: the module under
`backend/foundation/scanners/`; its entry in `registry.py`'s
`ALL_SCANNERS`; its mirror test `tests/test_scanner_<name>.py`
(the registry test fails if one lacks a mirror); and its line in
the table above.

## Standing check practices

Checks that run on a cadence or on a trigger, above the gate's
per-change legs. An adoption census for checks proven in a
deployment's repos is kept with that deployment's own
records; a candidate joins that census
before it joins the starter.

### The catch-net pair

Two nets sit above the unit tests:

- **Surface-sanity net** — a test over the shipped surface itself
  (the sample's is `tests/served/test_surface_net.py`): the furniture
  is present (title, landmarks, status region), the viewport is
  declared, no fixed width overflows a 320 px viewport, and every
  declared text color meets the contrast floor against the page
  background; a project with themes runs the same computation per
  theme over its token pairs. A regression net, never an accessibility
  verdict (fundamentals, accessibility target).
- **Route-coverage enrollment** — the `route_coverage` scanner
  above, exercised as a net: coverage is a tested claim, not a list.

### Rendered legs

The gate's legs read source; these legs read the built, served
page in a real browser. They run on a trigger — a landing that
touches a rendered surface, and on the project's census cadence —
through the shard entry below, not inside `check.py`. Every leg
carries a synthetic
capability test in its own file — a page seeded with its defect
class flagged, a clean page empty: a leg that cannot produce its
measurement has not run.

- **Entry.** `node tools/e2e-shard.mjs <family>` is the one
  committed invocation. Partition check first: every spec file
  claimed by exactly one family, else fail. The port must be free
  before and after the run — still bound at
  the end is a teardown failure. With `--sha`, HEAD and the tracked
  tree must match the named commit before anything is measured.
  Families: `qa` (below) and `app` (the project's own specs).
- **The census.** `tests/e2e/surface-routes.ts` enrolls every
  user-facing route — pattern, concrete seeded path, navigation
  landmarks. The legs iterate the census only. A route joins when
  built, not after it breaks; one
  that cannot yet pass is enrolled with its measured failure beside it.
- **Axe leg** (`qa-axe.spec.ts`) — the rendered accessibility
  verdict above the static floor: axe-core under the WCAG 2.2 AA
  tag set over the census, at the contract widths (390, 768, 1440)
  and in every appearance mode. Bar: zero critical or serious
  violations, per route, width, and mode.
- **Geometry leg** (`qa-geometry.spec.ts`) — no horizontal
  overflow at the contract widths, no element obscured by another,
  no target under the 24×24 floor, primary targets at 44×44 at
  phone width.
- **Truncation ruler** (`qa-truncation.spec.ts`) — rendered text
  against its full text under ellipsis, clip, and line-clamp, plus
  text painted over by an interactive element. Per viewport class,
  never pooled; bar zero clipped or overlapped values. A drive
  reaching no rendered surface measures zero text elements and
  reports a drive failure, not a pass.
- **Block-separation ruler** — for every pair of sibling content
  blocks stacked on a census route, the bounding-box gap between
  consecutive blocks against the surface's section-gap token, at
  the contract widths and in every appearance mode. Below the token
  fails, per route and width, never pooled.
- **Page-growth ruler** — for every covered control on a census
  route (editors, pickers, filter/facet panels), document height
  before and after opening, at the contract widths and on both
  device classes: opening fails when height grows by more than 2px
  with no overlay present, and an editor or picker whose open
  produces no overlay fails on the positive form as well. An overlay
  is an element rendered outside the page flow, over the content
  beneath (sheet, drawer, dialog, anchored panel), actually
  rendered, never a hidden or empty seat; an anchored panel seated
  low may extend the scrollable area and still pass, its growth
  riding the overlay. Per route, width, and
  control, never pooled.
- **Dead-click sweep** (`qa-dead-click.spec.ts`) — every visible,
  enabled control in each route's declared landmarks is clicked for
  real; a click counts only on an observable effect: navigation,
  hash change, dialog opening or closing, the control's own state
  flipping, a popup, or its landmark closing. Mutating or session
  controls are skipped with the reason in the verdict, and scheme
  and self-links are verified by their href contract instead of a click.
- **Parity leg** (`qa-parity.spec.ts`) — where an approved design
  reference exists, the built surface is captured and pixel-diffed
  against it. The manifest (`tests/e2e/parity-views.ts`) carries
  each view's reference, mismatch-ratio limit (default 0.02 of the
  diff canvas), and masked regions, each with a reason; masks
  shrink the priced surface, never forgive
  pixels elsewhere. Per-pixel
  threshold 16/255 per channel. Rows a shorter capture never renders
  count as mismatched. A `pending` view is skipped by name with its
  owning work named; audit mode (`PARITY_AUDIT=1`) diffs every view
  without failing; a view is proven there before its status flips
  to asserted. References are approved artefacts,
  never auto-updated: a reference changes only through the approval
  that changes the design.
- **Findings become pins.** A rendered defect confirmed by a critic
  run or by use becomes a `qa`-family spec pinning the behaviour,
  landing with the fix where the fix is the project's.

### Misclick audit

Periodically — and whenever a surface gains committing controls —
inventory every committing control and classify it by reversibility:
**A**, one tap and irreversible, or bulk; **B**, costly to reverse;
**C**, safe. The inventory lives with the frontend spec; class A and
B controls route through the guard kit (`docs/method/primitives.md`) or
carry a written exemption. Seed finding, recorded before any
inventory exists: no confirm dialog on a committing surface is
itself the headline — "no guards found" is the first row, not a pass.

### Production-shaped fixtures

Test fakes are built from real captured payloads, preserving
production structure — labelled pairs, grouped and composite fields,
empty and missing members; a simplifying fake that flattens that
structure is rejected. Each parser, join, and serializer keeps at
least one production-shaped specimen (the sample's is
`tests/fixtures/model-payload.json`; `tests/platform/test_fixtures.py`
pins the builder's output to its shape). Refresh the capture in the
same change that learns the real shape changed.

### External asset preflight

An externally referenced image is shipped only after a browser-like
probe passes: final 2xx, image content type and magic bytes, no
hotlink refusal under a cross-origin referer, no watermark, no
expiring or redirecting URL. The result is recorded with the asset's
entry in `frontend/assets-manifest.json`. A CDN thumbnail is a
preview, never the durable copy; a selected asset is ingested into
project-owned storage.

## Denylist provisioning

Personal literals live in an untracked plain-text file, one per
line (blank lines and `#` comments ignored). Resolution: the
file named by `STARTER_DENYLIST_FILE` wins — set but unreadable
resolves to no list and does **not** fall back; otherwise the
default `var/config/denylist.txt` applies when present. That env
var and default path are the whole provisioning surface; an env
alias naming its own list copy is a divergence to collapse.

The lists split by ground. The platform list is homed on the
platform ground — the spec and the platform trees it grounds — not
in a content tree. A repo layer serves that repo's own gates,
minimal and named per repo. Ground follows the trees a
literal must convict in: instance-shaped content (an instance's
names, issued identifiers) to that instance's layer; the
personal-identifying class (owner's name, mailboxes) on every
ground (shared ground where inherited, a layer's named minimal
content where not). The denylist's residual role is
that class, which the shape scanners do not cover. The end state
is the layered form, not one flat list for every tree.

A layer resolves beside its ground: `denylist.repo.txt` next to the
resolved ground file, unioned with the ground on read when present;
a tree with no layer enforces the ground alone. Collapsing divergent lists
takes their union — no literal dropped, none leaving except by
deliberate removal, never by convergence; a move between ground and
layer is verified by set equality of the union before and after. A
repo's own layer may allow its own instance name: the ban binds
generic and platform trees, not the instance's own home. With a
list provisioned, every hit is an error
finding: rule, path, line — the literal and the line's content are
never printed, and the list file itself is never scanned; with no
list, nothing is reported. In conversion mode the denylist
is provisioned from the predecessor's personal literals at conversion
time (see `docs/method/conversion.md`).

Scope, stated on the leg's face: this leg reads the whole
tracked surface against the personal-literal class only.
It does not read the tracked-code class (content that
fingerprints a programme's live work), which the
programme-token leg below and the combination census
carry. A clean result here is a clean literal leg, never
a clean tree.

## Programme contract tokens

The tracked-code class leg. A programme's contract
tokens — its env prefixes, its input names, its state
homes: specific strings, never public words — live in an
untracked plain-text file, one per line (blank lines and
`#` comments ignored), provisioned per repo the way the
denylist is: the file named by
`STARTER_PROGRAMME_TOKENS_FILE` wins — set but unreadable
resolves to no inventory and does **not** fall back;
otherwise the default `var/config/programme-tokens.txt`
applies when present. The inventory names the programmes
whose live work must not stand in this repo's tracked
tree, the repo's own programme's tokens among them where
its machinery is generic: a token standing in tracked
content is foreign content in that tree regardless of
which programme it names. Matching is exact containment:
a token is a specific string and matches as provisioned,
never case-folded. With an inventory provisioned, every
hit is an error finding: rule, path, line — the token and
the line's content are never printed, and the inventory
file itself is never scanned; with no inventory, nothing
is reported. The leg's population is the tracked text
surface entire; its exclusion, stated on its face, is
combination content (a programme's term beside a specimen
shape, neither a provisioned token), which the census
population over tracked files carries as the detection
surface, its findings escalating for classification.

## Repository-set provisioning

The sibling repositories tracked code may not
name live in an untracked plain-text file, one name per line (blank
lines and `#` comments ignored): the file named by
`STARTER_REPO_SET_FILE` wins — set but unreadable resolves to no set
and does **not** fall back; otherwise the default
`var/config/repo-set.txt` applies when present. With a set
provisioned, a tracked code file naming another repository in the
set is an error finding (rule `portability/external-repo-ref`); the
repo's own name is not an external reference, and docs and data are
outside the leg's population. Repositories are referenced through
registry/config data, never literals. The one exception is
a declared carrier: a data carrier homed in a code file (a registry
module whose data is repository names), named in the scanner's
exception registry, declaring each name by directive — one exact
string and its reason; a directive in any other file is misuse and
itself a finding. With no set, the leg reports nothing.

## Instance content in data populations

Tracked fixtures, job definitions, registers, and seed/sample data
carry generic placeholders only. Instance-shaped content in
those populations — a real mailbox, a real run record, an instance's
names and facts — is a finding of the same class as a literal in
code, convicted by the same legs (denylist, programme tokens,
repo set, path anchors, credential shapes), and none is exempt
from a text scanner's population. A bare export of the tree, read
cold, yields no profile of any instance or person.

## Example configs — patterns noted, not implemented

Documented patterns from larger repos, deliberately not code:

- **Import-graph lineage targeting.** Reverse-dependency BFS over a
  cached AST import graph; prose-only changes detected by comparing
  docstring-stripped AST dumps, root-config changes forcing the
  full suite.
- **Self-tuning worker calibration.** Scope-keyed timing profiles
  choose the xdist worker count, capped by a memory ceiling. The
  starter keeps `--workers` explicit instead.
- **SQL-interpolation dataflow scanner.** Safety proved at the query
  sink (escaping-helper whitelists, rebinding-aware locals, audited
  per-module exemptions with written safety claims).
- **Governed-literal / single-owner scanners.** Constant-folding AST
  checks: a shared default's value may not reappear at governed call
  sites or be redefined outside its owner module.
- **Regex-builder DSL + identifier tokenization.** Multi-branch
  alternations go through a builder that orders longest-first and
  anchors; name-matching scanners tokenize identifiers
  (snake/camel split) before matching.
