# The rendered snapshot contract

The rendered family grades rendered surfaces — overflow, clipping,
overlap, dead controls, accessibility of the live DOM — that no
static scan can see. Its form is the discipline: **the gate never
renders. It consumes evidence.** A capture act outside the gate
renders the surface and records what it measured; the family's
consumers grade the record. This keeps the gate fast, and makes
missing or stale evidence a failure rather than an absence.

## Who captures

Capture is the consuming programme's act, run outside the gate
before the gate is asked for a verdict: in its build or e2e step,
on the machine that serves or builds the surface. The reference
capture is `tools/gate/capture-rendered.mjs` (system Node, no
dependencies; it drives a headless Chromium over the DevTools
protocol). Any other instrument may capture instead, provided its
snapshots satisfy this contract; every snapshot names its
instrument, so the evidence always says what produced it.

A programme with no rendered surface does not carry the family.
A programme that carries a consumer owes its snapshot: carrying
the leg without the evidence is a failure by design, never a
configuration the gate works around.

## The snapshot form

One file per family, at `evidence/<family>.json` under the tree
being graded. The machine-readable form is the data file
`tools/gate/rendered-snapshot-schema.json`; every consumer
validates its snapshot against it. The envelope:

- `schema` — the contract's schema id (`rendered-evidence-v1`).
- `scanner` — the family name; a snapshot filed under another
  family's name is invalid for this one.
- `captured_at` — when the capture ran.
- `artifact` — what was rendered (a path in the tree, or the
  served surface's name where no tree file stands for it).
- `artifact_sha256` — the fingerprint of the artifact file at
  capture time, where the artifact is a file in the tree.
- `instrument` — what captured: tool and browser, in one line.
- `facts` — the family's measured facts, per the schema's
  per-family requirements. Consumers grade only what the
  snapshot carries; a fact the family needs and the snapshot
  lacks makes the snapshot invalid, not the check silent.
- `violations` — the capture's recorded violations: strings, or
  objects with a `message` and optional `surface` / `viewport`.
  Each violation is one error finding in the consumer's verdict.

## Widths, states, and surfaces

Which surfaces, widths, and states a capture covers is the
programme's declaration, carried in a data file — the capture
configuration at `evidence/capture.json` — never in consumer
code. The snapshot records the viewports and states it actually
covered inside its facts, so a verdict can be read against the
coverage that produced it. A capture that covers less than the
configuration declares is a capture defect, visible in the
snapshot's own facts.

## Freshness

A snapshot is evidence about one artifact at one moment. Where
the artifact is a file in the tree, the consumer recomputes its
fingerprint on every run: a mismatch is a **stale-snapshot**
error, and the recorded violations still grade. Where no
fingerprint can be checked (the artifact is not a tree file, or
none was recorded), the consumer reports freshness as
unverified — a notice, never a silent pass and never a failure.

## Fail-closed

- Snapshot missing: one error, category `missing-snapshot`.
  The leg fails; nothing is skipped.
- Snapshot unparsable or schema-invalid: one error per problem,
  category `invalid-snapshot`, each problem named.
- Snapshot stale: error, category `stale-snapshot`.
- Violations recorded: one error each, category
  `<family>-violation`.

There is no waiver form inside the family. A violation the
programme accepts is cured in the surface or the capture, or
the family is not carried; the register of accepted risk lives
with the programme, not in the snapshot.

## The families

| Family | Grades | Facts it requires |
| --- | --- | --- |
| `axe` | An automated accessibility audit's recorded violations over the live DOM | the checks run, and the audit's counts |
| `block-separation` | Sibling sections and cards that overlap or lose their separation | sections checked, overlap pairs |
| `dead-click` | Visible controls that fail to respond, and page errors raised while sweeping them | controls seen, controls clicked, page errors |
| `geometry` | Horizontal overflow, containment, and rendered sparsity at each captured viewport | one capture record per viewport: scroll width, overflow, body text length |
| `page-growth` | Height growth and overflow as the viewport narrows | capture records at two or more viewports: height, overflow |
| `parity` | The same surface under its declared states (widths, themes) presenting the same content: no state drops what another carries, and any declared expected background holds | one state record per state: body text length, computed background |
| `truncation` | Visible text clipped against its full text | elements checked, clipped count |

## The reference capture

`tools/gate/capture-rendered.mjs` is the reference capture: it renders
the declared artifact in a headless Chromium over the DevTools
protocol (system Node only, no dependencies) and writes one evidence
snapshot per family under `evidence/`.

    node tools/gate/capture-rendered.mjs [--target <dir>]
      [--config <capture.json>] [--out-dir <dir>]

Browser discovery, in order: the CHROMIUM_PATH binary when named, the
Playwright cache's headless shells, full Chromium builds, and the
system install paths. The system paths are the discovery mechanism;
each is declared in the file as a portability exception, per exact
string, under the portability scanner's registry.
