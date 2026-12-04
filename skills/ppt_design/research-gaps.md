# Research register — ppt_design remaining gaps

Pass date: 2026-12-04. Status: dispositions only. Nothing in this register amends `SKILL.md`; each item is adopted, amended, or rejected as separate work by the commissioning coordinator or owner.

## Intake and pole

- **Pole I** — a design question (what rules should the `ppt_design` skill carry?) plus an external field (published presentation, instructional-design, style-guide, standards, and data-visualisation practice). The skill text and the coverage audit are the primary corpus; everything from the web is exemplar evidence.
- **Intake items:** the six gaps named in the coverage audit (`NAVOSH-DECK-PLAN-V2.md`, "Gaps in the ppt_design skill" — the audit is the source of the gap list only), plus two owner-added items: acronym and glossary placement, and exhibit / visual-selection rules. Plus the owner's added question: should the skill state a deck length?
- **Scope correction applied (owner, 2026-12-04):** dispositions are derived from cross-use-case evidence — speaker-led talks, pitches, training and catalogue decks, read-ahead and consulting decks, academic decks, personal decks, enterprise decks. Any single build's choices, including the NAVOSH deck's (24 slides, minimal notes for that deck, own action title per followup), are one data point and do not bind the skill-level recommendations. Where the general evidence supports a rule that differs from that build's choice, the register says so.
- **Decision the result changes:** which amendments, if any, are written into `SKILL.md` as separate work.
- **Adoption surface:** this register, filed beside the skill in the spec repo.

## Bound

- Depth 1: every item arises directly from the skill text, the audit, or the field in front of the lanes.
- Budget: four independent research lanes (length; training-deck structure; coverage, citations, acronyms; exhibit selection), one batch each, web sources only.
- Stop condition: saturation per lane — lanes returned with their honest absences named rather than the field forced.
- Generation independence: the four lanes worked alone, in writing, from separate briefs, with no access to each other's output. Pooling and curation happened after all four returned. The independence rule is met (four generators, minimum two); no waiver needed.

## Field summary

Evidence actually found, by family:

- **Measured data exists for exactly one deck type.** Investor pitch decks carry platform measurements (DocSend: mean page counts and viewing times, by outcome). Every other type's numbers in this register are rules of thumb stated by their own sources as rules of thumb, with no dataset behind them.
- **Training and instructional design is the deepest literature.** Notes conventions, continuation practice, ordering principles, overload triage, and coverage mapping all have attested forms there, mostly at reference tier (professional bodies, university teaching centres, open textbooks).
- **Style-guide law is primary-tier and consistent on acronyms.** US federal plain-language guidelines, the DoD issuances style guide, Google and Microsoft style guides agree on first-use expansion and the single-use ban; they differ on the scope of "first use."
- **Standards are primary-tier and absolute on symbols.** ISO 7010, OSHA HazCom Appendix C, and ANSI Z535 fix symbol form; none of them addresses slide decks directly, so the deck rule is a derivation, named as such.
- **The craft literature is split in exactly one place:** continuation-slide titles, where presentation-craft commentary and accessibility guidance prescribe opposite forms for different reasons.
- **Personal decks (weddings, community, hobby talks) are nearly absent from the prescriptive literature found.** Dispositions touching them rest on professional-context evidence generalising, and are graded accordingly.

## Residual inventory (the gaps, restated as the skill's residual)

The skill as written leaves these sub-questions with no fitting rule: (1) notes content between full narration and nothing; (2) the form of a split slide pair; (3) any check that mandated content survived the build; (4) ordering for non-argument decks; (5) citation duty outside the dense profile; (6) prioritisation when content exceeds the slot; (7) where acronyms and definitions live; (8) when a slide earns a graphic and which kind; (9) what length a deck should be. Nine sub-questions in, nine dispositions out; the sub-questions the evidence could not settle are carried to the residual at the end, not silently closed.

## Generation record

Candidates were generated per item from the lane evidence, in pattern form (context, forces, mechanism, consequences, transfer condition). Supporting sweeps run during curation:

- **Assumption-negation:** the assumption "a rule that helps one deck type helps all" was negated per item; three of nine dispositions came out keyed to use case or profile rather than universal (items 3, 7, and the length form), which the un-negated reading would have missed.
- **Negative-case analysis:** the NAVOSH build's recorded choices were run as negative cases against each candidate rule. Two candidates failed against them and were reshaped (item 2's title rule gained its accessibility rider from the accessibility evidence, not from the build; item 7's re-expansion scope was set by style-guide evidence against both the build's deck-scope rule and a per-slide alternative). One candidate (a universal slide-count cap, length item) was falsified outright by measured data.
- **Morphological check on the length question:** dimensions — what is bounded (slides, minutes, reading time, topics), the bound's form (cap, range, formula, unstated), the driver (slot, topic count, narrative beats, reader tolerance). The surviving configuration is stated in item 9; the struck cells are named there.

## Items

Each item: disposition, recommended rule form where amending, evidence with provenance (source, tier, retrieved 2026-12-04 throughout), grade, and price — what the amendment costs the skill in complexity, and what breaks without it.

### Item 1 — Minimal-notes mode (audit gap 2)

**Disposition: AMEND.** Prose routing gains a third mode beside full speaker notes and appendix.

