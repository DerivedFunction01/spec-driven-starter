# People reference library — admission law

This folder is the skill's built-in reference library for human figures. A people
build starts from the library reference for its family and register (SKILL.md
Step 2; `people.md` §1, §4) before any external seed search or any generation.
The library is deliberately small and strict: a reference that has not earned
its place here is a liability, because every figure built over it inherits its
authority.

## Admission criteria — all three, no exceptions

A file is admitted only when **all three** hold, each evidenced on the record:

**(a) Licence clean for redistribution with the skill.** Public domain or CC0
only, with the source recorded (publisher / collection, source page, licence,
attribution as published). A licence that cannot be verified from the source's
own metadata is not a licence — unverifiable is rejected, never assumed.
Anything under any other terms (CC-BY, CC-BY-SA, "free for personal use",
generated-for-us) fails this clause, however good the figure is.

**(b) Proven form, or a gate-proven build of ours.** Either:

- the figure is a **proven published form** — a sign standard (MUTCD, ISO 7010,
  StVO, the NPS pictogram set) or clipart of record from a published,
  openly-licensed collection — a form that has already survived public use at
  scale; **or**
- the figure is **a build of ours that passes the full current gate stack**
  (lint, People Gate, Pair Gate where a pair, prominence where a scene, and the
  gestalt pass of `people.md` §7 / §8.3) **with zero S1 flags** on the recorded
  run. A partial pass, a builder-adjudicated pass, a gate run that covers only
  part of the stack, or a scene in which another figure carries an S1 — none
  of these qualifies the build, and figures are not extracted from a failing
  scene to qualify individually.

**(c) Measured analysis on file.** The figure's measurements exist in the
index (`index.json`, per-file entry: head count, head width, mass shares, and
the family-specific measures it anchors), produced by the seed measurement
pass or a fresh gestalt/analysis run. An unmeasured figure is an opinion, and
opinions are not admitted.

## Generated images are not admissible on provenance

A generated image is a seed for a build, never a reference of record: it is not
a proven published form, and its licence state ("generated — no third-party
rights") is not a public-domain or CC0 dedication, so it fails (a) and (b)
independently. A generated figure may enter this library only by the second
route of (b) — by being *built over*, as our own authored SVG, and passing the
full gate stack with zero S1 flags. Generated seeds for the families the
library does not yet cover (seated-ground, crouch, pointing, embrace) **do
not qualify** and are not in this library; they are generation-supported
evidence, not proven form.

## The standing rule for future additions

Every future addition is curated against (a)–(c) in writing, in the curation
record, before the file is copied in — admitted with its grounds, or rejected
with its reasons. The rejection list is part of the library's evidence: strict
is a property of the record, not of the folder's size. When in doubt, leave it
out and record why.

## Contents

- `index.json` — one entry per admitted file: normalised filename, family,
  register, source and source page, licence, attribution, the admission
  grounds, the measured bands the figure anchors, and its caveats.
- The figure files themselves, named `<family>_<register>_<source>.<ext>`.
- Provenance of record for the found figures: the research corpus manifest
  and measurements, held in the project's rework records outside the skill
  folder. The index quotes the measured values; the corpus files are the
  underlying evidence.
