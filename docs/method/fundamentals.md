# Fundamentals — field-kit inventory (sample)

The layout authority for the sample domain. A real project
rewrites this file for its own domain, keeping the structure:
organizing principle, tree, import rule, seams, and warrant for
each rule. A two-track project whose fundamentals are read
independently may split the file per
track — `fundamentals-<track>.md` beside it in `docs/`, each
half keeping the structure; the split is a named form.

## Organizing principle: group by intent

Code is grouped by what it is about (kits, items, readiness),
inside layer tiers. Grouping by
technical kind across all intents is prohibited: it scatters one
intent across five trees. Extraction groups by intent too:
reporting surfaces derive from the product's served sources, never
a private query path.

## The tree

```text
backend/
  foundation/   settings, errors, ids. Imports nothing internal.
  domain/       pure rules: kit completeness, readiness status.
  infra/        the store (JSON file or memory), file I/O.
  services/     the model builder: one function per API section.
  apps/         the HTTP server: parse, wire, dispatch. No logic.
frontend/       static client; consumes API.md only.
ops/            the supervision kit: unit template, installer,
                serve script, watchdog (see below).
```

## Import rule

`apps` may import `services`, `infra`, `domain`, `foundation`.
`services` may import `infra`, `domain`, `foundation`.
`infra` may import `domain`, `foundation`.
`domain` may import `foundation` only.
`foundation` imports nothing internal.
No upward imports, no cycles, no reexports: import from the leaf.

## Seams

- **Settings seam.** `backend/foundation/settings.py` is the only
  module that reads the environment. Host, port, unit name,
  environment identity, data path, and thresholds resolve there,
  with defaults a fresh clone runs on.
- **API seam.** `API.md` is the only contract with the frontend.
- **Store seam.** `backend/infra/store.py` defines the store
  interface; services depend on the interface, so file, memory, and
  test-fake stores are interchangeable.

## Supervision

Conforms to the restart-survival contract, `SPEC.md`,
`survival-contract: v1`.

An always-on server is supervised, never merely started. Hosts are
replaceable wholesale: system configuration outside the repo is
wiped and every unsupervised process dies with it, silently. The kit
in `ops/` is the mechanism: a unit template rendered at install time
from the settings seam, an installer that re-renders it on a bare
host, a serve script delegating to the supervisor when installed,
and a watchdog restore ladder an external keeper polls
every few minutes (downtime bounded by that cadence plus ladder
time). The supervisor contract is abstract — starts at boot, restarts
on failure, health-probed by the keeper — so a non-systemd host
supplies its own renderer. Successful restores are silent; only
ladder failure surfaces. An answering port alone never counts as
recovered: the responder must be the supervised unit's own process,
and a foreign process holding the port fails loud. The health probe
bounds the whole read under a hard budget. Repair shapes are
distinct: unit-absent is installed and *started* on a long restore
window; a loaded unit is *restarted*; restarting a never-loaded
unit is spent motion.

## Standing rules

Rules every project from this starter carries; the conditional
rules below bind only on a yes intake answer.

### State, sources, and served truth

- **Settings-as-policy.** A legitimate either/or behavior is an
  admin setting with a safe default, not a ruling: capabilities
  ship off, thresholds are admin numbers seeded from config. A
  setting chooses *which* flow runs in front of a terminal
  commit, never *whether* a flow runs.
- **Cached display, live gate.** Displays may read from a cache;
  commit gates always re-derive live. Four cache classes:
  versioned documents (keyed by version), live aggregates
  (short-lived, age-labeled), per-request (never
  outlives the request), and never (authorization, balances at
  commit, anything a stale read could mis-sell). A display that
  cannot name its class is a defect.
- **Honest absence.** Blank means unrecorded — never zero, never
  back-solved from a derived figure. A variance, percentage, or
  expectation is served only where both sides exist; otherwise the
  surface serves the side it has and names the other absent.
- **Presence checks do not fail loud.** The mechanism rule beside
  honest absence (semantics): a presence check never
  answers with an exception. Where a field or source is missing, the
  surface serves what it has, the missing part as null, and a partial
  marker. Failing loud remains the shape for integrity and safety
  refusals — a corrupt record, a refused write — never for a missing
  field.
- **Heavy APIs are decomposed.** A heavy read is never one monolithic
  call: it is paginated or batched, each portion its own call with
  its own result. The client matches: no singular loading state —
  each portion renders when its own call lands.