**Recommended rule form.** Notes content is set by mode, chosen at the planning stage with the prose route: *full* (narration prose, the current rule), *minimal* (an allowed-contents list only: the citation for the slide's claims, and the items that must be exact — a figure, a definition, a warning or trap the presenter must not get wrong), *none*. In minimal mode, narration prose in notes is a defect, and teaching overflow routes to followup slides or the appendix under the existing routes. QA gains one check: in minimal mode, audit notes against the allowed list.

**Evidence.**
- Facilitator guides "should not be a script"; they add session structure and allow the facilitator to adapt — ATD, *Design Considerations for Facilitator Guides* (reference, professional body). https://assets.td.org/asset/95358221-6d5a-4bd8-b412-6cfbf07c245d/Design-Considerations-for-Facilitator-Guides.pdf
- The same ATD corpus carries script fragments only where consistency matters, marked SAY: and DISCUSS:, plus timing and slide references — ATD, *Creating a Participant/Facilitator Guide* (reference). https://assets.td.org/m/3732b356d4ebcaab/original/Creating-a-Participant-Facilitator-Guide-0.pdf
- Notes carry keywords and cues, never full text; the single full-text exception is material that must be exact, such as a quotation, **together with its citation** — *Beyond the Podium*, Penn State open textbook, ch. 13.3 (reference). https://psu.pb.unizin.org/beyondthepodium/chapter/13-3-take-note-do-not-speak-without-notes-learn-to-use-them-effectively/
- A nine-guide synthesis converges on six note contents: trigger keywords, delivery cues, time marks, transitions, sources in short spoken form, and exact material as the sole full-text class — EdCitation (expert commentary). https://edcitation.com/newsletter/how-to-write-speaker-notes

**Grade:** transferable. The minimal mode is the attested "cues plus exact material" convention with its contents list tightened; the citation-plus-trap form is that convention's exact-material class, not an invention.

**Price.** Complexity: one routing mode, one contents list, one QA line — the smallest amendment in this register. Without it: any deck that is presented live *and* kept as a reference (training decks, multi-instructor decks, conference talks later circulated) has no lawful route in the skill; the binary forces either a script dump nobody reads or an appendix that strands the presenter. Transfer condition: minimal mode presumes the slides carry the teaching content, which is the training-deck case; a pitch or keynote presenter who genuinely needs narration keeps full mode.

### Item 2 — Continuation-slide convention (audit gap 1)

**Disposition: AMEND.** A split-pair convention: titling, shared form, and a QA check.

**Recommended rule form.** A slide split for doing two jobs produces a pair in which (a) each slide carries its own action-title sentence stating its own takeaway — "(continued)" and any bare topic-label repeat are banned as title forms; (b) the pair shares one layout and one exhibit family, so the split reads as one argument in two frames; (c) where the deck is subject to accessibility requirements, a part marker ("1 of 2", "2 of 2") is appended to each title; (d) QA extends the ghost-deck test: the title list, read in sequence with all splits present, must still tell the whole argument, and each split pair is checked for shared layout and exhibit family.

**Evidence.**
- Accessibility rule: every slide needs a unique title; continued content takes "(1 of 2)" appended — Government of Canada, Digital Accessibility Toolkit, PowerPoint tip sheet v1.3, 2024 (primary, official guidance). https://a11y.canada.ca/en/tip-sheet-for-microsoft-powerpoint-presentation/
- Same rule, university form: "Example Title 1 of 2" / "Example Title 2 of 2" — *Accessible Course Content Creation: A Reference Guide*, Cal State Pressbooks (reference). https://pressbooks.calstate.edu/accreference/chapter/powerpoint-slide-structure/
- Craft counter-rule: repeated titles and "continued" titles are a named mistake, because the audience will not integrate points across slides; give each part its own slide under an introductory framing — Dave Paradi, Think Outside The Slide, issue 284, 2013 (expert commentary). https://www.thinkoutsidetheslide.com/issue-284-april-16-2013/
- One core point per page; a crowded page splits into a new page carrying a new subtopic point — Duarte, *Slidedocs*, 2014 (aggregator-hosted primary text). https://www.scribd.com/presentation/365706287/duarte-slidedoc-download
- "(Continued)" permitted as a qualifier — Dan Wallach, Rice University course rule (expert commentary). Recorded as the dissenting form the recommendation rejects: it satisfies neither the uniqueness purpose (a repeated title plus a suffix is navigable but carries no point) nor the craft purpose (no own takeaway).

**Why the reconciliation holds.** The two camps regulate different properties: accessibility guidance regulates title *uniqueness* for screen-reader navigation; craft guidance regulates that each slide carry *its own point*. An own-sentence title satisfies both at once, and the part marker is added only where accessibility binds, where it costs the craft rule nothing.

**Grade:** transferable, with the part-marker clause conditional on accessibility requirements applying to the deck.

**Price.** Complexity: one convention paragraph and one QA line. Without it: builders improvise split forms per deck — the observed failure modes are "(continued)" titles that fail the ghost-deck test, and pairs that drift layout mid-argument. Note, per the scope correction: the general evidence adds the accessibility rider to the form one current build recorded (own action title, no marker); that build keeps its owner's ruling, and the skill takes the rider because the accessibility sources are primary-tier and the rider is free where it does not bind.

### Item 3 — Coverage / completeness gate (audit gap 3)

**Disposition: AMEND, keyed to use case.** A conditional gate, not a universal one.

**Recommended rule form.** When a deck is built against a mandated list — topics, learning objectives, source requirements, a brief's required sections — the build produces a coverage map (mandated item → slide or slides) as a build artifact, and the content gate checks it in both directions: a mandated item mapped to no slide fails the gate, and a content slide mapped to no mandated item is flagged as an orphan for a keep-or-cut decision. When no mandated list exists (personal decks, expressive talks, exploratory pitches), the gate does not run and the map is not required.

**Evidence.**
- Constructive alignment: outcomes are defined first, and teaching activities and assessments are mapped to them; an unaligned outcome is a gap — MacPherson Institute, McMaster University, on Biggs (reference, university teaching centre). https://mi.mcmaster.ca/lesson-planning/lesson-planning-outcomes-and-alignment/
- Backward design: outcomes, then assessment evidence, then content derived from the outcome list — Wiggins & McTighe, via the same McMaster source and the University of New Hampshire Teaching & Learning Resource Hub (reference). https://www.unh.edu/teaching-learning-resource-hub/design/course-design
- Curriculum mapping exists to make objectives, assessments, and content visible in relation so no objective is left uncovered — Loyola Marymount University Pressbooks, *Content Mapping* (reference). https://lmu.pressbooks.pub/oerfsjfaculty/chapter/content-mapping/
- Compliance training practice: a traceability matrix links each module to its regulation, policy, or SOP, and auditors read it first — Upside Learning, *Compliance eLearning for Regulated Industries* (expert commentary). https://blog.upsidelearning.com/compliance-elearning-regulated-industries/

**Grade:** transferable for mandated-content decks; the keying (gate off when no mandate exists) is what keeps it from being dead weight elsewhere.

**Price.** Complexity: one conditional gate plus a build artifact the builder must maintain during the build. Without it, for mandated decks: a required topic can vanish in a split, a merge, or a trim and every existing gate still passes — density, file, and visual gates are all blind to absence. For non-mandated decks the price of a universal gate would be pure overhead, which is why the disposition is keyed rather than universal.

### Item 4 — Catalogue spine (audit gap 4)

**Disposition: AMEND.** Add the catalogue as a third spine, with an ordering precedence rule.

**Recommended rule form.** A deck whose contents are mandated topics standing as equal siblings uses the catalogue spine: no governing argument is imposed across topics. Order is set by precedence — (a) prerequisite dependency (a topic that must be understood before another goes first), (b) the audience's job-task or workflow sequence, (c) risk or severity, (d) the source document's own order, used when none of the above discriminates and kept then because it makes the deck auditable against its source. Frame slides (title, governing context, close) still bookend the catalogue, and each topic still carries its own action title.

**Evidence.**
- Prerequisite ordering: learning hierarchies, built by task analysis, "provide a basis for the sequencing of instruction" — Gagné, Briggs & Wager, *Conditions of Learning*, 1992 (peer-reviewed / standards, hosted summary). https://www.academia.edu/8219664/Conditions_of_Learning_R_Gagne
- Risk ordering is attested compliance practice: a risk-based programme starts from "what risks pose the greatest threat, and who needs to understand them?" — NAVEX, *How to Develop a Compliance Training Program* (expert commentary, compliance vendor). https://www.navex.com/en-us/blog/article/how-to-develop-a-compliance-training-program/
- Subject-logic ordering in a worked exemplar: an OSHA-funded mandated-topic curriculum sequences by hazard-control logic (standards and definitions, health risk, exposure controls, administrative controls and PPE, housekeeping, competent person, written plan), each unit with stated objectives — OSHA / University of Washington, *Crystalline Silica Curriculum* (primary, worked exemplar). https://www.osha.gov/sites/default/files/2022-01/Crystalline%20Silica%20Curriculum.pdf
- **Honest absence:** no instructional-design or compliance source found states "follow the source instruction's own order" as a recognised design convention. It appears only as unexamined practice in individual decks. That is why source order sits last in the precedence, as the fallback, not first as the rule.

**Grade:** transferable. Three of the four precedence levels are attested; the precedence ordering itself, and source-order-as-fallback, are this pass's synthesis and are graded plausible-but-synthetic, not matched.

**Price.** Complexity: one spine entry and a four-level precedence list. Without it: catalogue decks get forced into the pyramid or SCR, which manufactures a false argument hierarchy among equal topics — the distortion shows up as a governing message the material does not support and topic order decided by rhetoric instead of dependency or risk.

### Item 5 — Citation treatment across profiles (audit gap 5)

**Disposition: AMEND.** The on-slide citation duty becomes profile-independent.

**Recommended rule form.** Every content slide in either profile that carries borrowed data, a borrowed figure, or a sourced claim carries a brief source line on the slide (author or body, year or document identifier — short form). The dense profile keeps its stronger form (full citation discipline and a references slide). Speaker notes and spoken credit do not substitute for the on-slide line in any profile, because decks are shared as files and notes do not survive sharing.

**Evidence.**
- Two-layer practice: brief in-text citation on the slide where the material is used, plus a full references list at the end — Queen's University Library, *Citing Sources in Presentations, APA 7th* (reference, university library guide). https://guides.library.queensu.ca/COMM101/citing-sources
- Same form, with images and graphics explicitly included — Iowa State University Library, *Citations — APA Style* (reference). https://instr.iastate.libguides.com/VCS495/APA
- APA itself publishes no slide-specific rule; the two-layer form is accepted practice derived from library guidance — CASRAI synthesis of university library guides (aggregator). https://casrai.org/guides/how-to-cite-sources-in-a-powerpoint-presentation
- No source found relaxes the on-slide requirement for speaker-led decks; the speaker's voice carrying the explanation (Duarte, expert commentary, https://www.duarte.com/blog/qa-how-to-influence-through-visual-storytelling-2/) is an argument about explanation, not attribution, and a shared PDF drops the notes either way.

**Grade:** transferable.

**Price.** Complexity: near zero — one requirement moves from dense-only to both profiles, and the skill's density accounting already excludes source lines from the body word cap, so the density price is nil. Without it: a standard-profile deck that is presented once and then circulated — the commonest enterprise and academic pattern — carries unattributed claims in exactly the artifact that persists.


### Item 6 — Overload rule (audit gap 6)

**Disposition: AMEND.** Add a prioritisation rule to the budget rule, with a hard boundary between depth and coverage.

**Recommended rule form.** When mandated topics, after defensible splits, exceed the slot budget, triage applies to *depth, never to mandated coverage*: every mandated topic keeps its slide. Depth demotes in this order — supporting detail to the appendix, examples and enrichment to notes or a job aid, non-mandated topics to the appendix or out entirely. Non-mandated content triages freely under the must / need / nice-to-know sort. If depth demotion still cannot fit the slot, the remedy is a series (two decks or two sessions), not a longer slot overrun and not a dropped topic.

**Evidence.**
- The triage itself: categorise content as "must know" / "nice to know" / "does not need to know now" explicitly to prioritise against the available timeframe — Futures Without Violence, *The Accidental Educator's Curriculum Writing Toolkit* (reference). https://futureswithoutviolence.org/resource/the-accidental-educators-curriculum-writing-toolkit/
- The tier definitions: must-knows are prerequisites, foundations, survival skills; nice-to-knows "may be skipped entirely without jeopardizing students' progression" — Leslie Owen Wilson, *Must knows, Need to knows, Nice to knows* (reference). http://thesecondprinciple.com/wp-content/uploads/2014/02/priority-ppt.pdf
- Demotion destinations are specified in practice, not left vague: nice-to-know material goes to the appendix of the course manual or to "Further Reading" — Langevin Learning, *5 Techniques to Make Your Training Leaner* (expert commentary). https://langevin.com/5-techniques-to-make-your-training-leaner/ — and to resource tabs, FAQs, searchable glossaries, and job aids — Articulate, *Transform PowerPoint Overload to E-Learning That Works* (expert commentary). https://www.articulate.com/br/blog/transform-powerpoint-overload-to-e-learning-that-works/
- The warrant for cutting at all: Mayer's coherence principle — extraneous material excluded, learning improves — via Structural Learning's synthesis of Mayer and Sweller (reference). https://www.structural-learning.com/post/multimedia-for-learning
- **The boundary:** across the compliance sources, risk-based practice reorders and re-weights mandated content; no source found permits demoting a *mandated* topic below delivery. The depth-not-coverage line is the consistent distinction, and it is what separates this rule from a generic "cut what doesn't fit."

**Grade:** transferable; the depth-not-coverage boundary is matched across sources, the demotion order is synthesis of the attested destinations.

**Price.** Complexity: one rule paragraph attached to the existing budget rule. Without it: the two observed failure modes are slot overrun and silent dropping of mandated topics — and the second is exactly the failure item 3's coverage gate exists to catch, so the two amendments interlock (this rule prevents, that gate detects). For non-mandated decks the rule costs nothing; the triage is the standard sort builders already improvise.

### Item 7 — Acronym and glossary placement (owner-added)

**Disposition: AMEND — the provisional rule under test is confirmed in structure and amended in two places.** The provisional rule (expand at the introduction slide; slide-local terms defined on their own slide; full glossary in the appendix; regulatory definitions that are the exhibit stay on the slide) matches the primary-tier evidence on three of its four clauses. The amendments: the scope of "first use," and the single-use ban.

**Recommended rule form.**
- Expand every acronym at first use, with the acronym in parentheses; use the acronym alone after. *Scope of first use:* deck scope for speaker-led decks (the presenter controls the order the audience meets slides); **section scope for read-ahead decks** — re-expand at the first use in each section, because read-ahead audiences enter mid-deck and flip back, which is the audience-flipping problem in its actual form.
- A term used once in the deck is spelled out in full and its acronym is never introduced. A term the audience demonstrably already knows is never expanded.
- An acronym may stand alone in an action title when space requires, with the expansion in the slide's first body text or source line.
- A glossary is collected in the appendix, never at the front, when the deck uses more than a handful of recurring acronyms or the deck is kept as a reference artifact. Slide-local terms are handled on their own slide under the single-use rule, not sent to the glossary.
- A definition that is itself the content — a regulatory definition being taught, a term whose meaning is the slide's exhibit — stays on the slide in full. Glossary entries carry expansions and short glosses only, never substantive or regulatory material.
- Expansions count as body words under the density caps. The cost control is the single-use ban and the known-to-audience exemption, not an accounting exemption.

**Evidence.**
- Minimise abbreviations; always define at first use; do not define abbreviations everyone knows, because defining them "is just taking up space" — Federal Plain Language Guidelines, plainlanguage.gov (primary, US federal). https://github.com/gsa/plainlanguage.gov/blob/HEAD/_pages/guidelines/words/minimize-abbreviations.md
- Spell out at first mention with the abbreviation in parentheses; a term used only once gets no abbreviation; audience-known terms are not spelled out; an abbreviation may stand in a heading with expansion in the first following text — Google Developer Documentation Style Guide, *Abbreviations* (primary / reference, publisher style guide). https://developers.google.com/style/abbreviations
- Scope is per article, page, or screen, not per document forever — Microsoft Writing Style Guide, *Acronyms* (primary / reference). https://learn.microsoft.com/pt-br/style-guide/acronyms
- Re-expansion at structural boundaries is prescribed: spell out on first use within each chapter and on each web page — Military OneSource MC&FP Style Guide (primary, DoD). https://styleguide.pre.militaryonesource.mil/writing-best-practices/abbreviations ; and a mechanism for the expanded form must be available per page — WCAG 3.1.4, W3C (standards). https://www.w3.org/WAI/WCAG21/Understanding/abbreviations.html
- First-use expansion plus a **mandatory** glossary for issuances over 2 pages using acronyms; consider not using an acronym at all for infrequent terms — *Writing Style Guide and Preferred Usage for Department of Defense Issuances* (primary, US DoD). https://webarchive.library.unt.edu/web/20121019162657mp_/http:/www.dtic.mil/whs/directives/corres/writing/Writing_Style_Guide.pdf
- Definitions: define a word where you use it; avoid definition sections at the beginning or end, and if one is unavoidable put it at the **end**; never include regulatory or other substantive material in definitions — substantive material belongs in the body — Federal Plain Language Guidelines, *Dealing with definitions*, 2011 (primary). https://permanent.fdlp.gov/gpo133133/www.doi.gov/files/migrated/open/upload/Plain_Language_PDF.pdf
- The density cost is acknowledged in the sources themselves: an abbreviation the reader must mentally expand slows comprehension until heavy use gives it its own identity — Google Developer Documentation Style Guide and Google Technical Writing (primary / reference). https://developers.google.com/tech-writing/one/words

**Where the provisional rule changed, and why.** (a) "Expand at the introduction slide" is deck-scope only; the per-chapter and per-page standards (Military OneSource, Microsoft, WCAG) show the field scopes first use to the unit the reader actually enters, and for a read-ahead deck that unit is the section. The deck-scope form stands for speaker-led decks. (b) "Slide-local terms defined on their own slide" is sharpened by the single-use ban: a slide-local term is spelled out and its acronym is not introduced at all, unless the audience will meet the acronym elsewhere. Both amendments are evidence-driven and apply to the skill generally; any single build's recorded choice stands as that build's ruling.

**Grade:** transferable, with two clauses graded as inference rather than matched — section-scope re-expansion for decks (inferred from per-page and per-chapter standards; no source prescribes it for slides as such), and the exhibit-definition line (inferred from the plain-language bar on substantive material in definitions; no training-specific source states it for slides).

**Price.** Complexity: one placement rule with a mode key (speaker-led vs read-ahead) and a glossary trigger — medium, the second-largest amendment here. Without it: acronym-dense decks (technical, regulatory, enterprise) either expand everywhere and blow the word caps, expand once and strand the mid-deck reader, or improvise per build. The word-cap cost of expansions is real and is paid deliberately: the sources treat unexplained acronyms as a comprehension tax on every reader, against a one-time word cost on one slide.

### Item 8 — Exhibit and visual-selection rules (owner-added)

**Disposition: AMEND.** Add an exhibit-selection section: a threshold test, a content-to-exhibit mapping, and a standardized-symbol rule. Researched generally across deck types; no build-specific content.

**Recommended rule form.**
- *Threshold test.* A slide earns a graphic when the graphic evidences the slide's assertion or carries a relationship or quantity the text cannot carry as fast. A graphic that does neither is decoration and is cut; the slide stays typographic. (Assertion–evidence test plus the coherence principle.)
- *Numbers.* One or two numbers: bare numbers, hero number, no chart. Precise values over a small set: a table. Patterns, trends, exceptions over many points: a chart. A count out of a whole, or a frequency an audience must feel: a unit chart or icon array in natural frequencies ("10 out of 1,000"), not a percentage. Comparisons of magnitude: bars; close values or more than about seven categories: sorted bars, not a unit chart.
- *Content type.* Process or sequence: a flow diagram chosen by the relationship (linear, circular, convergent). Part-whole or hierarchy: a structure diagram (tree, matrix). A physical object the audience must recognise: a photograph. A physical object the audience must act on or assemble: a line drawing or diagram (drawings simplify to the operative detail). Place: a map only when location or geographic pattern is the point. Abstract concept: no default visual — a chart if the concept is quantified, otherwise typographic.
- *Standardized symbols.* When a slide displays a symbol from a standardized system (ISO 7010 safety signs, GHS / HazCom pictograms, ANSI Z535 safety labels), it reproduces the registered original exactly — shape, colour, artwork — scaled, never redrawn, restyled, or recoloured to the deck palette. A standardized symbol is content, not decoration: it is exempt from the roster's palette and icon rules, and substituting a generic icon for it is a content error, failed at the content gate.
- *Density interaction.* Adding an exhibit does not raise the slide's word caps. The caps already assume at most one exhibit; a graphic and a full text block compete for the same visual channel, so an exhibit-led slide is expected to land below the caps, and a slide at the cap with an exhibit is a density-gate suspect.

**Evidence.**
- One or two numbers: use the numbers directly as text, no graph — Knaflic, *Storytelling with Data*, 2015 (aggregator summary of a primary expert book). https://coreanalitica.com/how-to-communicate-effectively-using-stories-and-data-according-to-the-book-storytelling-with-data/
- Tables for precise values in small sets; graphs for patterns across many points — Stephen Few, *Effectively Communicating Numbers*, 2005 (aggregator summary of a primary expert paper). https://rstudio-pubs-static.s3.amazonaws.com/111693_f5f0408efb114483b2798516a4724380.html
- Icon arrays improve risk understanding across numeracy levels; natural frequencies beat percentages (Cochrane review, standardised mean difference 0.69) — Galesic, Garcia-Retamero & Gigerenzer, *Health Psychology* 28(2), 2009 (peer-reviewed). https://psycnet.apa.org/doi/10.1037/a0014474 ; Cochrane synthesis via https://www.readingtheevidence.org/articles/communicating-risk-with-natural-frequencies/ (expert commentary)
- Chart choice by data relationship under nine headings; maps only when precise location matters more than anything else; magnitude charts show counted numbers, not calculated rates — FT Visual Vocabulary, Financial Times Chart Doctor (reference, newsroom style guide). https://www.pmartin.net/0fc6a160-44f3-4836-855a-1a8b536a263a
- Diagram archetypes chosen by the relationship shown — flow for sequence and process, structure for part-whole and hierarchy — Duarte, *slide:ology*, 2008 (expert commentary summary). https://www.consultantsmind.com/2016/11/21/slideology-2/
- Line drawings for instructions (they simplify to key details); photographs where a precise representation of the actual object matters — *Technical Writing: An Open Educational Resource*, ch. 12 (reference, open textbook). https://human.libretexts.org/Courses/Harrisburg_Area_Community_College/Technical_Writing:_An_Open_Educational_Resource/01:_Chapters/12:_Visuals_in_Technical_Documents
- The assertion–evidence test: the visual is chosen to evidence the slide's specific assertion, and not to be a bullet list — Michael Alley, *Guidelines for Assertion–Evidence Slides*, Penn State (primary, author's guidelines). https://www.writing.engr.psu.edu/guidelines_AE_slides.pdf
- ISO 7010:2019 prescribes safety signs whose originals "can be scaled for reproduction and application purposes" — reproduction of the registered originals, not redrawn variants — ISO (primary / standards). https://www.iso.org/standard/72424.html
- HazCom pictogram form is fixed by mandatory regulatory text: square set at a point, black symbol on white, red frame; a frame without a symbol is not permitted — OSHA, Appendix C to 29 CFR 1910.1200 (primary, regulatory text). https://www.osha.gov/sites/default/files/2018-11/fy13_sh-24928-13_Section_4_-_Appendix_C_to_HazCom.pdf — confirmed as not freely variable by OSHA's 2012 standard interpretation (primary). https://www.osha.gov/laws-regs/standardinterpretations/2012-12-20
- ANSI Z535.4 fixes signal-word and colour pairings by severity; substituting colours or words changes the coded severity — ANSI (primary / reference). https://blog.ansi.org/ansi/ansi-z535-4-2023-product-safety-sign-or-label/
- The negative side: Mayer's coherence principle and the seductive-details result (decorative pictures reduce transfer, median d = 0.97 across Mayer's programme) — Learning Design Wiki synthesis of Mayer 2008 and meta-analyses (reference). https://wiki.learningdesignalliance.org/principles/coherence/ ; split-attention and redundancy effects — Kalyuga, Chandler & Sweller, *Applied Cognitive Psychology* 13, 1999 (peer-reviewed). https://tecfa.unige.ch/tecfa/teaching/staf15/ref/kalyuga.pdf
- Density interaction, heuristic form only: a slide past roughly 75 words is a document, at roughly 50 a teleprompter — Duarte, *slide:ology*, via Children's Safety Network (reference). https://www.childrenssafetynetwork.org/sites/default/files/Strat_WebinarCSN.pdf ; assertion–evidence budgets reading at no more than 20 words per minute on visual slides — Alley (primary, above).

