# UI Kit

The one shared design system in the spec-driven starter, for
every consumer. This directory is the kit's home: the kit is
built once here; repos consume it, they never fork or copy it.

## Contents

Consumers depend on this home as the package `@starter/ui-kit`
(`package.json`, this directory).

- `tokens/tokens.json` — the single source of truth (DTCG):
  primitive → semantic → component tiers (one-way), the status
  table (14 named statuses with hue, per-mode text, glyph,
  description), both palettes (olive, teal) × both modes, and
  the density sets.
- `tools/gen-tokens.mjs` — the one generator (see below).
- `tools/verify-contrast.mjs` — the contrast gate: every status
  text and essential-content token against every surface, both
  palettes × both modes, read from `tokens/tokens.json`.
- `themes/` — the generated CSS distribution (`index.css`,
  `fonts.css`, `olive.css`, `teal.css`): the `--ui-*` variables
  every consumer renders with. Generated, checked in, never
  edited by hand.
- `assets/fonts/` — the bundled woff2 the generated `fonts.css`
  references (Inter variable; IBM Plex Mono 400/500/600), via
  local `@font-face` only — no external fetch, ever; plus
  `assets/fonts/katex/` — KaTeX's 20 woff2 (see `Math`, below).
- `components/` — the viewer primitives (Badge, Button, Card,
  Chip, DataTable, Lane, Sheet, TriageRow, SegmentedControl,
  Toggle, Tooltip, …), plus the empkit-register additions
  named below (SearchField, DatePicker, Disclosure,
  FileField, Counter, Dialog, Guard, PaginatedList,
  PickerSelect, InputChip, EditorShell, and the row/field
  contract upgrades). `Fields.tsx` carries three (Select,
  Input, Field). Also carried: `Specimen.tsx` and
  `SpecimenAdditions.tsx`, the specimen harnesses that
  render every primitive in its contracted variants (the
  original kit's in the first, the empkit-register
  additions in the second; review surfaces, not themselves
  primitives).
- `components/shell/AppShell.tsx` — the one app shell (contract 09):
  `AppShell` switches between its two
  presentations on the `lib/responsive.ts` seam — `SidebarNav`
  + `TopBar` on desktop, `PhoneShell` (large-title nav,
  grouped-list section index) on phone. Every app renders
  inside it; no app keeps a shell of its own.
- `components/display/GroupedList.tsx` — the iOS form family (kit gap
  K1, closed): `GroupedList` (the inset grouped
  list; hairline dividers between any children), `GroupLabel`,
  `Row` (structured: label / sub / badge / end / chevron,
  under the owner's two-line row discipline — the label's
  line is its own, the `badge` slot is the entity form's
  flex-none line-1 badge, `end` rides the details line),
  `StatRow` (label/value facts), `SwitchRow` (a labelled row
  over the kit `Toggle`), `RadioRow` (the checkmark option
  row), `NoticeRow` (the banner as a row above the groups;
  warn and fail tones), and `ActionRow` (full-width action,
  danger variant). The four apps composed this family
  locally in four dialects; this file is the one form.
