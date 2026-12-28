# The Method

Spec-driven development in six moves.

## Before move 1: the pre-build conversation (greenfield)

A greenfield project starts with a structured planning conversation
before any spec work: one question at a time, vague answers get
pushback, not transcription — the named user, stuff, and actions are
the answer. It works a fixed inventory until scope is explicit in
*and* out:

- **Product** — audience, job, what success looks like, deliberate
  non-scope.
- **Technical** — data it keeps, integrations, always-on or invoked,
  where it runs.
- **Design** — surfaces and their states, references, imagery, register.
- **Process** — who rules on gates, how work ships, the landing proof.

The **audience-and-persistence declaration** is asked on every project:
who uses the app, whether entries are saved, and whether it needs a
public link, a custom domain, or a team — the hosting shape follows, and
tradeoffs (public link versus saved data) are ruled explicitly. It also
classifies each store — regenerable, local-durable, or
shared-production — the class decides the migration and backup
machinery. The **conditional questions** are asked only when their
trigger is in play:

| Question (asked when the trigger is in play) | A yes activates |
| --- | --- |
| The project takes form submissions | Form specification primitive; submission-data stability rule |
| The project books appointments or slots | Time-and-booking primitive |
| The project quotes prices | Price-and-terms quote primitive |
| Records carry more than one lifecycle | Orthogonal state axes primitive |
| The project integrates third-party services | One integration record per service |
| The project syncs state to an external system | Sync lifecycle primitive |
| The project offers a demo or specimen sign-in | Specimen seed primitive |
| The project ships a UI shell with editable views | Brand-link dirty guard primitive |
| The project emails self-service access or recovery links | Possession-based authorization rule |
| The project ships imagery or accepts user media | Imagery discipline; media store-port contract |
| The project references external assets | External asset preflight check |
| The project ships layout-bearing deliverables | Rendered-output verification |
| The project collects personal data | Personal-data inventory in the spec |
| The project keeps state that rebuilds from source | Persistence class: regenerable — no migration machinery, recorded as a decision |
| The project keeps durable state on one machine | Persistence class: local-durable — migration policy (versioned local transforms) |
| The project keeps a persistent database with live data | Persistence class: shared-production — migration policy in full; expand–contract primitive |
| The project keeps persistent user data worth restoring | Backup and restore-rehearsal rule |
| The site must be found by search | Discoverability file |
| Pages are public or conversion-critical | Full performance budgets (otherwise a lighter budget) |
| The project is a design-led build, or its market has visible reference apps | Inspiration pin board |
| The project's readers include non- or beginner coders | Plain-language register |

Every answer is recorded in the project's spec (the intake record in
`templates/spec-template.md`), with its scope. A yes creates exactly the
sections, templates, and primitives it names — in that project, not in
the starter's defaults; a no leaves no trace. Asked once, here or at
conversion intake; a feature that later crosses a trigger re-opens that
one question.

The conversation ends by generating the project's starting files from
the recorded answers: for each template, the generation prompt is the
same shape — *from the intake record, draft
this file: carry over every recorded answer verbatim where the template
asks for it, mark each claim the record does not settle as an open
question in the file's own format, and invent nothing the record does
not contain.* A draft the record cannot support is a finding about the
conversation, never a detail to improvise.

Conversion projects run the counterpart intake in `docs/method/conversion.md`;
the questions and the declaration are the same.

## Wishes and specs

A **wish** is a desired outcome stated without rules. A **spec** states
the rules, constraints, edge cases, and failure paths, and names its
decisions. Nothing builds from a wish. A planning pass converts it: it
works out the rules the outcome implies and ends in a **decision list**
— the open questions, each owned by whoever has standing to answer it.
The spec is adopted by a **ruling** on that list; only then does a
build implement it. A provisional default offered during the pass is not
a ruling, and silence is not one either. Unruled questions wait in the
spec's register of open decisions, never settled by a builder's
assumption.

The doctrine lives in the repo, not in the builder's memory: each
project's fundamentals carry the standing rule (the template keeps the
section).

## 1. Reverse-engineer the spec from the evidence

When a predecessor exists, it is the oracle: what it *does* — shipped
code and observed behavior — evidences what the successor must do, and
what it got *wrong* is catalogued too. Where a predecessor document and
its code disagree, the code wins, and the extraction says so. With no
predecessor, the same discipline applies to the problem statement, the
data, and any reference material: the spec records evidence and
citations, never aspirations.

A project declares its mode in `SPEC.md` — `greenfield` (the default) or
`conversion`. Conversion adds a characterization-first track on top of
this move: the predecessor is inventoried, its failure modes catalogued,
and its behavior captured as golden fixtures before the track specs are
extracted. Read `docs/method/conversion.md` first.

