# Presentation Design

## When to use this skill

- Use this skill whenever you create, restyle, or beautify a slide deck, whether the output is a PPTX file or a single-file HTML deck.

- Use it for decks built from scratch and for decks filled into an existing template. When the user supplies a template, the template's own visual system outranks the roster in this skill, while the density limits and the QA gates still bind.

- Do not use this skill for reading or extracting content from an existing deck without changing it. Use the documents skill for that.

## Plan the argument before any slide

- Write the deck's single governing message in one sentence before designing anything. Every slide must serve that message.

- Draft the full deck as a list of action titles first, one line per slide. An action title is a complete sentence that states the slide's takeaway, never a topic label such as "Results" or "Market Overview". Keep every title as short as the slide allows. State the slide's one claim, cut every word that does not carry it, and fit the title in two lines at the title size. A title that needs a second point gives that point to the subheader or splits the slide. Basis: owner preference and external evidence.

- Give a title at most one subheader, and hold it to a single brief line. The subheader carries the second beat only, the measure, the scope, or the qualifier the title omits, and it never repeats the title's words. Basis: owner preference and external evidence.

- Keep counts, provenance, caveats, and exceptions out of titles. A count belongs in the subheader or in the exhibit's caption, provenance belongs in the source line, and a caveat or an exception belongs in the caption, the body, or the notes. Basis: owner preference and external evidence.

- Set titles and subheaders in title case on the Chicago pattern. Capitalize the first word and the last word, the first word of a subheader, and every noun, pronoun, verb, adjective, and adverb. Lowercase the articles a, an, and the, the coordinating conjunctions, the word as, the to of an infinitive, and prepositions of four letters or fewer, unless one of them opens or closes the title. Capitalize prepositions of five letters or more. Where the deck is built as a named brand's own and the brand's house style cases its headlines otherwise, the house casing governs and is committed at brand intake. Basis: owner preference, with the style guides' prescription behind it for headings and a recorded conflict with deck practice for sentence titles.

- In a hyphenated compound, capitalize the first element and each later element that is a major word. Keep an element lowercase when it is an article, a preposition, or a coordinating conjunction, and keep the element after a prefix such as anti or pre lowercase unless it is a proper noun. Capitalize both parts of a hyphenated spelled out number. Basis: external prescription.

- Preserve the casing a name carries of its own. Acronyms keep their capitals, proper nouns keep their capitals, and brand and product names keep their internal capitals and their lowercase first letters in any position. A scientific name keeps its genus capitalized and its species name lowercase. Basis: external prescription.

- Apply the ghost deck test to the title list. Read in sequence, the titles alone must tell the whole argument. Repair the logic at this stage, where repair is cheap.

- Give the deck a narrative spine and hold it throughout. Use the pyramid form (governing message, summary, supporting sections, conclusion) for business decks, situation, complication, resolution for research and consulting decks, and the catalogue form for decks whose contents are mandated topics standing as equal siblings.

- Order a catalogue by precedence, imposing no governing argument across its topics. Prerequisite dependency first (a topic that must be understood before another goes first), then the audience's job-task or workflow sequence, then risk or severity, then the source document's own order as the fallback when nothing above discriminates, kept then because it makes the deck auditable against its source. Frame slides still bookend a catalogue, and every topic still carries its own action title.

- Assign each slide exactly one job in the argument. Split any slide that is doing two jobs.

- A split produces a pair with a shared form. Give each slide of the pair its own action-title sentence stating its own takeaway, never a repeated title and never a "(continued)" suffix. Keep one layout and one exhibit family across the pair, so the split reads as one argument in two frames. Where the deck is subject to accessibility requirements, append a part marker such as "1 of 2" to each title of the pair.

- Derive the deck's length, never pick a slide count. For a live deck, divide the slot minutes by the profile rate: 1.5 to 2 minutes per slide in the standard profile, 2 to 3 for teaching and dense delivery, 1 for fast academic formats. For a catalogue or mandated deck, derive the count from the content, mandated topics times their defensible splits plus frame slides, and check it against the live budget. For a read-ahead deck, size by reading time instead: about 10 minutes for a pre-read read at a meeting, about 20 for a sent pre-read, longer for reference decks, and past roughly 50 pages or roughly 250 words per page, write a document instead of a deck.

- Treat the derived budget as a planning bound, not a target. A deck shorter than its budget is finished, never padded to reach it. Put overflow into speaker notes or a labeled appendix, never into smaller type.

- When mandated topics, after defensible splits, exceed the budget, triage depth, never mandated coverage: every mandated topic keeps its slide. Demote depth in this order: supporting detail to the appendix, examples and enrichment to notes or a job aid, non-mandated topics to the appendix or out entirely. Sort non-mandated content freely as must know, need to know, nice to know. If depth demotion still cannot fit the slot, split the deck into a series of two decks or two sessions. Never drop a mandated topic and never silently overrun the slot.

- Put supporting detail in speaker notes. Notes carry the narration, the slide carries the evidence.