**Grade:** transferable. The mapping's individual rows are each matched to a source; the standardized-symbol clause is a derivation from standards that regulate the signs themselves, graded conditional on the deck displaying such symbols at all. The abstract-concept row is graded honest-absence in the sources (no framework maps concepts to visuals) and is stated as a default, not a finding.

**Price.** Complexity: the largest amendment in this register — one new section with a threshold test, a two-part mapping, and a symbol rule that carves an exception into the existing icon and palette rules. Without it: exhibit choice is taste; the two concrete failure modes are decorative imagery that measurably hurts learning (coherence evidence) and restyled safety symbols that misstate a coded severity — the second is a correctness defect, not an aesthetic one. The density-interaction clause is deliberately qualitative: no source states a word-budget conversion for adding a graphic, and inventing one would be a false-precision defect (see residual).

### Item 9 — Should the skill state a deck length? (owner-added question)

**Disposition: AMEND — state length as a derived formula per profile, range-checked, never as a universal cap and never as a bare count.** The options priced: universal cap (rejected, falsified), range per profile (rejected as the primary form — a range without a driver invites picking the middle), formula (adopted), deliberately unstated (rejected — the skill already budgets minutes per slide, so length is implicitly stated today; leaving it unstated leaves the budget rule unenforceable).

**Recommended rule form.**
- *Live decks:* the slide budget is derived, not chosen — slot minutes divided by the profile rate (standard profile 1.5 to 2 minutes per slide; teaching and dense delivery 2 to 3; fast academic formats 1). The budget is a planning bound checked at the planning stage; item 6's overload rule governs any excess.
- *Catalogue and mandated decks:* length is derived from content — mandated topics times defensible splits, plus frame slides — and then checked against the live budget above. Excess is resolved by item 6 (depth demotion, then series-splitting), never by dropping a topic and never by silently overrunning.
- *Read-ahead decks:* length is sized by reading time, not presentation minutes — a pre-read for a meeting is readable in about 10 minutes, a sent pre-read in about 20, reference decks may run longer, and past roughly 50 pages, or past roughly 250 words per page, the artifact should be a document, not a deck.
- No number in this rule is a target. A deck shorter than its budget is not padded to reach it.

