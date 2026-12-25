# Client handover — census and coverage

What a client receives at handover, what he must operate himself,
and which skills the handover therefore needs. Ruled from the first
real handover's evidence: a hosted web system whose owner operates
it through provider dashboards and the delivered app itself.

## What the client receives and must operate

| Surface | What the client does with it |
|---|---|
| The delivered repo | Holds it as the system's record; finds the handover note and the guides in it without asking |
| The deployed faces | Opens the live system and any test copy in a browser; tells them apart by name |
| Provider accounts | Signs in to the hosting, database, and service dashboards his system runs on; creates the accounts a test copy needs |
| Settings on those dashboards | Changes environment values (database address, allowed-recipient lists) by following a guide exactly |
| The app's own operator screens | Edits his catalog — services, options, prices — and pulls fresh data from the live system into a test copy |

Nothing in the set is a local program: the client installs nothing
and runs nothing on his own machine beyond a browser. Every act he
performs is clicking and typing on a screen someone else hosts.

## Candidate skills, ruled

| Candidate | Verdict | Reason |
|---|---|---|
| Guide skill (this skill) | In | Every dashboard act above is a follow-exactly procedure over screens the client did not build; the first handover already needed one such guide, written by hand as a one-off script |
| Standalone exporter | In (its own skill) | The client judges changes on standalone mockup artifacts; producing one must not depend on the workbench that authored the original study |
| One-command local launcher with plain-language readme | Out | The census's first finding: no local program exists in this handover class. A launcher documents an act the client never performs; ruled out for hosted-delivery handovers, revisited only if a handover ships software the client runs |
| Backup-and-restore guide | In, as a package, not a skill | It is content for this skill, not machinery: a standard package in the handover set (what is backed up, where it lives, the restore steps), authored per system like any other guide |
| Plain-language release-notes generator | Out | At handover there is no release cadence for it to serve; the client's need is operating what he has. Revisited if a maintenance relationship with recurring releases begins |

The standard handover set this census establishes: the handover
note in the repo's docs, one guide package per dashboard procedure
the client performs, the backup-and-restore package, and the
standalone exports the client has approved decisions from.

## The guide-package schema, proven on its specimens

The schema (`guide-package.schema.json`) was drawn from two
specimens and validated by re-expressing both as packages and
checking them against it with a throwaway structural validator:

- The first client guide's script (a title call, five part
  headings, twenty numbered steps, five captioned images, and
  paragraphs standing before, between, and after steps) re-expresses
  as a package of 5 parts, 20 steps, and 5 images, with no loss:
  step numbering is positional, paragraphs are blocks in reading
  order, and each image rides the step it follows.
- A generated checklist's data file (ten named sections of step
  blocks, shared boilerplate held separately) re-expresses as 8
  parts and 23 steps: its step-bearing sections map to parts, and
  the shared boilerplate maps to the package's intro. Sections
  carrying derived tables rather than steps are the generator's
  domain, not guide content, and stand outside the schema by
  design.

Both re-expressions validate with zero errors. The schema carries
the lint budgets both build lanes consume (`x-lint`): a per-step
word budget and a prose-run word budget, set from the specimens'
own densities.