- Record the production environment at the planning stage, beside the style pick and the notes mode. Name the connectivity the build runs under (web available or not), where imagery comes from (supplied, hunted, drawn, or none), the identity the deck carries (a named brand, an organisation's house system, or generic consistency), the renderer and machine the deck is delivered on, how the deck is distributed afterward, the sensitivity of its material, and how long it must live. Each answer keys rules later in this skill, and a build that never asked the questions discovers the answers as defects. Basis: external evidence and owner preference.

## Pick one aesthetic and commit

- Choose exactly one style from the roster in this skill before building any slide. The roster is a starting set, not a closed set, and the adding procedure later in this skill governs how it grows.

- Match the style to the material and the audience, not to habit. If the brief names a style, use it. If the user cannot choose from names, render one title slide in each of up to three shortlisted roster styles and let the user pick from the pictures, then delete the previews.

- Record the pick where the build can enforce it. Put the style name and its tokens in one place at the top of the build, as a theme object for PPTX or as CSS custom properties for HTML, and let every slide draw from that single source.

- Hold the pick across the whole deck. Never mix two roster styles in one deck, and never drift the palette, the typefaces, or the divider treatment midway.

- Permit only the variants a style entry itself defines, such as a dark title slide inside a light deck. Treat any other variant as palette drift and fail it in QA.

- Let a style tighten the shared limits in this skill, such as a higher whitespace floor. Never let a style loosen them.

## Brand identity, when the deck is a brand's own

- When the brief names a brand and the deck is to read as that brand's own production, run brand intake before the style pick. Extract the brand's tokens from its own published material and commit them in the same single source the style pick is recorded in: the palette with its roles, the typefaces, the marks and their placement, the voice, and the house casing. A build that skips intake and approximates the brand from a roster entry's tokens produces a deck about the brand, not the brand's deck.

- Work intake from the brand's material itself, never from memory of it. Where the production environment records web access, fetch the brand's own published material before extracting: its site, the decks and documents it publishes, and its brand guidelines where it publishes them. Extract the tokens from what the material actually shows and record the sources in the build record beside the tokens. Where the environment has no web access, memory-based intake is the fallback, and the build record names it as a limitation of the build. A builder who happens to know the brand is a convenience, never the source.

- Let brand tokens outrank roster tokens wherever the two conflict. The roster supplies the discipline (density, whitespace, exhibit choice, the ban law) and a starting register. It does not supply the identity. Where no roster entry fits the brand's tokens, add an entry under the adding procedure rather than forcing the brand into a near entry whose tokens then forbid the brand's own.

- Treat the committed brand tokens as the palette law for the deck. A brand with two primary colors carries two primaries, and substituting the brand's signature hue for a style entry's accent at intake is the intake doing its work, not drift. Drift is deviation from the committed brand tokens, and QA judges against them.

- Treat the brand's own identity assets as content, not decoration. Its marks, its logotype treatments, and a product's signature visual treatment are exempt from the decoration and gradient bans the way standardized symbols are. The bans bind everything else.

- Commit the deck's ground at intake. Where the brand's canonical surface is dark, a dark deck is the brand's form, recorded at intake, not a variant smuggled past the style entry. Where it is light, the same.

- Place the brand's mark as the brand's own rules place it, on the layout, where a real asset exists. Where no asset exists, set a text lockup in the brand's face on the layout and record the absence in the build record. Never draw an approximation of a logo and present it as the mark.

- Record the type honestly. Where the brand's face is proprietary or uninstallable, record the intended face and the face actually written in the build record, choose the written face for closeness of character rather than convenience, and carry the substitution as a named limitation. The contract the validator reads names the written faces, so the file gate judges what the file carries.

- Carry the brand's voice in the copy. Titles still obey the action title rule, and their casing follows the house casing committed at intake. Tone, diction, and claim calibration follow the brand's own published register, and a deck whose words could belong to any company in its sector has failed intake even when its colors are right.

## Density limits that bind every style

- Apply the standard profile by default. It suits speaker-led decks, pitches, talks, and demos.

  - Cap the headline at 15 words, and fit it in 2 lines at the title size. Write it as a complete sentence with a verb, quantify it when the data allows, and never end it with a period.
  - Cap body text at 50 words per slide, excluding the headline and its subheader, captions, and source lines. Cap total words on the slide at 75.
  - Cap bullets at 5 per slide. Keep each bullet to one idea, at most 12 words, and at most 2 lines.
  - Hold body text at or above 16 pt in PPTX and 26 px in HTML. Hold captions and source lines at or above 11 pt in PPTX and 18 px in HTML.
  - Cap title, section, and quote slides at 25 words total. Cap support text on a stat slide at 20 words, because the number is the slide.
  - Put a brief source line on every slide that carries borrowed data, a borrowed figure, or a sourced claim: author or body, year or document identifier, short form. This duty binds both profiles, and spoken credit or a note does not substitute for it, because a shared deck loses its notes.

- Apply the dense profile only when the deck must stand alone as a read-ahead document, or when the user asks for a consulting or academic deck.

  - Cap body text at 100 words per slide and total words at 140. Cap bullets at 6, each at most 15 words.
  - Hold body text at or above 14 pt in PPTX and 22 px in HTML. Raise the body floor to 20 pt when the deck is an academic talk presented live.
  - Require the full citation form on every data slide and borrowed figure, beyond the brief source line both profiles carry, and close the deck with a references slide.
  - Keep the one-exhibit rule, the action title rule, and the whitespace floor unchanged. Dense never means crowded.

- Enforce the floors before the caps. When content does not fit at the minimum sizes, cut words, split the slide, or move material off the slide into speaker notes or the appendix, routed by the prose routing section of this skill. Never shrink type below a floor to force a fit.

- Measure density, do not eyeball it. Extract the text of the finished deck, count words per slide against the active profile, and fix every slide that exceeds a cap before visual QA begins.

## Where the prose goes: speaker notes or appendix slides

- Route overflow by audience, never by convenience. Prose exists to be read by someone, and the route names who reads it and when.

- Use speaker notes when a presenter carries the deck live, and set the notes mode at the planning stage: none, cue, talk track, or script. The modes are graded by how much detail the notes carry, and the grade is chosen by three questions: who presents, how the deck is consumed afterward, and what the material forces. In none mode the deck carries no notes and stands entirely on its slides. In cue mode, for a deck the author or a briefed presenter carries, each content slide's note holds the point in one speakable sentence, two to four key phrases or exact items in speaking order, and the transition line written out, at roughly fifteen to fifty words. In talk track mode, the default for a deck another presenter may carry or an audience may re-read, notes carry narration, transitions, caveats, anecdotes, and the reasoning behind a number as full sentences the speaker can say aloud, in speaking order, with the anticipated question and its answer where a slide draws one, kept off the slide entirely and sized to the slide's talk time. In script mode, for delivery-constrained decks such as recorded narration or rotating instructors who did not author the material, notes carry near-verbatim text with the passages that must be said exactly marked as such, and where a course package carries a companion instructor guide the script lives there and the deck keeps talk track notes. In every mode, a slide that only makes sense with its notes open is a failed slide, because the slide alone must still land its action title and its evidence. Basis: external evidence and owner preference.

- Size notes to talk time. Presentation speech runs at roughly one hundred thirty words per minute, so a slide talked for a minute carries a talk track note of about one hundred to one hundred forty words, and a note far past its slide's talk time is a script whatever the plan calls it. Exact figures, definitions, and warnings ride inside the note in speaking order as components, never as the note's whole content, and citations stay on the slide's source line rather than repeating into the notes, because a note that only repeats the slide tells the presenter nothing. In a training deck, talk track notes take the instructor form: the key points to present, in order, with guidance on media, activities, and checks for understanding marked as guidance rather than written as talk. Notes are public text the moment notes pages are distributed or the deck is shared, so a deck whose notes pages serve as the handout is planned at talk track grade at minimum, and a deck that must stand alone as a record gets a document or an appendix, never heavier notes. Basis: external evidence.

- Use appendix slides when the deck must stand alone, when the audience reads ahead or afterwards, or when the material is evidence someone may challenge. Backing tables, method detail, extra cuts of the data, definitions, and full citations belong on appendix slides. Build appendix slides in the same style as the main deck, label the section Appendix, and number appendix slides separately from the main flow.

- Reference every appendix slide from the main deck. Put a small pointer on the slide it backs, such as a caption line naming the appendix number, and keep pointers honest. Never park a slide in the appendix that no main slide points to, and never let the appendix carry an argument the main deck needs.

- Hold appendix slides to the dense profile at most. An appendix slide may carry more than a main slide, but it still obeys the one-exhibit rule, the action title rule, and the type floors. A wall of text is not an appendix slide, it is a document page, and it belongs in a document instead.

- Never split the difference. Do not shrink prose onto the slide, do not hide load-bearing content in notes for a deck that will be read without a presenter, and do not duplicate the same prose in both notes and appendix. Pick the route and the notes mode per deck at the planning stage and record both beside the style pick.

- Check the route in QA. For a notes deck at any grade, confirm every content slide carries notes and no slide depends on them. Audit notes against their grade: a cue note that has swollen into narration is re-cut or the deck is re-graded, a talk track note missing its transition or its anticipated question is incomplete, and a note at any grade that repeats the slide's text or restates its source line is a defect. For an appendix deck, confirm every appendix slide is labeled, numbered, and pointed to from the main flow.

## Acronyms and definitions

- Expand every acronym at first use, with the acronym in parentheses, and use the acronym alone after. Scope first use to the unit the audience actually enters: the whole deck for a speaker-led deck, each section for a read-ahead deck, whose readers enter mid-deck and flip back.

- Spell out a term used once in the deck in full, and never introduce its acronym. Never expand a term the audience demonstrably already knows.

- An acronym may stand alone in an action title when space requires, with its expansion in the slide's first body text or source line.

- Collect a glossary in the appendix, never at the front, when the deck uses more than a handful of recurring acronyms or is kept as a reference artifact. Glossary entries carry expansions and short glosses only, never substantive or regulatory material.

- Keep a definition that is itself the content on its slide in full. A regulatory definition being taught, or a term whose meaning is the slide's exhibit, is content, not glossary material.

- Count expansions as body words under the density caps. The cost control is the single-use ban and the known-audience exemption, never an accounting exemption.

## Layout rules that bind every style

- Give every slide one focal point. Make it the largest or highest-contrast element on the slide, and subordinate everything else to it.

- Keep at least 30 to 40 percent of every slide empty. Treat 30 percent as the floor for content slides, and let emptiness carry the design instead of decoration.

- Size the exhibit to its zone on content slides. The layout fixes the exhibit's zone after the headline, the margins, and the slide's emptiness are taken, and the exhibit is composed to fill that zone, its type set at the largest size the zone affords within the profile's floors and the exhibit's ceilings. Emptiness belongs around the zone, where it separates and focuses. Emptiness pooled inside the zone, around an exhibit too small for it, is trapped white space, and on a content slide it is a defect: grow the exhibit, add the graphic the content earns under the exhibit-choice rule, or reallocate the zone. Title, section, quote, and closing slides are exempt, because on a frame slide the emptiness is the design and no exhibit is grown to fill it. Filling a zone never adds content to fill space and never stretches a data graphic past its honest proportions, and inside a diagram the nodes stay one size under the Diagrams section: the diagram fills the zone, the nodes do not grow within it.

- Create contrast with type scale. Pair a very large headline or hero number with small quiet labels, and keep the ratio between the largest and smallest text on a slide at roughly 3 to 1 or more.

- Hold margins of at least 0.6 in in PPTX and 96 px in HTML on every side. Keep at least 0.3 in or 32 px between content blocks, and use one gap size consistently between layout blocks across the deck. Inside a grouped diagram, spacing carries grouping instead, under the Diagrams section.

- Place one exhibit per slide at most. An exhibit is a chart, a table, a diagram, or an image. Combine two charts only when they form a single comparison, otherwise give the second point its own slide.

- Annotate the key finding directly on the chart. Mark the focal point with a callout, a highlight, or a contrasting series color so the audience never has to hunt for the takeaway.

- Prefer real visuals over iconography. Build custom SVG diagrams, restyle charts in the deck palette, or use one cohesive set of images. Never build the 3-box icon row, the icon grid, or rows of icons in colored circles.

- Use an icon only as a single focal mark or a small functional label, drawn in the deck palette at strong contrast. Never use icons as decoration to fill space.

- Ban the generic look outright in every style. No blue or purple gradients, no gradient fills of any kind as decoration, no stock corporate template layouts, no accent stripes or color bars on slide or card edges, and no short accent line under a title.

- Style charts identically across the deck. Use the same label colors, label sizes, and gridline treatment on every chart, set chart colors from the deck palette only, hide the legend on single-series charts, and show values on the marks.

- Label exhibits directly. Each label sits on or immediately beside the part it names, with a leader line when needed, never in a separate legend, numbered key, or caption block the reader must cross-reference. When direct labels clutter a diagram beyond readability, segment or split the diagram. Never revert to a key.

- Assign exhibit encodings by data kind. Quantity and order ride on position and length first, in the measured accuracy order: position on a common scale, then non-aligned position, then length, then angle, then area, then volume, then shading and saturation. Category rides on hue and shape. Give the attribute the reader must judge most precisely the most accurate available channel. Never put a category on a luminance or saturation gradient, which asserts a false order, and never put a quantity on hue, which has no order.

- Start every bar chart at zero. Give a slide chart no secondary axis and no 3D form. Reference graphics in a dense-profile appendix may carry forms the audience studies rather than glances.

- Carry many series or slices as small multiples, a grid of identical-format, identical-scale panels the reader learns once and compares many times, never as all series overlapped in one plot and never with scales varying between panels. Apply the form only to slices genuinely commensurable on one scale. Panels over incommensurable categories manufacture a comparison.

- Run the removal test on every element inside an exhibit: chart scaffolding, node decoration, connectors, bands. Ask whether removing the element loses information or meaning. What fails is erased or muted, never restyled. Necessary scaffolding is muted, not deleted. This test is the decoration ban of the exhibit-choice rule applied per element, inside the exhibit, where the slide-level rule does not reach.

- Treat a channel the deck's theme system has already assigned a meaning as reserved: a severity color vocabulary, a semantic color token, a standardised shape and color pairing. A reserved channel is not available for decorative differentiation, emphasis, or branding anywhere in the deck. Draw decorative variation only from channels and tokens the system leaves unassigned, and add variety by adding an unassigned token, never by repurposing an assigned one.

- Let no meaning in an exhibit or diagram ride on color alone. Every color distinction carries a second cue on the element itself, a label, shape, pattern, or position. A legend explaining colors does not satisfy this rule. A lightness difference counts as the second cue only at a relative-luminance contrast of at least 3 to 1.

- Left-align body text. Center only titles and hero numbers.

- Keep titles of the same slide type at the same position, size, and alignment on every slide. Compare slides against each other in QA, not only against themselves.

## Choosing the exhibit

- Give a slide a graphic only when the graphic earns its place: it evidences the slide's assertion, or it carries a relationship or quantity the text cannot carry as fast. A graphic that does neither is decoration. Cut it and let the slide stay typographic.

- Declare the reader's task before choosing an exhibit for data. Lookup of individual precise values takes a table. A pattern, trend, exception, or whole-set comparison takes a chart. A deck that owes both tasks carries both forms, or a heatmap, a table whose cells carry a magnitude color dimension while keeping the exact values. A form mismatched to the declared task is the defect, whichever form was chosen. What stays tabular is lookup and precise-value work, not comparative data generally, because comparative results often convert to a chart precisely because the interest is comparative.

- Choose the exhibit for numbers by the shape of the data. One or two numbers stand bare, as text or a hero number, with no chart. Precise values over a small set go in a table. Patterns, trends, and exceptions over many points go in a chart. A count out of a whole, or a frequency the audience must feel, goes in a unit chart or icon array stated in natural frequencies, such as 10 out of 1,000, never as a bare percentage. Comparisons of magnitude go in bars, sorted when values are close or categories run past about seven.

- Classify a quantitative exhibit's comparison before choosing its form. The headline's comparison is exactly one of component (share of a total), item (ranking), time series (change), frequency distribution (items per range), or correlation (relation between variables), read from the headline's signal words. The class selects the form, not the data and not a chart menu. A slide carrying two comparisons splits, or subordinates one. This classification binds quantitative exhibits only. Structural, spatial, and procedural content routes through the relationship rule below.

- Take the specific form from the chart type catalogue kept with this skill in chart-types.md. The catalogue records the chart forms the common build libraries offer, grouped by the data relationship each form answers, with the data shape it serves, the condition under which it beats a table or the plainer form, and its cautions. When the task test and the classification select a chart, the classification names the relationship, and the catalogue group for that relationship is the menu the form is chosen from.

- Choose the exhibit for content by the relationship it shows. A process or sequence takes a flow diagram in the shape of its relationship: linear, circular, or convergent. A part-whole or hierarchy takes a structure diagram, a tree or a matrix. A physical object the audience must recognize takes a photograph. A physical object the audience must act on or assemble takes a line drawing or diagram, which simplifies to the operative detail. A place takes a map only when location or geographic pattern is the point. An abstract concept takes no default visual: a chart when the concept is quantified, otherwise typographic.

- Convert a set of labelled items into a drawn, labelled diagram only when the diagram-earning test passes: the information the reader must use together is indexed by location, because the items bear spatial, part-whole, containment, adjacency, or connection relations, and the reader's inferences require finding several facts about one element and its neighbours at one place. In the diagram, group all information used together at one location. If a list loses nothing, keep the list. A diagram whose positions are arbitrary asserts proximity, containment, or connection the content does not have, and that false assertion is a defect.

- Reproduce standardized symbols exactly. When a slide displays a symbol from a standardized system, such as ISO 7010 safety signs, GHS or HazCom pictograms, or ANSI Z535 safety labels, reproduce the registered original, shape, color, and artwork, scaled and never redrawn, restyled, or recolored to the deck palette. A standardized symbol is content, not decoration: it is exempt from this skill's palette and icon rules, and substituting a generic icon for one is a content error, failed at the content gate.

## Sourcing photographs: the image pass

- When a deck needs photographs it does not have and the build runs with web access, run an image pass before building. Hunt per subject, preferring in order the subject's own published imagery, openly licensed sources, and licensed stock whose tier covers the deck's distribution. Record every placed image's source and license in the build record, carry an attribution line wherever a license requires one, and reject watermarked previews and any image whose license does not cover the deck's distribution state.

- Show a product as itself. A deck that launches, sells, or teaches a physical product or a software surface carries that product's own photography, renders, or screens ahead of generic category stock, and a deck about a product that never shows the product is a defect of the pass. Where the real thing cannot be had lawfully, record the absence and its cause in the build record rather than letting generic stock impersonate it.

- Where no lawful photograph exists (no web access, no covering license, a confidential or embargoed subject), route the visual to drawn graphics under the svg_graphics skill instead of placing an unlawful, watermarked, or placeholder image. A slide left typographic is lawful. A slide carrying an image the deck has no right to use is not.

- Treat hunted images under the style entry's image treatment, crop them to the exhibit zone they fill, and never let a hunted image's own branding, packaging, or marks stand in for the subject's where the subject is the point.

- Adding an exhibit never raises a slide's word caps. An exhibit-led slide is expected to land below the caps, and a slide at its cap with an exhibit is a density suspect.

## Diagrams

- Declare the deck's diagram element ceiling in the plan before building. A diagram carries at most that many elements. The ceiling's number is a plan determination, set per deck, never a constant of this skill.

- A diagram that would exceed the ceiling decomposes into a summary diagram plus detail diagrams, or splits across slides in the split-pair form. It never compresses to fit.

- Never scale a diagram down to fit a slide. When a diagram does not fit at the profile's type floors, split it across slides, or collapse groups of steps into one high-level node with the detail on its own slide, in that order. A global scale-down that takes labels toward or below the floor is a defect.

- Keep nodes of the same type inside one diagram at one size and one label size. A size difference inside a diagram is lawful only as a declared importance signal, or as upward-only expansion where a label cannot fit at the standard size after the label itself has been shortened. Spare room is never a reason for a bigger node.

- Between diagrams, size steps are permitted only as a theme-declared scale, bounded below by the profile's type floors and above by a ceiling the theme states. A size formula computed from node counts or label lengths is never a rule of a build.

- Write node labels as brief verb-first phrases. Phrase a decision node as a question, and label every decision exit with its answer. Achieve fit by shortening the label, never by growing the box past the diagram's standard size or shrinking the type.

- Read every diagram in exactly one direction, top to bottom or left to right, with the start at the origin corner. Spend layout effort in this priority order: eliminate connector crossings first, then bends, then asymmetry. Grid-snapping is neatness, not comprehension, and never justifies a crossing.

- Let the shape vocabulary bind. A diagram that uses the flowchart vocabulary takes its semantics with it, under ISO 5807: terminator only for start and end, rectangle for process, diamond only for a decision stated as a question with one labelled exit per answer, parallelogram for input and output. A semantic shape used decoratively, or a new shape invented for a new step type inside that vocabulary, is a defect. Declare one shape vocabulary per deck. Shapes from outside the declared vocabulary are lawful only as that declared vocabulary, applied consistently. A graphic that is not a flowchart is not bound, but borrowing its shapes borrows the meanings.

- Make differentiation decisive or absent. Where steps or elements are differentiated, the treatments must be clearly different. A slightly different weight, size, or shade reads as an error and creates no ranking. Merge near-duplicate treatments or push them apart. Subtle differentiation is a defect, not refinement.

- Let spacing carry grouping inside a grouped diagram before any container does. The gap within a group is clearly smaller than the gap between groups, about 2 to 1 as the usable default, and a ratio near 1.2 to 1 does not group. Add a border or band only where spacing alone cannot carry the grouping. This rule binds inside a grouped diagram, and the layout rule's one gap size binds between layout blocks, so the two do not conflict.

## Style roster

- Treat each entry below as a complete design system. A deck built in a style uses its background, palette, typefaces, scale, dividers, chart treatment, and image treatment together, and obeys its forbids list.

- Write palette values as six-digit hex without a leading hash in PptxGenJS, and with the hash in CSS.

### Editorial

- Set the background to warm paper F7F3EC, the surface tint to EFE6D8, the ink to 211D16, muted text to 6E6353, and the single accent to oxblood 7A1F1F.

- Set headlines in Playfair Display, falling back to Libre Caslon Text, then to Cambria for PPTX. Set body text in Source Serif 4, falling back to Georgia with slack, then to Cambria for PPTX. Set kickers and labels in a letterspaced uppercase sans, Inter or Arial.

- Build the type scale on a 1.333 ratio from a 17 pt or 28 px base. Let headlines run 34 to 48 pt in PPTX and 64 to 96 px in HTML.

- Divide zones with full-width hairline rules at 0.75 pt in the muted tone. Use rules as structure between the header zone and the body, never as a short underline beneath a title.

- Style charts as thin ink lines with no area fills, no gridlines except a single baseline, and direct labels at the line ends.

- Treat images as editorial photography with a warm consistent grade, set in straight-edged frames with a caption in small italic serif beneath.

- Forbid sans-serif headlines, cool gray or blue tones, drop shadows, rounded corners, and more than one accent color.

### Swiss Grid

- Set the background to white FFFFFF, the ink to 111111, muted text to 6B6B6B, a light surface to F2F2F2, and the single accent to Swiss red E30613.

- Set all type in Helvetica Neue, falling back to Inter, then to Arial. Use one family only, with weight and size carrying the hierarchy.

- Build the type scale on a 1.5 ratio from a 16 pt or 26 px base. Let headlines run oversized at 44 to 66 pt in PPTX and 88 to 130 px in HTML, flush left with tight leading.

- Lay out on a strict multi-column grid with visible discipline. Align every element to the grid, set text ragged right, and use generous empty columns as part of the composition.

- Divide with full-width black rules at 1.5 to 2.25 pt, or with whitespace alone. Never use hairlines, boxes with thin borders, or centered dividers.

- Style charts as flat bars and lines in black and the accent only, with no gridlines, no legend for two series or fewer, and labels set directly on the marks.

- Treat images as unadorned rectangles cropped hard to the grid. Use black and white photography unless the subject demands color.

- Forbid centered text, rounded corners, shadows, gradients, serif type, and any second accent color.

### Dark Technical

- Set the background to 0C1116, the surface to 151C24, the border tone to 2A3542, the main text to E8EEF4, muted text to 8B98A5, and one accent chosen per deck, either signal cyan 22C3E6 or terminal green 3FB96F.

- Set headlines in Inter or Space Grotesk, falling back to Arial. Set body text in Inter, falling back to Calibri or Arial. Set labels, code, and data in JetBrains Mono, falling back to Consolas with slack, then to Courier New.

- Build the type scale on a 1.25 ratio from a 16 pt or 26 px base, and break it deliberately for hero numbers at 72 to 110 pt in PPTX and 140 to 200 px in HTML.

- Commit to dark on every slide including the title and closing slides. Never sandwich a light content section into a dark deck.

- Divide with 1 px borders in the border tone and with surface contrast. Never use drop shadows to separate elements on dark.

- Style charts as thin bright lines on the dark background, with gridlines in the border tone at low visibility, direct labels, and the accent reserved for the focal series.

- Treat images as screenshots and diagrams on the surface tone, framed by the border tone. Build diagrams as line-art SVG in text and accent colors.

- Forbid light slides, purple or blue gradient glows, neon effects on more than the focal element, and light text below the muted tone for body copy.

### Brutalist Raw

- Set the background to F2F0EA or white FFFFFF, the ink to 000000, muted text to 4A4A4A, and the single accent to safety orange FF4D00.

- Set headlines in Archivo Black or Space Grotesk ExtraBold, falling back to Arial Black with slack. Set body text in Archivo or Space Grotesk, falling back to Arial. Set labels in a mono, Space Mono or Courier New, uppercase.

- Build the type scale on a 1.618 ratio from a 16 pt or 26 px base. Let headlines run 48 to 80 pt in PPTX and 96 to 150 px in HTML, uppercase, with tight leading.

- Frame content blocks with solid black borders at 2 to 3 px and hard offset shadows in black or the accent. Use no rounded corners anywhere.

- Divide with thick black rules at 3 pt or with full-bleed blocks of the accent. Expose the grid instead of hiding it.

- Style charts as heavy black bars with the focal bar in the accent, thick axes, and big direct labels. Avoid line charts with thin strokes.

- Treat images as raw, uncropped-feeling photography or coarse halftone, set flush inside black frames. Never apply soft filters or rounded masks.

- Forbid pastels, thin type weights, centered layouts, subtle gray hairlines, and any decoration that reads as polish for its own sake.

### Bauhaus Geometric

- Set the background to warm white F4F1EA, the ink to 161513, and the palette to exactly three primaries, red D22630, blue 1D4F9C, and yellow F2A900, used as flat shapes.

- Set headlines in Poppins or Josefin Sans SemiBold, falling back to Century Gothic for PPTX. Set body text in Poppins or Work Sans, falling back to Century Gothic or Calibri.

- Build the type scale on a 1.414 ratio from a 16 pt or 26 px base. Keep headlines geometric and compact at 36 to 54 pt in PPTX and 72 to 108 px in HTML.

- Compose with the primary shapes themselves. Use circles, semicircles, triangles, and bars in the three primaries as the composition and the divider system, placed on the grid.

- Style charts in the three primaries only, as flat bars, columns, and pie or donut forms with direct labels and no gridlines.

- Treat images sparingly. Prefer shape compositions and flat illustration in the primaries over photography, and duotone any photo into ink plus one primary.

- Forbid gradients, shadows, rounded organic forms, photography-led slides, and any color outside the three primaries plus ink and background.

### Retro Print

- Set the background to cream paper F3EAD8, the ink to 2B2118, muted text to 7A6A55, and two accents chosen per deck from rust C4502B, mustard D9A441, olive 6B7248, and faded teal 3E6B6F.

- Set headlines in Zilla Slab or Rokkitt, falling back to Bookman Old Style or Century Schoolbook for PPTX. Set body text in the same slab family at regular weight, falling back to Century Schoolbook.

- Build the type scale on a 1.25 ratio from a 17 pt or 28 px base. Keep headlines at 32 to 44 pt in PPTX and 60 to 88 px in HTML.

- Divide with double rules or single rules at 1.5 pt in ink, and frame plates with ink borders. A subtle paper grain or halftone texture is permitted as the one surface treatment.

- Style charts as ink line work and flat rust or mustard bars, with hand-labeled direct annotations and no digital-looking gradients or glows.

- Treat images with a halftone or duotone print treatment in ink plus one accent. Never place glossy full-color stock photography.

- Forbid pure white backgrounds, neon or saturated digital colors, sans-serif body text, and clean vector icon sets.

### Ma Minimal

- Set the background to white FFFFFF or bone F7F6F2, the ink to 1A1A1A, muted text to 8A867E, and one accent chosen per deck, either vermillion C73E2C or indigo 2A4D69.

- Set all type in Inter Light or Helvetica Neue Light, falling back to Calibri for PPTX. Use weights of 600 or below only, and let space and placement carry the hierarchy.

- Build the type scale on a 1.2 ratio from a 16 pt or 26 px base, then break it once per slide for a single large element. Keep most text small and quiet.

- Raise the whitespace floor to 50 percent for this style. Place content asymmetrically, low or to one side, and leave the rest of the slide deliberately empty.

- Use no dividers by default. Separate by distance alone, and allow at most one hairline in the muted tone when structure truly needs it.

- Style charts as a single thin ink line or a few ink bars with one accent mark, minimal labels, and no axes decoration.

- Treat one image as the slide when an image appears, set large with wide empty margins around it. Never build galleries or multi-image grids.

- Forbid cards, boxes, borders around content, multiple accents, bold display type, and any urge to fill the empty space.

### Consulting Dense

- Set the background to white FFFFFF, the ink to 1A1A1A, muted text to 5A6573, the primary to deep navy 1F3864, and one accent chosen per deck, either teal 0E7C7B or burgundy 8A1538.

- Set all type in Arial for PPTX or Inter for HTML, in one family throughout. Use bold for the action title and inline lead-ins only.

- Build the type scale on a 1.2 ratio from a 14 pt or 22 px base under the dense profile. Keep action titles at 24 to 30 pt in PPTX and 44 to 56 px in HTML so the full sentence fits on two lines.

- Lay out exhibit-first. Give the chart or table the left 60 percent of the slide and a narrow takeaway rail on the right, and put the source line at the bottom of every data slide.

- Divide with a single hairline under the action title zone in the muted tone and with whitespace elsewhere. Use no other decoration.

- Style charts in the primary plus grays, with the focal series in the accent, labeled axes with units, data labels on the marks, and the key finding annotated on the chart itself.

- Treat images as evidence only. Use diagrams and charts built in the palette, and keep photography out unless the subject is the photo.

- Forbid serif type, decorative imagery, more than two chart colors plus gray, unlabeled axes, and any slide whose title is a topic label instead of a sentence.

### Monochrome Accent

- Set the background to white FFFFFF or near-black 141414 for a dark variant, and build the whole deck on a gray ramp of FFFFFF, E8E8E8, 8A8A8A, 3A3A3A, and 1A1A1A. Add exactly one accent, with signal red E30613 as the default.

- Set all type in one family chosen per deck, such as Inter, Archivo, or Helvetica Neue, with Arial as the PPTX fallback. Never pair two families in this style.

- Build the type scale on a 1.414 ratio from a 16 pt or 26 px base, and let scale and gray value do the work that color does in other styles.

- Use the accent at most three times per slide, and only on the focal element, the key number, or the focal chart series. Everything else stays in the gray ramp.

- Divide with gray rules whose weight varies by zone, from hairline in E8E8E8 to 2 pt in 1A1A1A. Never divide with the accent.

- Style charts entirely in grays with the focal series in the accent, direct labels, and no legend for two series or fewer.

- Treat all photography as grayscale. Never place a color photograph in this style.

- Forbid a second accent, tinted or colored backgrounds, color imagery, and accent use on body text or bullets.

### Duotone Photographic

- Set the system on two tones chosen per deck, one shadow tone and one highlight tone. Use deep teal 0F3B3A with warm sand E8DCC8, or ink navy 14213D with paper F2E9DC, as the starting pairs.

- Map every photograph to the two tones before placing it. Set text in the highlight tone or white, and set any solid slide in the shadow tone.

- Set headlines in a bold condensed sans, Oswald or Archivo Narrow, falling back to Arial Narrow for PPTX. Set the small amount of body text in the same family at regular weight or in Inter.

- Build the type scale on a 1.5 ratio from a 16 pt or 26 px base. Let the headline run 48 to 72 pt in PPTX and 96 to 140 px in HTML over or beside the image.

- Cap text hard in this style. Run the title plus at most one support line per slide, and let the photograph carry the message.

- Place text only on calm areas of the image. Add a scrim of the shadow tone at 40 to 60 percent opacity where the image is busy, and never set text over faces or detail.

- Style charts rarely and simply, as highlight-tone lines or bars on the shadow tone, matching the photograph treatment.

- Forbid untreated color photographs, more than two image treatments in a deck, text blocks longer than two lines, and any palette color outside the two tones plus white.

### Meta Clean

- Suits consumer technology product briefings for partner and internal audiences who need friendly clarity at platform scale. Added for the Meta AI partner briefing smoke test, trialled on a three-slide test deck before real use.

- Set the background to white FFFFFF, the surface to F0F2F5, the ink to 1C1E21, muted text to 65676B, the divider tone to CED0D4, and the single primary accent to Meta blue 0064D1. Add a blue tint surface E7F3FF for the one focal area that needs it. Reserve three app identity colors for app identification only, always paired with the app name in text: Facebook blue 1877F2, WhatsApp teal green 128C7E, and Instagram magenta C13584.

- Set headlines and body text in Optimistic, falling back to Helvetica Neue, then to Arial for PPTX. Use one family only, with weight and size carrying the hierarchy.

- Build the type scale on a 1.25 ratio from a 16 pt or 26 px base. Let headlines run 32 to 44 pt in PPTX and 60 to 88 px in HTML.

- Divide zones with one full-width hairline rule at 1 pt in the divider tone between the header zone and the body. Use whitespace elsewhere. Never use a short rule under a title.

- Style charts as flat bars or lines in Meta blue and the gray ramp of ink, muted, divider, and surface only, with no gridlines except a single baseline, direct labels on the marks, values shown on the marks, and every bar chart starting at zero.

- Treat images as natural-color photography of people using the product, set in straight-edged rectangles with no overlay, no scrim, and no gradient. Use at most one image per slide.

- Forbid gradient fills of any kind, including the Meta AI gradient ring rendered as a gradient, dark slides sandwiched into the light deck, app identity colors used as decoration or as body text, rounded-corner card stacks, icon rows or icon grids, and any second primary accent beyond Meta blue.

- Assign the standard density profile, with no tightening of the shared limits.

## Adding a style to the roster

- Add a style only as a complete entry. An entry that cannot be specified concretely stays out of the roster until it can.

- Require every entry to contain all of the following before it may be used on a real deck.

  - A name and a one-line statement of the material and audience it suits.
  - Background and surface colors, ink and muted text colors, and the accent rule, all as hex values with their roles named.
  - A headline typeface and a body typeface, each with a fallback chain that ends in a PPTX-safe font.
  - A type-scale ratio, a base size for PPTX and HTML, and the headline size range.
  - A divider and rule treatment, stated as weights and colors.
  - A chart styling rule covering series colors, gridlines, and labels.
  - An image treatment rule.
  - A forbids list of at least three anti-patterns specific to the style.
  - A density profile assignment, standard or dense, with any tightening of the shared limits stated.

- Append the new entry as its own subsection at the end of the roster, written in the same form as the existing entries. Never edit the workflow, density, layout, or QA sections to accommodate a new style.

- Trial the new style before real use. Build a three-slide test deck in it, run the full QA in this skill including thumbnail inspection, and keep the entry only if the trial passes without exceptions.

- Remove or repair an entry that repeatedly fails QA. A style that cannot hold its own rules in practice is a liability, not an option.

## Build workflow for PPTX

- Build new decks as structured decks with PptxGenJS. Define the theme first, define one layout per slide frame, fill slides by placeholder name, and apply the theme after writing the file, so the deck restyles in one place and edits cleanly in PowerPoint. Name title shapes with the library's objectName option so the written file carries resolvable titles: the library's documented name option is ignored, and a deck whose titles do not resolve leaves the validator's title legs unrun.

- Hold the written package to the PowerPoint compatibility constraints. Lenient parsers accept forms PowerPoint's loader repairs, and a repair prompt on the delivery surface is a build defect, not a viewer quirk. The constraints: one theme part per master, so a slide master and a notes master never resolve to the same theme part. Content types declare only parts the package contains. In presentation.xml the master id lists precede the slide id list, in the schema's sequence. A text paragraph carries its properties element once, as its first child. Enumeration values are the schema's own, preset geometry names included. The package takes the corpus form: the content types part first, no directory entries, media parts stored and the rest deflated, no content-type default whose extension no part uses, and a thumbnail part present. Cure every violation in the generator as a post-write pass, never by hand-editing the packed output. Where a deck arrives from a generator that cannot cure at source, run the repair script bundled with this skill at repair_pptx.py, which cures the same class in Python and reports each cure it makes. The validator's file gate carries these checks as blockers.

- Build the deck in fonts that travel. A face with a metric-compatible substitute (Arial by Liberation Sans, Calibri by Carlito, Cambria by Caladea, Times New Roman by Liberation Serif) keeps its line breaks in a renderer that lacks the true face, and a face with no metric-compatible substitute (Arial Black is the standing example) keeps its layout only where the true face is installed. Basis: external evidence.

- Set the layout before adding slides. Use LAYOUT_WIDE at 13.33 by 7.5 in unless the user asks for 4 by 3, and remember that coordinates past the canvas edge are written silently and simply fall off the slide.

- Write colors as six-digit hex with no hash and no alpha baked in. Use the transparency and opacity options for translucency, each on the element type it supports.

- Build a fresh options object for every add call. PptxGenJS mutates option objects in place, so a shared shadow or style object corrupts later shapes.

- Keep shadow offsets at zero or above, use charSpacing rather than letterSpacing, and create one PptxGenJS instance per output file.

- Set bullet to true on list items with breakLine on every item except the last, and never type a literal bullet character. Set margin to zero on any text box that must align with a shape or a rule.

- Set line spacing and text insets explicitly on every text frame. Automatic line spacing is computed from font metric tables that renderers read differently, and a default inset is each renderer's own, so a setting left unset is a setting each surface chooses for itself. Basis: external evidence.

- Never let autofit carry a fit. Autofit stores a shrink ratio that each renderer recalculates against its own metrics, so a box that fits by autofit in one renderer sits at a different size in another, and no renderer reports the difference as overflow. Fit is proven by measure at the set size, with autofit off. Basis: external evidence.

- Put footer text, page numbers, and logos on the layout, never repeated on individual slides. Put speaker notes in addNotes, never in a text box on the slide.

- Keep charts native with addChart so they stay editable, and style them from the deck palette with titles, data labels, and quiet axes. Render a chart as an image only when PowerPoint has no native form for it, such as a Sankey or a network diagram.

- Build custom diagrams as SVG, rasterize them at 256 px or larger on the long edge, and insert them as images with the full data URI prefix. Keep the SVG source beside the build script so the diagram stays editable.

- Validate the written file before visual QA with the validator bundled with this skill at validate_pptx.py beside this file. It runs on the Python standard library alone, opens the deck as the zip of XML parts it is, and checks the rules the file itself decides, driven by a JSON contract that carries the deck's theme fonts, palette, size range, density profile, notes mode, and plan titles where the build has them. Fix every fault it reports in the generator rather than by hand-editing the packed XML. Its verdict covers the file legs only and never stands in for a fit judgement, which belongs to the rendered gates. Basis: external evidence.

- Fill a supplied template by a different route. Render thumbnails of the template first, map each content section to a suitable layout, vary the layouts instead of forcing every section onto one title-and-bullets slide, and delete any unused template group whole, image and text together.

- Edit template XML with a namespace-safe parser such as defusedxml. Do all structural work, adding, deleting, and reordering slides, before editing any slide content.

## Build workflow for HTML decks

- Build the deck as one self-contained HTML file with inline CSS and JavaScript. Use no build step and no framework, so the file opens anywhere and archives cleanly.

- Author every slide on a fixed 1920 by 1080 stage and scale the stage uniformly to the viewport. Require every slide to fit the viewport exactly, with no internal scrolling on any slide.

- Define the chosen style once as CSS custom properties for its palette, typefaces, scale, and rule weights. Let every slide consume those properties and nothing else.

- Load web fonts with a system fallback chain that ends in the style's PPTX-safe fallback, so the deck degrades gracefully offline and prints predictably.

- Add keyboard navigation, a slide counter, and a print stylesheet that emits one slide per page. Keep animation minimal and purposeful, and disable it in print.

- Build charts as inline SVG styled from the custom properties, with direct labels. Never drop in a chart library with its own default palette.

- Convert an existing PPTX by extracting its text and images first, showing the user the extracted content for confirmation, then rebuilding it in the chosen style rather than copying its old styling.

## QA gates before delivery

- Run every gate in order and fix failures at the source, in the generator or the markup, never by patching the rendered output. A deck is not done when the code runs. It is done when all four gates pass.

- Pass the content gate first. Extract all text from the finished deck and check for missing content, wrong order, typos, and leftover placeholder text such as lorem, TODO, or bracketed insert markers. Fix any hit before continuing.

- When the deck is built against a mandated list (topics, learning objectives, source requirements, a brief's required sections), check coverage at the content gate. Build a coverage map from each mandated item to its slide or slides and check it in both directions: a mandated item mapped to no slide fails the gate, and a content slide mapped to no mandated item is flagged as an orphan for a keep-or-cut decision. When no mandated list exists, no map is required and this check does not run.

- Pass the density gate second. Count words per slide from the extracted text and compare each slide against the active profile caps, the bullet caps, and the size floors. Split or trim every slide that fails, then rebuild and recount.

- Pass the file gate third for PPTX. Run validate_pptx.py against the deck's contract and clear every blocker and major it reports: package integrity, the PowerPoint compatibility constraints, shape ids unique on every slide, theme fonts and colours as recorded on the slides, geometry inside the slide bounds, leftover markup, the notes form the plan declares, alt text and reading order on a distributed deck, the native chart defect subset, and coverage against the plan's title list. A check the contract gives no inputs for reports as not run, never as passed. When the deck came from a template, baseline the validation against the template so its pre-existing faults do not read as yours while real regressions still surface.

- Pass the visual gate last, on every slide. Render the deck to images, as full-resolution PNG or JPEG renders from PDF for PPTX and as 1920 by 1080 screenshots per slide for HTML, and inspect every image, ideally with fresh eyes or a subagent that did not write the build.

- Judge text fit on the renderer the deck is delivered to. A render from any other surface is evidence about that surface: it clears the boxes whose fonts resolve to the true face or a metric-compatible substitute in that surface, under the contract headroom of 5 percent of the box on each side, and it leaves every other box unjudged rather than passed. Basis: owner observation and external evidence, with the headroom number an owner determination.

- Inspect each rendered slide against this checklist and record a pass or a fix for each item.

  - No text overflows its box or the slide edge, and no word or figure breaks across lines.
  - No elements overlap, collide with footers or source lines, or sit closer than the minimum gap.
  - Margins hold on every side and similar elements align consistently across slides.
  - Density looks as measured. No slide reads as crowded, and the whitespace floor holds.
  - No content slide strands a small exhibit in its zone. Emptiness sits around the zone, not pooled inside it.
  - The focal point is singular and obvious within two seconds.
  - Only roster colors appear. Flag any off-palette color, any gradient, and any accent used beyond its rule as palette drift.
  - Typefaces and sizes match the style entry, and chart labels look identical from chart to chart.
  - Images carry the style's treatment consistently, and no icon grid or icon row appears anywhere.
  - Titles of the same slide type sit at the same height and alignment across the deck.
  - Split pairs share one layout and one exhibit family, and the title list still passes the ghost deck test with every split in place.

- Re-render only the slides you changed after fixes, inspect them again, and stop when the changed slides pass. Deliver only after the visual gate passes on the final files.

## Available connectors

- Google Slides, through your platform's connector for it, for delivering or importing a finished deck when the user wants it in Google Slides.

- Vercel, through your platform's connector for it, for hosting an HTML deck at a live URL when the user wants to share it by link.

- Use your platform's connector and skill discovery to find other connectors and related skills.

- If nothing here fits, look on the web for a maintained API or MCP server and set it up as a custom connector, or build one.

## Websites

- [anthropics/skills pptx skill](https://github.com/anthropics/skills/blob/main/skills/pptx/SKILL.md) for the reference PptxGenJS workflow, structured deck construction, and render QA procedure this skill adapts.

- [zarazhangrui/frontend-slides](https://github.com/zarazhangrui/frontend-slides) for the reference single-file HTML deck approach, style preset discipline, and visual style discovery by preview.

- [hugohe3/ppt-master](https://github.com/hugohe3/ppt-master/blob/main/skills/ppt-master/SKILL.md) for the reference routed workflow covering generation, template filling, and beautifying of native PPTX decks.

- [Gabberflast/academic-pptx-skill](https://github.com/Gabberflast/academic-pptx-skill) for the reference content discipline of action titles, exhibit discipline, and text limits in evidence-led decks.