**Evidence.**
- A universal cap is falsified by the only measured dataset: DocSend's 2019 comparison found successful decks *longer* (20 pages vs 17 for failed), its 2023 pre-seed report found successful decks *shorter* (16 vs 19) — the sign of the length–success relationship reverses across samples (aggregators compiling DocSend primary releases). https://waveup.com/blog/pitch-deck-statistics/ ; the 2015 DocSend / HBS study itself measured a mean of roughly 19.2 pages viewed for 3 minutes 44 seconds and advised 20 or fewer (primary, platform data). https://s3.amazonaws.com/thinkific/file_uploads/151108/attachments/d23/9f0/9cf/DocSend_Fundraising_Research.pdf
- The famous cap is a rule of thumb, not data: 10 slides, 20 minutes, 30-point font, justified by "ten concepts" a person can comprehend — Kawasaki, *The 10/20/30 Rule of PowerPoint*, 2005 (expert commentary). https://guykawasaki.com/the_102030_rule/ — and Sequoia's own primary guide lists ten sections and states **no slide count at all** (primary). https://sequoiacap.com/article/writing-a-business-plan
- The leading craft authorities refuse a count: Duarte reports her old 1-slide-per-2-minutes rule of thumb and her own 180 slides in 40 minutes in the same breath, concluding "there is no right way" (expert commentary). https://www.bizplan.com/library/expert-advice/creative-and-comfortable-presentations ; Reynolds: the audience "should have no idea how many slides you have" (expert commentary). https://guykawasaki.com/ten-questions-w/
- Where a format does fix length, it fixes it as a formula or a time cap, not a slide cap: PechaKucha is exactly 20 slides times 20 seconds (primary). https://www.pechakucha.com/about ; TED caps minutes only — 18 maximum, 3 to 9 ideal for a focused idea — and prescribes no slide count (primary). https://www.ted.com/tedx/before-you-apply/tedx-rules
- Training rates, stated as general rules in published material, spread by slide weight: 45 to 60 seconds per slide (Columbia / ONC Health IT curriculum, reference) http://learnhit.com/content/inst/onc/comp/20/unit/5/lecture/a/transcript.pdf versus 1 slide per 2 to 3 minutes of allotted training time (SHRM, 2009, reference). https://www.slideshare.net/slideshow/tanddunit5finalppt/257813536 — the spread reconciles under slide weight (light visual slides versus teaching slides), which is why the formula keys the rate to the profile instead of naming one constant.
- Academic guidance converges on 1 slide per minute as an explicitly labelled rule of thumb — Brandeis, Southern Mississippi, Northern Illinois teaching centres (primary, university guidance); peer-reviewed form in Li, *IEEE Transactions on Education* 42(2), 1999, with the caveat that it depends on speaker and content (peer-reviewed). https://ece.uwaterloo.ca/~snaik/750/VOKLIMay99.pdf
- Catalogue length follows objective count, and excess becomes a series rather than a longer deck: "dividing your training into digestible bites might mean creating a series of shorter trainings" — PCAR Technical Assistance Bulletin, citing Atkinson & Mayer (expert commentary grounded in peer-reviewed literature). https://pcar.org/sites/default/files/resource-txts/designing_effective_slides_for_online_learning.txt
- Read-ahead sizing by use case and reading time: 5 pages for an executive ask, 10 or fewer to read at a meeting, a pre-read readable in 20 minutes, reference up to 50 pages, and past roughly 250 words per page "stop making slides and write a document" — Duarte, *Slidedocs*, as tabulated in a secondary synthesis (aggregator; numbers Duarte-attributed, not independently verified against the book in this pass). https://github.com/dreambaseai/skills/blob/HEAD/skills/dreambase-data-presentation/references/deck-genres.md
- Consulting decks: no primary McKinsey, BCG, or Bain source stating a length was found; secondary practice writing gives 15 to 30 slides for a strategy engagement structured as summary, body, appendix — length following the number of claims to be proved (aggregator / expert commentary). https://a1slides.com/mckinsey-presentation-framework/