The spec is many small files behind an index (`SPEC.md`) carrying no
content of its own. No file grows past the gate's length cap;
outgrowing material gets its own file and an index row. Section
numbering, once published, is stable: amendments keep numbering and
land as present-state edits of the body they amend; an amendment's
date and the ruling or evidence behind it live in the change record,
never as a dated layer in the document. A behavior change amends the
spec in the same change that implements it. Tracked documents state
the present (full form in the fundamentals): the fold into the body
is the amendment act itself, not a deferred pass. Exception: a versioned
contract's amendment record keeps its layers.

## 2. Split tracks, join them at one seam

Work splits into tracks (here: backend and frontend) with separate spec
files and separate fundamentals. They meet at exactly one contract —
`API.md` — a shared, versioned document, not a third spec. Neither
track imports the
other's code, reads the other's internals, or grows a side channel. A
contract change is a versioned amendment, never a silent drift on one
side.

Each track has a **gate**: the owner rules on its spec before
application code begins. Documentation, plans, and harness files are
not application code.

## 3. Fundamentals and primitives before features

Each track keeps a fundamentals document: its layering, seams,
conventions, and the predecessor evidence each rule answers.

Shared building blocks are named once in a primitives document
(`docs/method/primitives.md`): the settings seam, the store interface, the
model builder, the gate, the plan file. Features are composed from
primitives; a feature needing a new primitive adds it there first.

## 4. Layer downward only

Code is grouped by intent inside layer tiers that say what it may
touch:

```text
apps        callers and the composition root: parse, wire, dispatch
services    orchestration and the read side: model builders, actions
infra       machinery: stores, file I/O, egress — knows how, never why
domain      pure rules and types: no I/O, no clock, no environment
foundation  the seam layer: settings, paths, ids, errors
```

Imports point downward only; the graph is acyclic. A file in the wrong
folder is a defect, not a style preference. The backend owns all
semantics — derivations, joins, status computation, machine-enum to
human-label mappings — served display-ready. The frontend renders; its
only computation is arithmetic over served values. A value the frontend
needs but the model does not carry is an API gap filed against the
backend, never a client-side patch.

## 5. Plans are the work record

Every implementation is a plan file (syntax:
`templates/plan-template.md`): objective, rulings, steps with files /
verify / done-when, and open questions in the structured question
format. One todo per step, created before work starts, moved at each
transition (todo, doing, done / blocked) — chat is not the progress
record. A plan carries a status-update interval of 15 or 30 minutes,
never longer.

**Plan altitude and timing:** detailed plans are written at the
intent-group level (features group by intent, §3 and each track's
fundamentals), just ahead of that group's build — not for small features
far ahead of their time; an early one goes stale and is re-derived or
wrongly trusted. A group plan states only the rules a small feature
needs to stay coherent with its group, in a line or two; the feature's
detail comes when its group is next up.

**Closeout discipline:** when a plan lands, in the same pass its status
becomes `complete` and the file moves to the finished archive. Remaining
work never holds a landed plan open: it becomes a followup plan, and the
older plan archives naming the followup as its carrier. A completed plan
is never edited again.

## 6. Mockups are specifications

An approved mockup is an exact specification, not inspiration. Mocks
contain only shippable content. Every control has a determined real
behavior — a button no backend serves is not drawn. Anything in an approved mock that real data cannot
reproduce returns as an explicit exception *before* a substitute ships;
honest absence (an empty state, a null) is a legitimate rendering, a
fabricated value never is. The same test governs the live UI. Full
standard: `docs/method/mockup-approval.md`.

The six moves assume the standing rules that follow. Each names where
its record lives; a practice with no record did not happen.

## Demo-first landing

A portion is reported only after it deploys and passes a both-ends smoke
*on the deployment itself*: the public routes, a specimen sign-in where
one exists, and one guarded surface. Reports name the deployed commit
and what to click. Record: the landing note in the portion's plan todo,
with the deployed commit.

**A demo is a working fake.** Where a demo or specimen surface exists,
it runs a fake persona against fake served data, and every control is
functional against the fake — it navigates, filters, saves, and refuses
exactly as the real surface does. An inert control is a defect of the
demo, not a simplification.

## Study pattern

Anything not solid — missing, or carrying friction — gets a before/after
mockup study before it is built (move 6 governs the mock). Defaults are
staged honestly: an off-by-default control is shown off. A before that
cannot be captured is labeled a reproduction, never passed off as a
capture. The owner picks by a copy-back verdict payload; the picked
study is the spec for the build. Full protocol: `docs/study-rounds.md`.
Record: the study artifact and its verdict, in the plan that builds it.

## Artifact lifecycle

A study or mockup artifact is deleted when its subject is implemented,
riding the landing change. Notes and screenshots are the permanent
record. Record: the deletion lands with the implementation it specified.

## Post-landing passes

**Performance pass.** A result-preserving improvement runs without a
separate approval (the standing rule sits in `docs/method/fundamentals.md`); as
a pass: profile first, change one variable at a time, then prove
identical output and the measured gain, in that order.

