# Standalone Export

## Purpose and when to use

Emit one self-contained HTML artifact of a page or a component set
from a repo that carries a unified kit, in the study form: the real
page as base, the kit styling inlined, each declared option a
toggle in a collapsible control bar, off by default, with a plain
effect line each. Use it when a reader — typically the client who
owns the delivered system — must open, judge, and decide on a page
or a proposed change without the workbench, a server, or a build
step: the artifact is the decision surface, and it travels on its
own.

## Governing rules

- Temporal contract: once-and-done.
- The exporter is `export.py` in this skill folder: a Python
  standard-library-only CLI. It reads the target repo's files
  directly and imports nothing from any workbench or from the
  target repo.
- The input contract is HTML fragment sources. A component named
  `Name` is the file `<components-dir>/Name.html`; a page route is
  the file `<pages-dir>/<route>.html` (route `/` is `index.html`).
  A source line holding only `<!-- @component Name -->` is an
  include, expanded in place, recursively. A repo whose components
  live in another form must carry these fragments as its export
  sources; the exporter never evaluates another language.
- The kit is one CSS file, or a directory of CSS files inlined in
  `kit-order.txt` order when that file stands in the kit directory
  (every CSS file listed, every listed file present), else in
  sorted path order. Each file lands under a
  `/* ==== kit <path> ==== */` banner, as the study form carries it.
- An artifact references nothing external: no absolute `http` or
  `https` URL in any `src` or `href`, no external script, no link
  element, no CSS import or absolute URL. The exporter scans the
  assembled artifact and refuses, naming each reference, rather
  than emitting a file that is not standalone.
- Assembly is honest about what it cannot resolve: a missing page,
  a missing component, an include cycle, an option target that is
  absent or repeated in the assembled page, or a target governed
  by two options is a named error and no artifact is written.
  Nothing is silently omitted and nothing is silently rewritten:
  the only edits the exporter makes to component markup are the
  `hidden` states the declared options govern.
- Options are data, declared in a JSON file, never coded into the
  exporter. A switch is off by default and flips its targets
  between their rest state and its opposite; a choice is a radio
  group whose default choice rules the rest state and whose
  effect line swaps with the selection.

## Procedure

1. Name the subject: a page route (`--page`) or a component list
   (`--components`), the repo (`--repo`), and the kit (`--kit`,
   a CSS file or a directory).
2. Declare the options in a JSON file (`--options`): a list under
   an `options` key, or a bare list. A switch carries `name`,
   `label`, `effect` (the plain line under the toggle), `mode`
   (`show`: targets start hidden and the toggle reveals them;
   `hide`: targets start visible and the toggle removes them),
   `targets` (element ids), and optionally `short` (the collapsed
   bar's name for it; the label serves when absent). A choice
   carries `name`, `label` (the group's name), and `choices`, each
   with `value`, `label`, `effect`, `show` and `hide` id lists,
   optionally `short` and `default: true` on at most one choice
   (the first is the default when none is marked). A target a
   choice never mentions keeps the state the default choice
   leaves it in: shown by a non-default choice alone means hidden
   at rest.
3. Run the exporter:

   ```
   python3 export.py --repo <repo> --page <route> --kit <kit> \
       --options <options.json> -o <out.html>
   ```

   `-o` is a plain path argument; omitted, the artifact lands in
   `<repo>/var/handover/` under the page's or the component set's
   name — the folder the handover's guide packages live in.
   `--title`, `--pages-dir`, and `--components-dir` override the
   derived title and the default `pages` / `components` folders.
4. Read the run's face: it prints the artifact path with the
   component, option, and target counts, or it refuses with the
   named cause. Fix the cause in the repo's sources or the
   options file, never in the artifact.
5. Hand over the artifact file alone. It opens in any browser,
   with the control bar standing and every toggle at its default.

## Verification

- The artifact opens standalone: the external-reference scan is
  part of the export itself, so a written artifact has already
  passed it.
- Every declared option stands in the control bar with its label
  and effect line, switches unchecked, the default choice of each
  group checked, and the readout at its nothing-on line.
- Every governed target stands in its rest state in the markup:
  a `show` switch's targets hidden, a `hide` switch's targets
  visible, each choice's targets as its default choice rules.
- The specimen proof compares a structural census, never eyeballs:
  the study of record is parsed for its heading, ordered section
  ids, and toggle set (switch names, labels, effect lines; the
  choice group's name, values, default, and per-choice effect
  lines), and the exporter must reproduce that census from a
  mirror input set derived from it. Behaviour specific to one
  study's page — selector machinery, a band shown only under a
  combined condition — is not part of the generic form and is
  not compared.
- `tests/test_standalone_export.py` drills the CLI on a fixture
  repo (page export, component-set export, the named refusals)
  and proves the form against the study of record by structural
  census: toggle names, labels, and effect lines, section order,
  and the page heading, compared as data, not by eye.

## Anti-patterns

- Editing the exported artifact to fix content. The repo's
  sources and the options file are the surfaces; re-export.
- Declaring an option whose effect line promises behaviour the
  show/hide wiring does not perform. The line is the contract
  the reader decides on.
- Pointing the exporter at a live application's runtime output
  and calling the capture an export. The artifact assembles from
  the repo's declared sources, so it can be re-made on demand.
- Working around a named refusal by hand-assembling the file.
  The refusal is the exporter's finding; cure its cause.