**Grade:** the formula *form* is transferable — every attested fixed form in the field is a formula, a time cap, or a derivation from topics, and the cap form is contradicted by measurement. The rate constants inside the formula are graded expert-commentary / rule-of-thumb tier: no measured dataset stands behind any minutes-per-slide rate, and the register does not present them as researched defaults.

**Price.** Complexity: one budget derivation stated per profile, reusing the skill's existing minutes-per-slide budget rather than adding a parallel system. Without it: the existing budget rule (1.5 to 2 minutes per slide against a slot) implies a length the skill never states, so builders either treat length as free — and overrun slots — or import a folk cap like 10/20/30 that the measured evidence contradicts.


## Anti-patterns (named by the evidence)

- **"(continued)" titles and repeated topic-label titles on split pairs** — fail the craft rule (no own point) and, unmarked, the accessibility uniqueness rule. Item 2.
- **Notes as a pasted manuscript** — every notes source convicts it; notes are cues plus exact material. Item 1.
- **A front-of-deck glossary** — plain-language guidance puts definition sections at the end when they are unavoidable at all; the front position is tradition, not evidence. Item 7.
- **Expanding every acronym on every slide** — no source prescribes it; it pays the density cost on every slide for a benefit the per-section scope already buys in read-ahead decks. Item 7.
- **Restyling a standardized symbol to match the deck** — changes coded meaning (ANSI severity colours, HazCom pictogram form), not styling. Item 8.
- **A universal slide-count cap** — contradicted by the only measured data in the register, which reverses its own sign across samples. Item 9.
- **Coverage mapping imposed on decks with no mandate** — dead weight; the gate is keyed to a mandated list existing. Item 3.
- **Demoting a mandated topic to fit the slot** — no compliance source permits it; depth demotes, coverage does not. Item 6.

