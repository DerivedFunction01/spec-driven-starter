# Sources note — ppt_design

Every mechanism in `SKILL.md` traces to a source here or is marked as an owner ruling or an original synthesis. All four code sources were read at their primary files. Patterns were re-implemented in original wording throughout. No text, code, templates, or assets were copied from any source.

## anthropics/skills — pptx skill (tier 1, official)

Source: `skills/pptx/SKILL.md` in github.com/anthropics/skills, read in full. The repo is Apache-2.0 licensed and the skill file points to its own LICENSE.txt for terms.

Adapted, re-implemented in our own words:

- The three-route split of create with PptxGenJS, edit or template-fill through unpacked XML, and read through text extraction.
- The structured deck method. Theme first, one layout per slide frame, fill by placeholder name, apply the theme after writing the file.
- The PptxGenJS footgun set, condensed. Layout before slides, hex colors without hash or baked alpha, option objects mutated in place, shadow offset floor, charSpacing over letterSpacing, one instance per file, bullet handling, zero margins for aligned text, speaker notes through addNotes, native charts styled from the palette.
- The template discipline. Thumbnail the template first, map content to varied layouts, delete unused template groups whole, structural edits before content edits, namespace-safe XML parsing, validation baselined against the template.
- The QA shape. Content QA on extracted text with a placeholder grep, file validation after every build, and full visual QA on rendered slide images with a defect checklist, re-rendering only changed slides.
- The font reliability warning. LibreOffice renders QA previews with substituted fonts, so typefaces outside a metric-safe list get extra slack and their preview fit is not trusted.

Not adopted:

- Its palette suggestions and its icon-in-colored-circle layout ideas. The owner bans icon rows and default blue palettes, and the roster in this skill replaces its palette list wholesale.
- Its default white background guidance is kept only as the fallback when a style does not specify a background. Its warning against cream defaults conflicts with the owner's Editorial style and was resolved in favor of the owner, since Editorial is an explicit choice rather than a default. Recorded in the report to the owner.

## zarazhangrui/frontend-slides (tier 2, reference implementation)

Source: repo README, SKILL.md structure, and STYLE_PRESETS.md as read at github.com/zarazhangrui/frontend-slides, plus corroborating full-text mirrors of its SKILL.md. MIT license.

Adapted, re-implemented in our own words:

- The single-file HTML deck. Inline CSS and JavaScript, no build step, no framework.
- The fixed 1920 by 1080 stage scaled uniformly to the viewport, with the hard rule that every slide fits the viewport with no internal scrolling.
- Style as a named preset system. A deck picks one preset whose colors, fonts, and signature elements are specified together, which this skill generalizes into the roster entry format.
- Visual style discovery. When the user cannot name a style, generate single-slide previews and let them pick from pictures. This skill caps the previews at three and draws them only from roster styles.
- The density choice between speaker-led and reading-first decks, which this skill hardens into the standard and dense profiles with numeric caps.
- The layout vocabulary idea of composing slides from a small set of named frames, reflected here in the one-exhibit and exhibit-first rules.

Not adopted:

- Its 34-template bold pack and open-ended template accumulation. The owner wants a curated roster with a completeness gate for additions, not a template pile.
- Its deploy and PDF export scripts. This workspace already has connector routes for hosting, named in the skill.

## hugohe3/ppt-master (tier 2, reference implementation)

Source: `skills/ppt-master/SKILL.md` and README at github.com/hugohe3/ppt-master. MIT license, with the author requesting attribution, which this note provides. No code was taken, so no license obligation is triggered beyond courtesy.

Adapted, re-implemented in our own words:

- The routed workflow shape. One entry point that selects exactly one route, generation, template filling, beautifying, or native editing, and follows only that route's procedure.
- The design-spec-before-build discipline. Its strategist stage confirms a communication contract and writes a design specification before any slide is authored, which maps to this skill's plan-the-argument and pick-one-aesthetic gates.
- The layered workspace idea of brand, style, layout, and deck as separable reusable layers, reflected here in the roster entry separating palette and type from layout rules.
- The native-depth principle. Output stays editable native objects rather than flattened images, which this skill applies to PPTX charts, text, and shapes.

Not adopted:

- Its attribution guard script and integrity gate. A skill in this workspace does not police its own copying.
- Its SVG-first authoring pipeline and narration features, which are outside this skill's scope.

## Gabberflast/academic-pptx-skill (tier 2, reference implementation)

Source: SKILL.md and content_guidelines.md read in full at github.com/Gabberflast/academic-pptx-skill. The repo LICENSE file and README state MIT. One mirror of its SKILL.md frontmatter described the license as proprietary, which conflicts with the repo's own LICENSE, so this skill takes ideas only, in original wording, and copies nothing. The underlying methods, action titles and the pyramid structure, are Barbara Minto's consulting practice and are not original to the repo.

Adapted, re-implemented in our own words:

- Action titles as complete sentences stating the takeaway, with the ghost deck test that titles alone must tell the argument.
- The narrative spines, situation complication resolution and answer-first, and the one-argument-per-deck rule.
- Exhibit discipline. One exhibit per slide, the key finding annotated on the chart, figures rebuilt at presentation size, nothing on a slide that will not be discussed.
- Text discipline as the anchor for this skill's density numbers. Its body cap and body floor for live academic talks ground the standard profile's cap and the dense profile's academic floor; the values themselves live in SKILL.md's density section, which is their only home.
- Citation placement on the slide and a references slide, required under the dense profile.
- The slide budget of roughly one slide per minute, loosened here to 1.5 to 2 minutes per slide for general decks.

Not adopted:

- Its single fixed look of white backgrounds, one sans-serif, and at most three colors for every deck. That is one valid discipline for evidence talks, kept here inside the Consulting Dense style and the dense profile, but the owner's roster of distinct aesthetics outranks it as a universal rule.

## Owner rulings and original synthesis (no external source)

- The three starting aesthetics named by the owner, Editorial, Swiss grid, and dark-mode technical, expanded into the ten-style roster under the owner's correction that the set is open and extensible.
- The hard bans. No blue or purple gradients, no gradient decoration, no icon grids or 3-box icon rows, no stock corporate feel.
- The whitespace target of 30 to 40 percent and the one-focal-point rule, converted here into measurable floors.
- The exact density numbers. The standard profile caps of 50 body words, 75 total words, 5 bullets at 12 words, and the dense profile caps of 100 and 140, are this skill's synthesis, anchored on the academic source above and on the Anthropic typography ranges.
- The roster entry completeness checklist and the trial-before-use rule for new styles.
- The rule that a supplied template outranks the roster while density and QA still bind.

## Presentation research base

The mechanisms on notes modes, split pairs, coverage mapping, catalogue ordering, citation duty in both profiles, overload triage, acronym placement, exhibit selection, and derived deck length trace to a general research pass over published presentation, instructional-design, style-guide, standards, and data-visualisation practice. Its principal sources:

- Instructional design and facilitator practice: ATD facilitator-guide guidance, the Penn State Beyond the Podium open textbook, Biggs constructive alignment via the MacPherson Institute, Gagné, Briggs and Wager on learning hierarchies, and published curriculum triage in the must know, need to know, nice to know form.
- Style guides: the Federal Plain Language Guidelines, the DoD issuances writing style guide, the Google developer documentation style guide, the Microsoft writing style guide, and WCAG guidance on abbreviations.
- Accessibility: the Government of Canada PowerPoint accessibility tip sheet and the Cal State accessible course content reference, for unique titles and part markers on continued slides.
- Data visualisation and exhibit choice: Alley's assertion-evidence guidelines, Knaflic on storytelling with data, Few on communicating numbers, the FT Visual Vocabulary, Galesic, Garcia-Retamero and Gigerenzer on icon arrays and natural frequencies, and Mayer's coherence principle for the decoration ban.
- Standards: ISO 7010, OSHA HazCom Appendix C, and ANSI Z535, whose symbol forms are fixed by their issuers and are reproduced, never restyled.
- Deck length: the measured pitch-deck data (DocSend) contradicts any universal slide cap across its own samples, which is why length in this skill is a derived budget and not a count.

## Diagram and graphics research base

The mechanisms on exhibit form selection, the diagram-earning test, channel assignment, and diagram internals trace to a general research pass over diagrammatic reasoning, graphical perception, graph drawing, notation design, standards, and design-system practice. Its principal sources:

- Diagrammatic reasoning and form selection: Larkin and Simon on diagrammatic versus sentential representations, Vessey on cognitive fit, Few on tables and graphs, Zelazny on comparison classification, and Knaflic on chart baselines and axes.
- Graphical perception: Cleveland and McGill on elementary perceptual tasks, replicated by Heer and Bostock, and Munzner on channel expressiveness and effectiveness.
- Diagram internals: Purchase on graph-drawing aesthetics, Moody on the physics of notations, Mayer on spatial contiguity and segmenting, and vendor flowchart guidance from Microsoft, Creately, and Lucid, with Analytica as a reference implementation for uniform node sizing.
- Standards and design systems: ISO 5807 for flowchart symbol semantics, ANSI Z535 and ISO 3864 with ISO 7010 for reserved severity and safety encodings, WCAG guidance for meaning never carried by color alone, and the Cisco Momentum design system for the separation of semantic and decorative tokens.
- Emphasis and grouping: Tufte on data-ink and small multiples, Reynolds after Williams on decisive contrast, and the Gestalt proximity literature for grouping by spacing.

Two points in this material are determinations, not researched defaults, and the skill states them as such. The diagram element ceiling is declared per deck in the plan, because the published candidates disagree too widely for any one to be adopted. Between-diagram size steps are a theme-declared choice rather than a formula, because no published source prices sizing diagrams by node count or label length for slides.

## Zone-fill research base