- **One source per constant.** Every changeable value — caps,
  thresholds, budgets, cadences, ports, paths — has exactly one
  machine source (the settings seam, a config file, a scanner
  constant, a served payload). Documents name the source and state
  the rule; they never restate the value. A test pinning
  its source's value is a proof, not a copy; an external standard's
  named level is a name, not a tunable — the tunable numbers under it
  live in the config source. The gate's restated-value scan
  enforces this over the docs. The discipline covers every dynamic
  fact, not only constants: an enumeration, a count, or a number
  whose owner is a module, a register, or a check's output is
  pointed at, never restated, in any contract or living document —
  a restatement stands only where the site states its need, and a
  dated record quoting the value as evidence is a record, not a
  restatement. The wider class stands as a named item in the
  governance hygiene scan.
- **Environment separation for state.** Production, development,
  and test resolve to distinct state roots and distinct
  credentials through the settings seam. A dev or test
  configuration that resolves to production state is refused at
  resolution. The active environment's identity is a served fact
  wherever state shows.

### Surfaces and safety

- **Ports refuse honestly; assembly tells the truth.** A
  capability not yet graduated sits behind a port and refuses — a
  named error, never a pretending stub. The assembly serves
  which adapter is live for each port, and an admin surface states
  it. Graduation swaps the adapter behind the port; callers never
  change.
- **Security baseline.** One named list, checked in the gate
  (`docs/checks.md`): secure defaults (debug and verbose errors
  off in production); security response headers set once at the
  edge or shell; authorization
  checked per object and per function, never by an id from the
  request alone; parameterized data access only; login and
  sensitive endpoints rate-limited; sessions invalidated on logout
  and rotated on privilege change; a dependency and supply-chain
  scan in the gate.
- **Accessibility target and floors.** The spec names its
  conformance target — WCAG 2.2 AA by default for user-facing UI,
  overridable in the spec with the reason recorded. The token and
  primitive layer carries the floors: text contrast at least 4.5:1
  (3:1 for large text and controls), visible focus never fully
  obscured, pointer targets at least 24×24 CSS px, reflow at
  320 px, no information by color alone, and authentication
  that never depends on memory or puzzle tests and permits paste
  and password managers. Testing is two-layer: the gate scan is a
  regression net, and a manual
  keyboard-plus-screen-reader pass over the core flows is a
  landing requirement — a clean scan is never reported as
  "accessible". For a project carrying the starter UI kit
  (`ui-kit/`), the floors are mechanism, not prose: the contrast
  gate (`ui-kit/tools/verify-contrast.mjs`) and the rendered legs
  (`docs/checks.md`) enforce them, and a compliance claim cites
  their pair counts and verdicts, not this paragraph.

### Words and work

- **One instruction source.** The canonical agent instructions for a
  repo live in one file (`AGENTS.md`). Every other harness's file is
  a thin pointer to it, never a second copy. Reusable project
  procedures live as portable `SKILL.md` playbooks in the open
  agent-skills format.
- **One glossary.** Domain terms are defined once in the glossary
  (template: `templates/glossary-template.md`): plain-word definition,
  exact technical name, one example.
  Specs, plans, code names, and UI copy use glossary terms exactly;
  a concept with no entry is named and entered before it is built
  on, and a term argued about is defined in the same pass.
- **Docs and comments state the present.** A living document — an
  agent instructions file, a spec or repo document, a README, a live
  plan, a memory file — states the present truth, and
  a correction rewrites the entry it corrects in place in the same
  edit. An entry recording what used to be true,
  what it superseded, or when it changed is a defect. Living
  documents, code comments, and docstrings carry no dates: no date
  stamps, dated entry tags, or date parentheticals; a comment that
  needs a date is rewritten to state the rule or reason itself.
  Dates as data are untouched: string literals, code spans and
  fenced blocks, fixtures, test specimens, served values,
  and date-carrying identifiers are data. Archives are
  records, not documents: finished plans, run
  logs, dated logs, and audit and gate records keep their form and
  dates. A gate scanner, on by default, enforces this over tracked
  living documents and code; archive paths are excluded by directory
  convention only, never by a register of exempt files.
- **Nothing builds from a wish.** A wish states an outcome without
  rules; a spec states rules, constraints, edge cases, failure
  paths, and decisions. A wish becomes buildable
  only through a planning pass ending in a decision list, adopted
  by a ruling; the ruling's record carries its date, and no
  document face states it. A provisional default is not a ruling.
  Undecided questions wait in the spec's register of open
  decisions, never in a builder's assumption.
- **One interpreter.** All of a repo's automation executes under
  the repo's own interpreter; the system interpreter is never the
  runtime for repo work. A result produced under any other
  interpreter is not evidence about the repo.