## Novelty-gate records (anti-relabel check, Pole I form)

Each recommended rule was checked against the skill's existing text (the incumbent set): does it re-sort the incumbent approaches, and does replacing its new terms with the old terms break its statement?

- **Item 1 (minimal-notes mode):** the incumbent routing is binary (full notes or appendix, never split). A third mode with an allowed-contents list re-sorts decks the binary cannot route (live-presented reference decks move from "no lawful route" to minimal mode). Synonym swap breaks: "minimal notes" cannot be restated as "speaker notes" without losing the contents ban. **Passes.**
- **Item 2 (continuation convention):** the incumbent says only "split any slide that is doing two jobs." The convention adds titling, shared-form, and QA mechanisms that did not exist in any form. **Passes.**
- **Item 3 (coverage gate):** the incumbent content gate checks extracted text for "missing content" generically; no mapping artifact or bidirectional check exists. The gate moves mandated decks from unmeasured to measured on completeness. **Passes.**
- **Item 4 (catalogue spine):** the incumbent offers two spines, both argument shapes. A third spine with an ordering precedence re-partitions deck types (catalogues leave the pyramid/SCR cells entirely). **Passes.**
- **Item 5 (citation duty in both profiles):** the incumbent requirement exists but is fenced inside the dense profile; moving it changes which decks are measured. A scope move, not a relabel — the fence, not the words, was the rule. **Passes.**
- **Item 6 (overload rule):** the incumbent budget rule has no prioritisation at all; the depth-not-coverage boundary is a new distinction with a falsifier (a build that drops a mandated topic to fit the slot violates it observably). **Passes.**
- **Item 7 (acronym placement):** the incumbent skill is silent on acronyms except inside dense-profile citations. The rule is new material, and its two amendments to the tested provisional rule (section scope, single-use ban) each change outcomes on real decks. **Passes.**
- **Item 8 (exhibit selection):** the incumbent states one-exhibit and anti-icon-grid rules but no earning test and no mapping. The threshold test plus mapping plus symbol clause add all three. **Passes.**
- **Item 9 (length as formula):** the incumbent implies length through a minutes-per-slide budget but states none. The disposition names the form (derived budget), rejects the cap form on measured evidence, and keys rates to profiles. **Passes.**