- `components/display/StatusChip.tsx` — the outcome chip (K1):
  `StatusChip` renders a tone + label on the contract 06
  tone mapping (ok / info / warn / fail on the status
  table's hue + text variables, idle sunken), in a plain
  and a pressable form. Not `Chip`, which renders the
  ruled-status table only.
- `components/controls/Checkbox.tsx` — the selection controls (K1):
  `Checkbox`, a CIRCLE whose box is locked (width, height,
  min and max pinned, flex 0 0 auto, align-self set), so no
  parent row height and no global button rule can stretch
  it into an ellipse (the owner's tick lesson);
  and `Radio`, the standalone round radio control with the
  same lock. `RadioRow` (in GroupedList.tsx) is the
  full-width checkmark form.
- `components/display/LogRow.tsx` — the one timeline / log-entry row
  (the kit sheet's LogRow), redesigned in the
  timeline-component study, Variant B as picked by the owner:
  `LogRow` renders one served entry (date token in a fixed
  column, headline, kind badge at the right end — flex-none,
  never clips — and a time-led meta line), and `LogRowDrawer`
  is its entry drawer (full message, served facts, optional
  entity routing row). A pure form-model: kinds, tones, and
  facts arrive as data; no per-app knowledge. First consumer:
  the runner's Events view.
- `components/shell/Math.tsx` — `Math`, the typeset-math component
  (the math-component study, approved): renders
  one served math node — structured segments carry math
  nodes as `{source, display, valid}` — with KaTeX 0.16.11.
  Inline it sets in prose and inherits the content colour,
  light and dark; display it sits in the sunken well, with
  the equation number as a content slot (children — document
  content, never a component counter). Validity is a served
  state: an invalid node renders the study's frame-5
  fallback (raw source — mono chip inline, mono block with
  the vermilion left bar in display), with KaTeX's
  `throwOnError: false` kept only as a render guard. Each
  typeset node carries its TeX source as its accessible
  name; KaTeX's MathML output stays enabled. The overflow
  rule is the owner's pick (frame 4a): a wide display
  equation scrolls horizontally in its well at full typeset
  size, never scaled down (frame 4b, shrink-to-fit, was
  rejected). KaTeX's assets are vendored in this home —
  `assets/katex-fonts.css`, `assets/katex.css`,
  `assets/katex-sizing.css` and `assets/katex-symbols.css`
  (woff2-only) and its 20 woff2 fonts in
  `assets/fonts/katex/` — and imported
  by the component itself,
  never through `themes/`; TS consumers also take
  `@types/katex`.
- `lib/responsive.ts` — the primitives' one external dependency
  (the `useIsPhone` viewport hook), carried so the component set
  is self-contained; it imports only React.
- `lib/format-count.ts` — the one count formatter
  (`formatCount`): exact to 999, then compact in the count's
  own unit (one decimal, trailing zero dropped, promotion
  when rounding reaches the next unit); the result's
  `compact` flag reports that the figure is a rounding.
  Every number-bearing component renders through it.

### Additions from the empkit register

The kit additions adopted from the Steam v2 employee kit's
behaviour contracts (research register:
`empkit-to-spec-kit-register`), each built
spec-kit-native — self-contained, token-styled, native
semantics underneath, served data as props. Icons
throughout the kit are lucide-react components — the kit's
one icon dependency, pinned in `package.json`; no component
inlines SVG icon paths:

- `components/controls/SearchField.tsx` — the search input:
  owns its leading-icon inset, clear act, and the browser
  cancel glyph's suppression structurally; Enter is guarded
  unconditionally, before any callback, so a search box
  never submits its host form. The ruled occupant of
  `AppShell`'s `search` slot. An optional results line
  renders through `formatCount`.
- `components/controls/DatePicker.tsx` with
  `components/display/CalendarTile.tsx` and
  `lib/picker-weeks.ts` — the date picker: grouped-row face
  showing the full served date label or "Not set"; the
  phone form is the kit `Sheet` with a staged pick
  committed by the foot's one primary act, the desktop
  form an anchored panel committing at once; Escape and
  outside-press discard. `picker-weeks` is the pure layout
  function (full weeks containing the month, Monday-first
  default, the caller owns the clock). The tile's root
  follows the act (button when selectable, div when it
  contains links); day state is data attributes only;
  out-of-month days are dimmed but pickable; closed days
  carry their served reason in the accessible name;
  min/max disable. Date labels arrive served.
- `components/display/Disclosure.tsx` — the fold: the
  closed header carries label + summary alone; the body
  renders only when open; a dirty marker and the heading
  level are consumer-supplied; the expand chevron is
  internal and rotating (a row's push chevron never
  rotates). One-open-at-a-time coordination is not the
  component's business.
- `components/controls/FileField.tsx` — the one file
  input: single and multi are modes of the one component.
  The field form's attach act is a designed row over a
  hidden native input; a drag-drop zone joins on desktop
  only as a pointer-only enhancement. Held files are rows
  with per-item named view/download icon acts and no other
  action icons. The wiring form renders exactly one hidden
  input for surfaces whose triggers are their own
  presentations, the pick read synchronously inside the
  change handler. A verb callback resolving to a string is
  a refusal: the string renders as an alert in the
  follow-up surface's footer and the surface stays open;
  success closes.
- `components/display/Counter.tsx` — the count pill over
  `formatCount`: zero is absence (a non-positive count
  renders nothing on every path); a `label` prop switches
  to the spoken form; tones pass through; rail and compact
  sizes.
- `components/shell/Dialog.tsx` and
  `components/shell/Guard.tsx`, with the `Sheet`'s
  `fullHeight` form — the overlay contracts: `Sheet`
  `fullHeight` is a phone sheet at 100dvh with the foot
  pinned (desktop drawer measure unchanged). `Dialog` is
  the centred dialog whose header carries a close reserve
  so a long title never runs under the close act, and no
  second close renders. `Guard` is the severity routing
  over the existing primitives: undoable renders the plain
  act, `arm` renders `ArmConfirm`, `dialog` renders the
  confirm dialog; type-to-confirm is not a rung and the
  type refuses it; a guarded form's action fires only from
  the dialog's confirm control, with snapshotted form
  data — no path from trigger to action skips the dialog.
- Filter and facet panels ride the same device swap as
  pickers and editors. The desktop form is the shell's
  rail or an anchored panel; the phone form is the kit
  `Sheet` — the panel scrolls itself, never the page, and
  an in-flow fold is not a form for this class. A sheet
  of this class carries its own close control inside the
  sheet (an opener the sheet covers is not a close path),
  Escape closes it, and every close path returns the
  opener's expanded state to match the sheet's state.
- `components/display/GroupedList.tsx` (`Row`) and
  `components/controls/Fields.tsx` — the row and field
  contract upgrades: `Row` gains the value-or-"Not set"
  trailing form (honest absence when no value slot exists)
  and per-intent chip placement (`trailing` vs `own-row`;
  never left, never breaking the leading edge). `Fields`
  gains help/error composition — errors render through the
  one alert form (`role="alert"`), never a hand-rolled
  error paragraph — and the bare postures: `CellField`
  (the control alone, the column header carried as
  `aria-label`; select, file, textarea, and password have
  no cell form) and `ToolbarSelect` (commits on change,
  reserved chevron slot, full row height).
- `components/display/PaginatedList.tsx` — the
  served-pagination wrapper in two postures: `more`
  (position line + Show more) and `pages` (range line,
  per-page select, prev/next). It renders the served
  position and derives nothing.
- `components/controls/PickerSelect.tsx` — the picker
  select, an additional form beside the native `Select`
  (which remains the default): the picker form applies
  only where a native select cannot carry the surface —
  more than ten options, served per-option state, or a
  staged commit the surface requires. Grouped-row face
  (label + served value or "Not set", chevron in its fixed
  slot, the label slot floored at `min-content`); phone
  form on `Sheet` with a staged pick committed by the foot
  act; desktop an anchored dropdown whose filter input
  carries the `SearchField` Enter discipline. In form-post
  mode the committed value alone rides a hidden field — a
  staged pick never reaches the carriage.
- `components/controls/InputChip.tsx` — a user-entered
  value token with a required per-item remove act.
- `components/shell/EditorShell.tsx` — the record-editor
  shell: identity block over grouped section rows with
  served summaries beside the open section; only the open
  section mounts.

## The one generator

```
bun tools/gen-tokens.mjs        # from this directory
bun tools/verify-contrast.mjs   # the contrast gate
```

`gen-tokens.mjs` reads `tokens/tokens.json` and regenerates
`themes/` deterministically: same tokens in, byte-identical CSS
out (no timestamps). At extraction, regeneration from this home
reproduced the workbench's pinned checked-in CSS byte-for-byte,
and the contrast gate passed both palettes × both modes
(280 status-text/surface pairs, 60 content/surface pairs,
0 failures).

## Consumption rule

Consumers take the generated CSS in `themes/` as a checked-in
distribution from this home (vendored with provenance); they do
not regenerate it, and no second generator exists in any
language — one generator, here, full stop (plan §10.4). The
kit's runtime dependencies are lucide-react (icons) and katex
(Math rendering), both pinned in `package.json`; consumers
install the two — component source and the generated themes
otherwise vendor as before. A new
look is a few file edits in this home's token/theme files,
never edits across consumers; needing to touch consumers is a
defect against the kit. A surface needing more extends the kit
once, here, and every consumer inherits the extension.
Form only: the kit carries look and movement; each repo's
served shapes and behaviors stay its own.

Two consumption rules cost each early consumer a debugging
round; both are standing:

- **The `@source` rule (alias consumers).** A consumer that
  imports components through the `@starter/ui-kit` alias must
  give Tailwind `@source` lines for the kit's `components/`
  and `lib/` in its own CSS entry. Without them, utilities
  used only inside kit components silently never generate —
  the app builds green and renders unstyled chrome (measured
  at the shell unification: 38,347 B / 198 classes without
  the lines, 44,179 B / 269 with them). Every integration
  gate asserts the built CSS contains the AppShell sidebar
  utilities.
- **The AppShell composition rule.** Views that self-pad
  compose the kit's exported `SidebarNav` + `TopBar` with an
  unpadded content column; views that don't self-pad take
  `AppShell` whole (its frame insets the content for them).
  Mixing the two — AppShell's frame around self-padding
  views — double-insets every surface.

The themes bundle is self-contained: `themes/index.css`
imports only files the kit ships (fonts + one CSS per
palette). Gap K2 (closed): an earlier generated
`index.css` imported a `katex.css` the kit has never
carried — a workbench-viewer asset vendored by hand beside
that repo's themes — which forced consumers to stub the
file or skip `index.css` entirely. The import stays
removed: `themes/` carries no KaTeX reference. The kit's
math component (above) vendors KaTeX
under `assets/` and imports it from the component itself —
the dangling-reference failure this gap names does not
return by that door either. Gap K3 (closed): `--ui-accent-soft`
is a semantic token (the accent at resting-fill alpha,
both palettes × both modes); consumers no longer fall
back for it.