- **Branch transport to venues.** Where jobs run on a remote venue, a
  committed tree reaches the venue as a branch on origin: the job's
  manifest declares the branch and its full expected SHA, and the
  checkout asserts its HEAD equals the
  announced SHA before anything runs. A snapshot bundle is the fallback
  for an uncommitted tree, declared by naming no transport,
  never substituted mid-launch. A branch is transport only, never a
  landing: the run is judged on the tree at its announced SHA, and
  transport branches are deleted from origin when the work is done.
  Untracked provisioned material — keys, denylists, kit files — never
  rides a branch; it moves on the upload and plant channel. Grouped
  changes share one worktree, one branch, and its transport; every
  run record stamps the transport kind used.
- **The cap is a backstop.** A file approaching its size cap is
  already a defect: the cap catches a decomposition that was missed.
  When a file nears the cap, decompose it along its real seams as
  defect work; never route new code around it as the
  resolution, and never let "the next change forces the split" stand
  as the plan.

## Conditional rules (intake-gated)

Each rule below exists only when its intake answer is yes (the
intake record in the project's spec cites this section).

- **Possession-based authorization** — applies when the intake
  answers yes to *emails self-service access or recovery links*. A
  self-service link carries a hashed, single-object, expiring
  token; a bare id never authorizes. Recovery verifies against the
  contact on the record and answers uniformly whether or not a
  match exists.
- **Submission-data stability** — applies when the intake answers
  yes to *takes form submissions*. A field's id and meaning are
  stable once submissions exist; rewording or re-purposing a field
  creates a new field, and the change record states that new answers
  are no longer comparable with earlier ones. Reporting maps each
  answer to its field label, shows the respondent count per field,
  and keeps missing answers visible — never a total back-solved over
  silent gaps. (What a form may ask is the form specification
  primitive in `docs/method/primitives.md`.)
- **Third-party integration record** — applies when the intake
  answers yes to *integrates third-party services*. Each service
  gets one record (template: `templates/integration-template.md`)
  built from the provider's official docs, not memory: hosts, auth
  scheme, least scope requested, where the credential lives, and
  which operations are verified versus untested. Untested is
  labeled, never implied working; the first real call is a harmless
  read, and it is the proof. Clients are pinned
  and vetted before install.
- **Personal-data inventory** — applies when the intake answers yes
  to *collects personal data*. Before features, the spec carries an
  inventory: each field's purpose and necessity, who can see it,
  and its retention period. Collection is
  the minimum per purpose, optional fields are genuinely optional,
  and defaults never expose data publicly. Retention is enforced by
  an automated deletion or anonymization job whose report is
  reviewed. Export and deletion of one person's data are designed
  operations.
- **Performance budgets** — applies at full strength when the intake
  answers yes to *pages are public or conversion-critical*; other
  projects carry a lighter budget. Each
  template gets a budget in the spec — script, image, font, and total
  weight limits — enforced in the gate. Field targets are the Core Web Vitals
  thresholds (LCP, INP, CLS) at the 75th percentile, mobile and desktop
  separately; their values live in the budgets config
  (`frontend/budgets.json`), the single source; overrides go there,
  with the reason in the spec. Lab and field
  results are reported as different facts; a lab pass never settles the
  field number. Images ship responsive in modern formats with
  dimensions set, fonts are self-hosted, third-party scripts load
  deferred.
- **Result-preserving performance work** — an improvement that
  preserves results needs no separate approval: identical output is
  its proof burden; differing output makes it a behavior
  change, ruled as one. The proof is read on a drawn sample sized to
  the claim; a byte-for-byte comparison over the full output set runs
  only when the user stated it for that work. The
  work runs as a named pass (see `docs/method/method.md`, post-landing
  passes): profile first, one variable at a time, identical output
  and measured gain in that order.
- **Imagery discipline** — applies when the intake answers yes to
  *ships imagery or accepts user media*. No AI-generated or
  watermarked binary graphics (SVG exempt); binaries come from the
  project's own library or recorded mechanical derivations of it.
  Every asset is manifest-referenced — an unregistered asset is
  a build error. User media uses the metadata/payload split of the
  media contract in `docs/method/primitives.md`.

## Warrants

- One seam: a second, client-side domain model disagreed with the
  first and both shipped; `API.md`'s backend-owns-semantics rule is
  the answer.
- Settings in one module: scattered machine assumptions made a
  program fail on a second machine, unexplained.
- Small files, mechanically capped: a single living document and
  code tree became unreviewable; the gate's length and folder-density
  caps are the mechanical form.
- Supervision: a hand-started companion server died with its host
  repeatedly, silently.
- Behavior ruled instead of configured: one-off rulings were
  re-litigated per deployment.
- A port that pretended: a stub shipped a silent no-op as a feature.
- Instructions in two files: copied instructions drifted into quiet
  disagreement.