**Consolidation pass.** A named, recurring cleanup that dissolves what
accretes in log shape — appended sections, flat rule lists: buckets dissolved, logs grouped under named heads, a rule
restated elsewhere trimmed to its delta or a pointer, finished history
compressed out of tracked documents. It changes no rule's
substance; a consolidation that would is an amendment, ruled as one. A
versioned contract's amendment record stays layered (move 1). Cadence is
the project's own ruling, recorded in its spec. Record: the pass's
landing note, naming what folded and what retired.

**Findings become plans.** A sweep, audit, or review is not a result: it
becomes an implementation plan whose every step lands a change, with
result preservation as the proof burden where a step claims it. A
finding with no step behind it is an observation, reported as one.

## Worktree lanes

Feature work builds in sibling worktrees on feature branches — typecheck
and unit tests run in-tree, in the lane. Merges into the main branch
stay serial, ancestry-checked, with the full gate per merge. Ship by
SHA, and verify the ancestry first: before merging a batch, list the
commits since the gated tip (`git log <gated-tip>..<merge-SHA>`) —
merging by SHA freezes the batch against later commits but not commits
a lane already stacked under it. Lanes
never commit to the shared branch; the coordinating agent gates,
commits, and verifies. Record: the bundle's todo files, one per lane
step.

## Parallel by default

Work that can run in parallel — lanes, tests, gates, compute — never
runs serially for convenience. Serial order binds only where a shared
reference makes it a correctness gate. A long serial run of
parallelizable work is a defect to report, not a pace to accept.
Product concurrency
differs: a product that is itself concurrent names its model in its
spec.

## Unit decomposition and build order

Work is cut into units: one visible, verifiable result, within one
system boundary, buildable in one session. Adjacent units with no
standalone result between them merge. Order: dependencies first;
security before the functionality it protects; backend before frontend
wiring; UI shells before real data; packages installed just-in-time, in
the unit that first needs them. Record: the plan's step list is the unit
list — a step that fails the unit test is re-cut, not endured.

## Diagnosis loop

A hard bug or regression is worked in one fixed order: reproduce;
minimise; rank a few hypotheses; instrument one variable at a time; fix;
add the regression test; clean up the instrumentation. No fix is
attempted before the reproduction exists, and
two variables are never changed in one step. Record: a short post-mortem
note with the fix (reproduction, hypothesis held, regression test).

## Redesign lens

A class that has grown bloated or friction-causing is redesigned, not
patched around: the redesign names the fitting Gang-of-Four pattern for
the friction, and is judged against the pattern it names.

## Verify in the target runtime

Before an environment failure is diagnosed, name the process that will
run the work — supervisor unit, cron, deployed serve — recording its
home, PATH, working directory, user, and interpreter differences from a
dev shell. A shell result is a hypothesis about that runtime,
never proof; a health response alone does not prove a restart or a fix.
Fixes land in the durable template or config that recreates the service.
Reports separate target-proven from shell-proven. Record: the run
record, marked with which kind of proof each claim carries.

## Rendered-output verification

*Active when the intake answers yes to: ships layout-bearing
deliverables.* Anything whose value is its layout — a page, a PDF, a
confirmation — is verified from its rendered form (screenshot, rendered
page, live deployment), not from source or extracted text; text
extraction is for wording checks only. A build that could not render is
reported as unchecked in that respect, never as passed or as absent
content. Record: the rendered evidence cited in the landing note.

## Release and rollback discipline

Build once; promote the same artifact through every environment — only
injected configuration differs. A release is an immutable, addressable
unit (artifact plus config) whose rollback is prepared *before* it
ships: previous artifact retained, migrations backward-compatible with
the previous release (expand–contract, `docs/method/primitives.md`), rollback
rehearsed in staging. A failed post-deploy smoke or symptom alert
triggers the prepared rollback, not an improvised fix forward. Record:
the release entry in the run record, naming artifact, config, and the
rollback prepared.

## Alert on symptoms, budget the errors

*Active for always-on services (asked via the service flavor).* The
service declares a small set of user-facing objectives (indicator,
target, window) and the error budget that follows. Alerts page on
symptoms users feel: burn rate against that budget, in fast and slow
windows. Cause signals (CPU, queue depth, restarts) go to dashboards and
tickets, never pages. An exhausted budget is a recorded state that
changes what ships next. Record: the objectives and the budget state, in
the service's run record.

## Backup is a restore rehearsal

*Active when the intake answers yes to: persistent user data worth
restoring.* The spec names a recovery objective (tolerable loss, restore
time); the assembly carries a backup mechanism, and a scheduled
rehearsal restores it into a scratch environment and proves it byte- or
record-identical. An untested backup is reported as no backup. Record:
rehearsal results in the run record.

## Enforcement, not memory

Each rule above has a mechanism: the gate (`check.py`) enforces the line
cap, the folder-density cap, and portability; the settings seam is one
module a reviewer can grep for. A rule that recurs as a correction gets
turned into a mechanism.