No item in this register restates an existing skill rule. The pass does not fail its own criterion.

## Grades (summary)

- Transferable: items 1, 2 (part-marker clause conditional), 3 (for mandated decks), 5, 6, 8, and the form of 9.
- Transferable with named synthetic elements: item 4 (precedence order is synthesis over attested levels), item 7 (section-scope and exhibit-definition clauses are inference from document and web standards, not slide-specific sources).
- Owner-determination territory: none of the nine required it — every item found at least reference-tier external evidence. The rate constants inside item 9's formula are the closest approach: graded rule-of-thumb, explicitly not researched defaults.
- Concentration warning: the training-deck evidence leans on instructional-design sources (ATD, university centres, open textbooks) — several firms, one discipline. The acronym evidence is the most independent (federal, DoD, two publisher style guides, a W3C standard, converging).

## Shortlist (ranked by what breaks without the amendment)

Ranking basis: severity of the failure the amendment prevents, then price ascending.

1. **Item 3 — coverage gate (keyed).** The only gap where a deck can be *wrong* (a mandated topic absent) while every existing gate passes.
2. **Item 6 — overload rule.** Prevents the silent-drop failure item 3 detects; the pair interlock.
3. **Item 8 — exhibit selection.** Contains the register's only correctness-beyond-the-deck clause (standardized symbols) plus the coherence-evidenced decoration ban.
4. **Item 1 — minimal-notes mode.** Unblocks a whole deck class (live plus reference) at the lowest price in the register.
5. **Item 7 — acronym placement.** Medium price; acronym-dense decks are common across enterprise, technical, and regulatory use.
6. **Item 5 — citation duty.** Near-zero price; prevents unattributed circulation.
7. **Item 2 — continuation convention.** Small price; failure mode is quality, not correctness.
8. **Item 4 — catalogue spine.** Small price; failure mode is distorted structure, visible and correctable at planning.
9. **Item 9 — length formula.** Formalises a budget the skill already implies; the harm without it is folk caps imported from outside.

