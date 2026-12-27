# Client Guide

## Purpose and when to use

Build the plain-language tutorial a non-technical reader follows to
operate what a finished repo hands over: an account to create, a
setting to change, a service to point at new data. Use it when the
reader is the client who owns the delivered system, not a developer:
the guide's words are the client's operating instructions, written at
the level of what he sees and clicks. The census this skill carries
(`COVERAGE.md`) rules what a handover includes and which candidate
skills stand in or out, and why.

## Governing rules

- Temporal contract: once-and-done.
- A guide package is one directory holding `guide.json`, its image
  assets under `assets/`, and nothing else it needs. The JSON is the
  only authoring surface; its shape is `guide-package.schema.json`.
- The builder is Python standard library only. No package installs
  at build time.
- The builder lints as it builds, against the budgets the schema
  carries: a prose run with no image over budget warns, an image
  without a caption warns, a step over its word budget warns.
  Warnings print on the build's face and never block the build.
- Capture is a separate leg from the builder. The builder reads
  only files; the capture script reads a package's capture
  specifications and writes the images. Where no browser tooling
  exists, the capture leg prints the shot list and the build
  proceeds with what it has.
- The delivered form is one self-contained HTML file, images
  embedded; PDF joins it when LibreOffice is present on the
  building machine, and its absence is reported plainly.
- Guide text names only what the reader sees: the pages, buttons,
  and values on his screens. Internal names — repos, branches,
  services' machinery, the builder's own terms — never appear.

## Procedure

1. Author the package: title, audience line, intro paragraphs, and
   parts of paragraph and step blocks in reading order. Each step
   is one act the reader performs; a step that needs a picture
   carries its image, and an image carries a caption saying what
   the picture shows.
2. Where a step's picture comes from a live screen, declare its
   capture specification on the image (address, wait condition,
   optional element target or clip) instead of shooting by hand.
3. Run the capture leg to land the declared shots in `assets/`
   under their declared names.
4. Run the builder on the package:
   `python3 build_guide.py <package-dir>` writes `guide.html`
   into the package directory (or the path given with `-o`), so
   the built guide rides with its package when the package is
   copied into the handover export. Add `--pdf` to also produce
   the PDF beside the HTML through headless LibreOffice; where
   LibreOffice is absent the run says so plainly and still
   delivers the HTML. Read its warnings on the face of the run:
   fix the prose or the missing caption in the package, never in
   the built file.
5. Deliver the built HTML (and PDF where produced) with the
   handover. The package stays in the repo's untracked `var/`
   folder and is copied into the handover export at handover time.

## Verification

- The package validates against `guide-package.schema.json`; an
  invalid package is refused before any rendering, with the
  failing path named. A declared image missing from `assets/`
  is a build error naming the part, step, and file — never a
  warning.
- A clean package builds warning-free. The fixture package under
  `fixtures/sample-package/` plants one prose run over budget,
  one uncaptioned image, and one over-budget step, and builds
  with exactly those three warnings, each naming its part and
  step or block.
- The built guide opens standalone: no external references,
  every image embedded as a data URI.

## Anti-patterns

- Editing the built HTML to fix wording. The package is the
  surface; rebuild.
- A step that bundles several acts, or narrates what the system
  does internally instead of what the reader does next.
- Shooting screenshots by hand into `assets/` under undeclared
  names, so the next capture run cannot reproduce them.
- Treating a warning as a defect to suppress in the builder
  rather than as prose to fix in the package.