The zone-fill rule in the layout section rests on a later pass over slide-role and exhibit-allocation sources, kept in full in the research register.

- Allocation: Müller-Brockmann on elements fitted precisely to grid fields, the PowerPoint layout and placeholder system as the template form of zone-first composition, and the assertion-evidence model of Alley, whose named defect is the graphic shrunk small by a competing bullet list.
- Scale within the zone: Reynolds and Duarte on filling the frame and scaling type as large as the space affords, with Garner and Alley's classroom studies as bundled-change evidence, recorded with that caveat.
- Boundaries: Knaflic against stretching a visual to take up available space, and Mayer's coherence evidence against adding material to fill, both carried in the rule as its closing clauses rather than as vetoes on sizing.
- The diagnostic: Robin Williams on trapped white space, emptiness pooled where it does no separating, grouping, or focusing work, which names the under-filled content slide the rule convicts.

One point in this material is a negative result, recorded as such. No source prices whitespace or occupancy numerically by slide role: the figures in circulation contradict each other and carry no measured basis, so the skill sets no occupancy number, and per-deck tier sizes under the zone-fill rule remain a theme determination.

## Headings research base

The title and subheader rules in the planning section rest on a later pass over slide-headline, scanning, and title-case sources, kept in full in the headings research register (2026_12_04_ppt_design_headings_research.md). Its principal sources:

- Headline form and length: Garner and Alley on the assertion-evidence model, with Alley's own guidelines, whose length bound is the two-line fit rather than a word count, and the Decky AI census of 1,155 titles from 48 consulting decks, which finds action titles at a median of 15 words with half running past it and 95.5 percent fitting two lines.
- Compactness: Letchford, Moat, and Preis and Jamali and Nikzad on shorter document titles, read as direction only, with Mayer's coherence experiments as the mechanism and Nielsen Norman Group scanning research and Duarte's glance test as the reading-time bound.
- Title case: the APA's published title-case rules with comparative summaries of Chicago, AP, and MLA, which agree on the core and split on the preposition threshold, plus Chicago's hyphenated-compound rules and its preservation of brand and scientific-name casing.
- Division of labour and demotion: reconstructions of the McKinsey exhibit anatomy, action title, descriptor subheading, and source line, and Nielsen Norman Group on the summary line never repeating the headline.

Two points in this material are recorded plainly rather than smoothed. Title case for sentence-length titles is an owner ruling: the style guides prescribe it for headings, and measured consulting practice runs 98.7 percent sentence case for action titles, and the skill follows the owner with the conflict on record. The preposition threshold follows Chicago's 18th edition, prepositions of five letters or more capitalized, chosen from four disagreeing systems as a house determination, with the Chicago and AP manuals paywalled and their rules taken from cross-checked institutional summaries.

## Rendering-variance research base

The font, spacing, autofit, and fit-judgement rules in the build workflow and QA gates rest on a pass over renderer documentation, engine development records, and converter practice, kept in full in the rendering-variance research register (2026_12_04_ppt_rendering_variance_research.md). Its principal sources:

- Font carriage and substitution: Microsoft Support on Office rendering and font substitution, the Microsoft Learn service description for PowerPoint for the web (a server-side cloud font set, with fonts outside it replaced and content reflowing), and BrightCarbon on PowerPoint to Google Slides conversion (substitution to Arial, made permanent on save, with embedded fonts ignored on that surface).
- Metric compatibility: the Liberation and Croscore families (Liberation Sans for Arial, Carlito for Calibri, Caladea for Cambria, Liberation Serif for Times New Roman), with the EPPlus fallback documentation, and a first-party measurement on the deck QA machine, where Arial resolves to Liberation Sans and Arial Black resolves to Noto Sans Regular, a far narrower face with no metric-compatible substitute anywhere.
- Line height and shaping: the LibreOffice core record for tdf#55469 on the three competing font metric sets that engines read differently, and converter compatibility notes (pptx-creator) on shaping, line-breaking, and table-cell padding differences at matched advance widths.
- Autofit: format teardowns of normAutofit (presentationppt.com and Zylos Research), which stores a shrink ratio from the authoring renderer's own solver, with PowerPoint caching fitted sizes in the file while LibreOffice recomputes them live.
- The check form: Tanod's deck-check API documentation and the PhantomLint implementation notes on render-and-measure from the PDF layer, carried from the harsh-critic slide-profile register.

Two points in this material are determinations and absences, recorded as such. No source prices a cross-renderer headroom percentage, and the one quantified delta in the field (a condensed face replaced by Calibri gaining 8 to 12 percent in line length) is substitution-driven, so a headroom margin is an owner determination, with zero a wrong value on the shaping evidence, and the owner has determined it at 5 percent of the box on each side. No renderer is the strictest: strictness is a property of a renderer, font, and box triple, so the delivery renderer is the reference, and a surrogate render clears only the boxes whose fonts resolve there, under the headroom the contract sets, leaving every other box unjudged.