The pick is the owner's; this register locks nothing.

## Residual (what this pass could not settle)

- **Per-slide acronym re-expansion** has no direct evidence anywhere. The section-scope rule for read-ahead decks is inference from per-page (Microsoft, WCAG) and per-chapter (Military OneSource) standards. Whether a slide is the right unit — versus the section chosen here — is untested by any source found.
- **Glossary placement for decks specifically** rests entirely on document and web guidance transferred to slides. No presentation-specific source prescribes appendix versus front versus distributed for decks.
- **The definitions-as-content line** (item 7) rests on the plain-language bar on substantive material in definitions. No training-specific source states where a taught regulatory definition lives; the line is drawn by inference.
- **Continuation titles remain a genuinely split field.** The reconciliation in item 2 (own sentence title, part marker where accessibility binds) is this pass's synthesis, not a found rule; a future accessibility standard for decks could displace it.
- **No minutes-per-slide rate anywhere carries measured data.** Every rate in item 9 is a rule of thumb by its own source's framing. DocSend, the only measured dataset, measures investor *viewing* of read-ahead decks, not presenting, and reverses its length–success sign between its 2019 and 2023 samples.
- **Consulting deck length has no primary source.** All counts are secondary practice writing; the MBB firms publish structure, not length.
- **Personal decks are nearly unresearched territory in the sources found.** Wedding, community, and hobby decks appear in none of the lanes' prescriptive sources; dispositions touching them generalise from professional contexts and are the register's thinnest ice.
- **The graphic–text budget interaction has no quantitative form.** No source converts "a graphic is present" into a word-budget adjustment; item 8's clause is qualitative by necessity, and a numeric version would be invented precision.
- **Abstract concepts have no exhibit framework.** Every mapping source decides by relationship, purpose, or assertion; concept-to-visual choice remains judgement, and item 8's typographic default is a default, not a finding.

## Next-depth statement

A depth-2 pass would: (a) test item 9's rate constants against a measured corpus — recorded talks with known slide counts and durations, across at least the talk and training types — converting the formula's constants from rule-of-thumb to measured ranges or refuting them; (b) hunt the personal-deck field where it actually lives (Toastmasters and PechaKucha community guidance, wedding and community speech guides) to thicken the register's thinnest section; (c) look for deck-specific accessibility rulemaking in progress (WCAG adaptations for presentations, government deck templates) that could settle item 2 outright. Estimated cost: two to three further lanes of the same size as this pass's; the corpus work in (a) is the long pole and needs a defined talk corpus before it starts.
