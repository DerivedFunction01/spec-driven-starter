# Plan template

Plans live in the plans directory the repo's registration
names, one file per plan, named with a date prefix and a slug. Copy
this skeleton. A plan without its Formation declaration is
unfinished, in the same form as the parallelization ruling
(`../supervision-rules.md`, Plan shape and fan-out).

```text
# <Title>

Status: draft

## Formation
<The plan's formation groups by intent, the shared
worktree each group builds in, and the branch and
worktree population the plan will stand at.>

## Objective
<One paragraph: the outcome, not the activity.>

## Rulings
- <Each settled decision the implementation must honor, with
  its source: the pointer to the ruling's own record, which
  carries its date. Rulings bind; a step that contradicts
  one stops and surfaces instead of improvising.>

## Steps

### Step 1 — <name>
<What is built or changed, in the codebase's own terms.>
files: <the files touched>
verify: <the command or check whose result proves the step>
done when: <the observable end state>
est: <the step's completion-time estimate>

## Open questions
- [ ] <A question only the owner can rule on>
  Recommendation: <the recommended answer, with its price>
  <!-- wb-question
  id=<slug>
  type=choice
  options=<a> | <b>
  recommended=<a>
  answer=
  -->

## Critical files
- <file> — <why it matters to this plan>
```

## Conversion mode (skip when `Mode: greenfield`)

A conversion plan opens with a preamble block, before Step 1:

```text
## Conversion preamble
Predecessor: <name and revision>
Dossier: <characterization dossier location>
Keep / change / drop: <table location in the spec extraction>
```

- **Step 0 is characterization**: the dossier is complete and
  the golden fixtures are captured from the running
  predecessor. Step 0 gates every later step — no other step
  starts until it is done.
- Each step's `verify:` names its parity evidence in addition
  to the gate: the fixture diff result (byte-identical, or the
  diffs enumerated and explained). A deliberate behavior change
  cites its change ruling and lands with its spec amendment in
  the same change.
- The final step is the swap (`../conversion.md`): safety
  bundle taken, checksum manifest written, swap in place,
  preserved files verified byte-identical against the manifest.

## Intake-gated scope

A plan whose work crosses a conditional question the project's
intake answered no (a first form, a first integration, a first
persistent store) cites the intake record in its Rulings and
re-opens that one question there — the conditional material the
yes activates is named in the affected step, so the plan, not
memory, carries why the new machinery appears.

## Working a plan

- Create one todo per step through the project's todo harness
  *before* starting; move each at its transition
  (todo -> doing -> done / blocked). A blocked step is marked
  blocked with the reason the moment it blocks.
- Arming a step carries a status-update interval (15 minutes
  for delegated or fast-moving work, 30 otherwise, never
  longer): it checks the work and surfaces milestones, stalls,
  blockers, and completion only.
- Verify means run it: each step's `verify:` is executed and
  its result recorded, not asserted.
- Gate scope is ruled: verification runs the change-aware
  gate scoped to the delta's affected modules. A full check
  (`check.py --all` or an equivalent whole-suite run) is run
  only when the user stated it for that work — never as a
  default, and never written into a plan unbidden.

## Closeout

In the same pass that lands the last step: set the plan's
`Status:` to `complete` (or `superseded`), and move the file to
the finished archive under the plans directory. Work beyond
the plan's scope becomes a followup plan carrying only the
remainder; the landed plan archives naming the followup. A
completed plan is never edited again — later verification and
deployment ride its todo files.
