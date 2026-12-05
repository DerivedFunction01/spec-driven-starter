# Styles — the style axis

A **style** is a dial, not a second skill. It touches **only** the style-parameterised rules — line economy, shading model, palette behaviour, projection, construction grammar — and it **never** touches the invariant machinery: the pipeline (reference → analysis → build over the reference), decomposition (Step 4; `references/decomposition.md`), the repetition law (`references/decomposition.md`), prominence (Step 4; `references/prominence.md`), the People Gate and Pair Gate (people.md §§7–8), and Port fidelity. A style parameter that would relax an invariant is not a parameter — it is a defect wearing a card.

A deck adopts **exactly one card** from this file (default: Editorial Lineless), recorded in the delivery record. The card's parameters fill Step 4's existing grammar slots (stroke rule, corner rule, shadow rule); its `refuses:` list binds the deck. **Styles are stated as contracts:** a style that cannot state its parameters in the set below is a *reference*, not a card — the build proceeds under the house card until the card exists. Screenshots of a look are references; numbers and named rules are cards.

## The parameter set (every card declares all of it)

- **outline** — `none` | `sharpie-uniform` | `self-colour` | `ink-weight` | `heavy`. The deck's one stroke rule comes from here.
- **corner rule** — how corners are treated (radius, snap, sharp), stated as a rule, not an example.
- **shade_steps** — number of shade steps per surface (0, 1, or 2-for-hero), and the **shade boundary habit**: the boundary is **authored, form-following** (wrap / notch / step per domain) — never a clipped diagonal polygon through the subject, which reads as a lighting effect, not as the subject's form.
- **light_model** — `none` | `contact-only` | `cast-shapes`; when `cast-shapes`, one light direction, **deck-fixed**, and shadow masses are authored shapes in the `shade` role, never opacity overlays. **glow** — `none` | `stepped-shapes` (2–3 concentric flat shapes, value staircase in geometry; Heroes only — each glow costs shapes for zero subject content, so it is capped).
- **planes** — the depth-plane count range the card composes in, and its **convergence behaviour**: planes step monotonically (value range and saturation ceiling per plane) toward the card's convergence role; adjacent planes never share a value step.
- **value_key default** — `dark` | `mid` | `bright`: the scene's dominant mass value, declared in advance per scene type, not discovered per subject.
- **separation_channel default** — the channel the card spends first for Lead separation (`references/prominence.md` still requires the three-channel stack; the card names the primary).
- **chord_mode** — `fixed` (one chord per deck) | `per-area` (each scene/section owns a dominant + support + accent chord at roughly **60/30/10**, declared in the delivery record; **environment and structure roles only — stable identity roles never re-chord**).
- **detail_gradient** — focal regions: **1**. Richness is rationed by distance from the focal point (radial and planar falloff, realised as the cascades of `references/prominence.md` rule 7); uniform richness is the uniform-detail defect with production values.
- **saturation_channel** — `reserved-to-lead` | `free`: whether saturation itself is the reserved channel (the Lead owns the scene's saturation maximum — `references/prominence.md` rule 4(c), promoted to a style law).
- **construction_grammar** — `none` | `paper` | `impossible-geometry` (see the complex-world contracts for the paper marks and the junction cap).
- **refuses:** — what the style will not do. A refusal is card content, not an omission: it is what keeps the deck coherent when a builder improvises, and each refusal names where the freed budget is re-spent.
- **Per-tier notes** — what the card does at Mark / Spot / Scene / Complex where it differs from the tier defaults.

---

## Card 1 — Editorial Lineless (the house default)

The current house style, named and written down so it can be chosen — and departed from — deliberately.

- **outline:** `none`. Separation is carried by value contrast between adjacent fills; there is no line to hide behind.
- **corner rule:** natural corners as drawn; no global radius, no snap.
- **shade_steps:** 1. **Shade boundary:** form-following.
- **light_model:** `contact-only` (ground/contact shadows, Step 3 build order). **glow:** `none`.
- **planes:** 2–4 for Scene, up to 5 for Complex; convergence toward the scene's field role via depth-variant stable roles (`references/decomposition.md`, depth tint).
- **value_key default:** `mid`. **separation_channel default:** value.
- **chord_mode:** `fixed`. **detail_gradient:** focal regions 1. **saturation_channel:** `reserved-to-lead`.
- **construction_grammar:** `none`.
- **refuses:** outlines, gradients as decoration, texture marks as shading, cast shadow shapes. The savings are re-spent on silhouette quality and value steps.
- **Per-tier notes:** none — this card *is* the tier defaults of Step 4.

## Card 2 — Ligne Claire

- **outline:** `ink-weight` — a uniform ink outline (`line` role) at one declared weight on **every** contour. The line's uniformity is the unification mechanism: wildly heterogeneous subjects read as one cast because the line treats them identically.
- **Obligation:** interior line detail is forbidden beyond the line itself — the line is the most detailed thing nowhere. A card-2 figure with hatched interiors or fine interior linework has broken the grammar, not enriched it.
- **corner rule:** as drawn; joins round.
- **shade_steps:** 0–1. Where a shade step exists it is flat colour inside the line; the line, not the shading, carries form.
- **light_model:** `contact-only`. **glow:** `none`.
- **planes:** 2–4; convergence by value step per plane, the line constant across planes.
- **value_key default:** `mid`–`bright`. **separation_channel default:** value (the line is spent on every subject equally and separates none of them preferentially).
- **chord_mode:** `fixed`. **detail_gradient:** focal regions 1. **saturation_channel:** `free` within the flat colour discipline.
- **construction_grammar:** `none`.
- **refuses:** lineless masses, variable stroke weights "for emphasis" (varied weights destroy the unification and read as inconsistent inking), texture, gradients.
- **Per-tier notes:** at Mark the outline weight does not scale down with the file — a Mark under this card is drawn at its own weight so the contour survives 48 px.

## Card 3 — Cel-Shaded

- **outline:** `none` or `self-colour` per deck election (recorded; one per deck).
- **shade_steps:** **1** (2 for hero close-ups only). **Shade boundary:** **form-following, authored** — the boundary follows the surface's anatomy (a sleeve's shadow wraps the arm; a hillside's follows the ridge), with per-domain habits stated in the build record: **wrap** (limbs, rounded masses), **notch** (graphic, deliberate boundary notches on designed forms), **step** (architecture, terrain). A straight diagonal cut across a subject is the cookie-cutter shadow — a defect.
- **Shade colour behaviour:** colour-step only — the `shade` role is a desaturated step of the subject's own colour family, **never a grey overlay, never opacity**.
- **light_model:** `contact-only` by default; `cast-shapes` licensed with the deck-fixed direction. **glow:** `stepped-shapes` licensed, Heroes only.
- **planes:** 3–5; plane value steps carry the depth the soft ambient systems of the source games carried — haze and ambient occlusion do **not** transfer (they are gradient/post-process work); the bright, airy value key is kept and the haze is dropped.
- **value_key default:** `bright`. **separation_channel default:** value.
- **chord_mode:** `fixed` | `per-area`. **detail_gradient:** focal regions 1. **saturation_channel:** `reserved-to-lead`.
- **construction_grammar:** `none`.
- **refuses:** three-step shading, opacity-blended shading (triples the shading shapes and reads as mud at 96 px, where one clean step reads perfectly), soft/gradient shadow edges.
- **Per-tier notes:** the ladder is this card's home turf — the source register is designed to read at small, fast glances, exactly the slide condition.

## Card 4 — Risograph

- **outline:** `none` (ink masses print as shapes) or `self-colour` in one of the inks.
- **Ink set:** **2–3 inks**, mapped onto roles and declared in the deck record (which roles each ink serves). The palette *is* the ink set; a fourth colour is a fourth ink and is not available.
- **Overprint, flat construction only:** where two inks overlap in real riso printing, a darker mixed tone appears. Here that tone is a **declared darker overlap role** — an authored shape in a role whose hex is the overprint result, drawn exactly where the overlap is. **No opacity, no multiply, no blend modes** — the overlap shape is geometry in a role, compiled like everything else.
- **Misregistration — the one ruled exception to registration discipline:** one layer may sit offset from its true position by a **declared, bounded offset (≤ 2 units on the Spot canvas)**, recorded in the delivery record as a style parameter of this card. The offset is uniform for the layer and identical in intent across the deck; an undeclared or per-graphic-varying offset is a registration *error*, not the style. No other card licenses an offset, and this licence does not extend to subject geometry against the reference in Port mode (Port fidelity is invariant machinery).
- **shade_steps:** shading is done by ink choice and overlap roles, not by a shade ladder; `shade_steps` 0–1 via the second ink.
- **light_model:** `none` | `contact-only` (contact shadow in an ink or its overlap role). **glow:** `none`.
- **planes:** 2–3; convergence toward paper — back planes drop an ink before they drop detail.
- **value_key default:** `mid`. **separation_channel default:** colour (ink contrast is the card's loud channel).
- **chord_mode:** `fixed` (the ink set is the chord). **detail_gradient:** focal regions 1. **saturation_channel:** `free` (bounded by the ink set).
- **construction_grammar:** `none`.
- **refuses:** colours outside the ink set, blend-mode overprint, gradients, per-graphic misregistration improvisation.
- **Per-tier notes:** at Mark, one ink plus paper is the norm; the overlap role is spent only if the mark's second mass earns it.

## Card 5 — Isometric

- **Projection lock:** **2:1 dimetric at 26.565°** — tiles exactly **2× as wide as tall**. One locked projection per scene; **never mixed with 30° true isometric** in the same scene or deck section. Every Structure and subject in the scene obeys the lock; a subject drawn off-projection is a defect of the same order as a broken ground line.
- **outline:** `none` | `self-colour` | `ink-weight`, one per deck.
- **shade_steps:** 1, spent by face orientation: the three visible face families (top / left / right) take three declared value steps of the subject's role family — the projection supplies the shading model, so the shade boundary is the geometry's edges, authored by construction.
- **light_model:** `none` beyond the face steps (the face steps *are* the light model). **glow:** `none`.
- **planes:** depth is by grid position, not atmosphere; convergence behaviour is scale-true (no atmospheric compression — distant tiles are the same size, higher on the canvas).
- **value_key default:** `mid`. **separation_channel default:** value (face steps).
- **chord_mode:** `fixed` | `per-area` (areas are grid districts). **detail_gradient:** focal regions 1. **saturation_channel:** `reserved-to-lead`.
- **construction_grammar:** `none` (the projection is the grammar).
- **Repetition under this card is MORE lawful:** grid subjects (tiles, blocks, units, building modules) may repeat on the **geometry axis** — identity is the projection's honesty, the manufactured-precision licence (`references/decomposition.md`) at full strength. **The pose/variation law still binds organic subjects in full:** people, animals, and trees on the grid vary exactly as the repetition law requires; the grid licenses the tiles, never the figures on them.
- **refuses:** mixed projections, perspective vanishing points, atmospheric fade, off-grid placement of grid subjects.
- **Per-tier notes:** Spot subjects are drawn as single objects on the locked projection (a building, a machine), not as scenes; people in isometric scenes are built under people.md in full — the projection governs their ground plane and occlusion, never their anatomy.

## Card 6 — Woodcut / Linocut

- **outline:** `heavy` where contour exists — but the card's masses are primarily **ink shapes on paper**, contour carried by the mass edge itself.
- **Palette collapse:** stable roles **collapse toward `line` / `paper`** with **one ink colour** carrying the scene (the ink is a declared role per deck; a second ink is a declared exception, recorded, and rare). Subject identity colours from the stable table are spent only where identity would otherwise be lost, and each spend is recorded — the collapse is the style, and quiet exceptions dissolve it.
- **shade_steps:** shading **is hatching** — this card carries the **hatch-as-shade election intrinsically**: parallel cut marks (in the ink role, on the mass, or paper-coloured cuts into an ink mass) replace the `shade` layer as the card's one shading system. Hatch direction and spacing are declared per deck; spacing obeys the ladder (coarse — hatch that merges to a grey mass at 96 px is a wrong fill value, not texture).
- **Texture fields are native** under this card (grouped-path fields per Step 4's grouped construction) — the one card where texture is the shading system rather than a HIGH-granularity extra.
- **light_model:** `none` | `contact-only` (contact shadow as a solid ink mass). **glow:** `none` — light is paper showing through, never an added shape.
- **planes:** 2–3; convergence toward paper (back planes are sparser cuts, then open paper).
- **value_key default:** declared per scene (`dark` ink-field scenes and `bright` paper-field scenes are both native). **separation_channel default:** value.
- **chord_mode:** `fixed`. **detail_gradient:** focal regions 1. **saturation_channel:** `free` (the ink set is too small to reserve).
- **construction_grammar:** `none`.
- **refuses:** colour realism, grey shading, smooth gradient tone, fine hatch spacing that will not survive the ladder.
- **Per-tier notes:** Mark is this card's strongest tier (one ink mass + paper cuts); at Scene/Complex the subpath budget is the binding constraint — price hatch fields in the build record.

## Card 7 — Technical Blueprint

- **Register:** diagram, not depiction. Monochrome **line work on a declared ground role** (the ground is a role in the theme table, compiled like everything else — a blueprint graphic ships transparent only where the deck's surface system provides the ground; where it does not, the ground is a recorded plate decision under Step 4).
- **outline:** `ink-weight` — line is the entire medium; fills are absent or are flat ground/wash roles only.
- **Palette:** the stable **`diagram-1…5`** roles are primary (the measured/categorical series); theme roles serve structure only. Colour beyond the diagram series is a defect of register.
- **shade_steps:** 0. Shading is hatch/cross-hatch in line, or absent. **light_model:** `none`. **glow:** `none`.
- **planes:** by line weight and diagram role, not by value masses.
- **value_key default:** n/a (line register); **separation_channel default:** line weight + diagram role.
- **chord_mode:** `fixed`. **detail_gradient:** focal regions 1 — detail is measurement density, spent at the diagram's claim. **saturation_channel:** `free` within the diagram series.
- **construction_grammar:** `none`.
- **People under this card exist at diagram granularity only** — schematic figures (the ergonomics-manikin register: proportioned silhouettes and joint marks for scale, reach, and clearance claims). people.md's frame and proportion law still binds the schematic (a wrong-proportioned manikin is a wrong measurement); faces, identity vectors, and crowd composition do not apply, and a scene needing real people is not a blueprint scene.
- **refuses:** pictorial shading, photographic subjects, decorative colour, faces.
- **Per-tier notes:** Mark = a schematic glyph of the assembly; Spot/Scene = the assembly or system itself. This card does not relax Port fidelity — a blueprint of an existing artefact is still measured from it.

## Card 8 — Casual Game Flat

Distilled from the simple/mobile game register (Duolingo's shape-language system, Nintendo's Mii and accessible house styles, hyper-casual art direction). These styles were designed under hard external budgets — a 48 dp slot, a 3-second glance, a character that must re-skin by swapping parts — and the card carries the **budgets**, not just the look: copying the roundness without the counts is the naive failure this card exists to prevent.

- **Primitive vocabulary:** masses are built from **rounded rectangle / circle / rounded triangle** only. **Corner rule: all corners rounded**, at a radius declared in the deck record. (Domain limit: the vocabulary and the shape band govern *characters and simple props*; anatomy-card subjects — vehicles, instruments — keep their count rules and are not starved to fit the band.)
- **Shape band:** **10–20 shapes per Spot character**; **LOW subjects 4–8**. (The source band: ~6 too abstract, ~15 target, ~30 too many.)
- **Colour spend:** **≤ 4 fills + line per character at MEDIUM**.
- **outline:** `none` | `sharpie-uniform`, one per deck. Under `none`, the card **obligates the adjacency value-step audit on ALL touching fills** — every pair of adjacent fills must clear the camouflage floor (**palette distance ≥ 0.05**, the camouflage floor of `references/prominence.md` rule 7, generalised from Lead-vs-ground to all adjacencies), because there is no line to hide behind and the source palettes are *built* with value-separated adjacencies. Under `sharpie-uniform`: stroke = `line` role at one declared weight, round joins, interior line detail forbidden (the unification obligation of Card 2 in cruder dress).
- **shade_steps:** 0–1 (a darker step of the shape's own role family). **light_model:** ground treatment below replaces scene lighting. **glow:** `none`.
- **Ground:** **pill shadow for Spot** — one pill (never an ellipse: an ellipse reads as a hole or a puddle at small size; the pill's flat sides read as a cast shadow) in the `shade` role, **width tied to the figure's support span** (people.md's support polygon gives the number), feet touching the pill's top contact band — a figure floating over its own pill, or a stride landing outside it, is a defect. **Banned at Scene** (scenes need real ground geometry and layer ground lines; a pill per subject in a scene is unrelated shadows in one space).
- **Face regime — shifted down, and closed:** dot/line features are licensed at **smaller rendered head heights than the house card** (people.md §6's regimes are read through this card: the style's face *is* two dots and a curve, so the minimal set arrives earlier) — **with two binding rules.** (a) **Pupil-offset:** pupils are **never centred**; the offset fraction is declared in the deck record and checked by the People Gate's face audit (centred pupils read dead — this is a written rule of the source system, not a taste). (b) **Catalogue closure:** face features are drawn **only from the card's declared feature set** (N eye forms, N mouth forms, enumerated in the deck record), each part used **within its declared transform limits** (scale/rotation ranges per part). The catalogue and its limits are **one mechanism**: parts at arbitrary transforms produce exactly the broken combinations the source system (the Mii catalogue: bounded part sets, every combination pre-approved) exists to prevent.
- **Part separation:** posed figures under this card are **joint-complete** — parts separated at anatomical joints with socket overlap (people.md §§1–2 slot contract), so a figure passes the **reskin test**: its parts can be recoloured to a second colourway with **zero geometry edits**. Joint-completeness is demanded of figures in pose families, not of one-off seated figures.
- **Phase-extremity for movers:** moving figures are drawn at **cycle extremes** (full stride split, full squash, full stretch); the **neutral phase is banned** for moving subjects. Squash/stretch *proportions* on a figure not mid-motion are a proportion error against the canon dial, not liveliness — the deformation vocabulary only reads when the pose declares the instant that justifies it.
- **planes:** 1–2 (the register refuses scenery behind UI-adjacent subjects). **value_key default:** `bright`. **separation_channel default:** value + saturation split (grounds take muted/pastel steps only; the saturation maximum is reserved to the subject layer — `references/prominence.md` rule 4(c), generalised from the Lead to all subjects).
- **chord_mode:** `fixed`. **detail_gradient:** focal regions 1. **saturation_channel:** `reserved-to-lead` (and see the subject-layer split above).
- **construction_grammar:** `none`.
- **refuses:** gradients (on subjects — and for this skill's export medium, outright), texture, interior line below the feature floor, scenery behind UI-adjacent subjects, realistic proportion. The savings are re-spent on silhouette quality and value structure — refusal without re-spend is flat-and-empty, not flat-and-clear.
- **Mark derivative under this card** — the strictest in the skill: **one form** (optionally one accent shape, nothing else — a derivative that keeps the Spot composition of subject + prop + shadow is a collage, the named icon failure), the defining mass inside the **central ~66%** of the canvas, **2–3 colours**, and the **monochrome-survival check** at the 48 px rung (the 48 px render in one ink must still identify the subject).

---

## Complex-world contracts — what any Scene/Complex card must declare

The cards above state these for themselves; any *new* card proposed for Scene/Complex work must state them too, or it is a reference, not a card. (Games spend motion, time, and post-processing to buy readability; a static slide graphic re-buys the same readability with value, plane separation, and shape alone. What transfers is never the effect — it is the budget discipline that produced it.)

1. **Planes + convergence role.** Plane count range, the per-plane value/saturation locks (monotone steps), and the **convergence role** planes step toward (a stable field role — `deep-field`, `water-deep` — or a declared scene-local tint role). Foreground occluder planes, where the card uses them, are darker than anything behind them and carry **no interior detail** — an occluder with detail is a subject at the frame edge and manufactures an accidental Lead.
2. **value_key + ground zoning.** `value_key: dark | mid | bright` declared per scene type in advance. Optional **ground zoning**: the ground itself carries 2–3 value regions, including a **lit focal pool** under the Lead where the card declares one — the ground stages where the eye lands; it is not one flat role by default in a complex-world card.
3. **separation_channel — one channel the world is forbidden to spend.** The card legislates **one** primary separation channel (reserved hue | value extremes | rim-shape | white outline) and the world palette is designed *around* the Lead's claim, pre-emptively and system-wide — not negotiated scene by scene. (Rim-shape is realised as the contour-echo construction of touch.md spent as a separation channel, in a declared `rim_role` from a deck-fixed light side.) A separation system copied as *colours* instead of as a forbidden-channel law fails on the second graphic, not the first: the first background subject that needs the reserved fill spends it.
4. **Light direction.** When `light_model: cast-shapes`, the direction is **deck-fixed** and shadow masses agree with it across the whole scene — even where the lit geometry is stylised or impossible; the shadows are what sell the construction as architecture. The seed governs layout, never light: two subjects whose seeds disagreed on light direction are re-lit to the card's direction.
5. **Motif scope and variation axes.** Every motif family declares its **scope: scene | section | deck**. Area-locking is the default below deck scope: a section's repeat families do not leak into other sections (the parts-level form of per-area colour scripting — it is what makes a long deck's sections feel like places). Sets > 4 declare **≥ 2 named variation axes** from **state** (intact / cracked / overgrown), **lit** (lit / unlit), **scale-jump** (the same motif at gate / window / carving scales) — "vary something" is not an axis. **A deck-scope motif is a touch-layer claim:** a motif recurring across the whole deck has stopped being scene content and become a signature; if it is not the adopted Touch Card (Step 6, touch.md), it is an *accidental* one, and the deck record must say which it is.
6. **Per-area shape scripting (optional).** A card may declare that areas differ in **shape language** (angular vs round vs spiky) as well as chord — sections of a deck can then differ in silhouette before colour is read. Declared per section in the deck record, like the chord.
7. **Cast coding for recurring casts.** A deck with a recurring cast (mascots, personas, a team drawn repeatedly) carries **cast coding** in the deck record: per recurring character, a **signature stable role + a silhouette family + a motif**. The code is spent consistently across every appearance, so the audience learns it once. Coding by colour alone is a defect (two cast members in adjacent hues with similar silhouettes collapse into one character at ladder sizes — the games' triple code exists because any single channel fails somewhere). Cast coding identifies the *characters*; the touch layer identifies the *author*; a character's motif quietly becoming the deck's signature is the touch layer's content-smuggling failure (touch.md §7) in cast form.
8. **Paper and impossible-geometry marks** (where `construction_grammar` is declared). *Paper:* the card enumerates its construction marks — **curl** (a small triangular shade shape at a corner), **fold line** (a `line`-role crease), **edge strip** (a `white-fixed` thickness strip) — and the marks are **mandatory on every subject**: a paper world where only the hero is paper is a collage accident. Paper *texture* (grain, drop shadows over ordinary shapes) instead of paper *construction* is the named naive failure. *Impossible geometry:* **≤ 1 impossible junction per graphic**, staged at the focal subject and instantly legible as intentional; the source medium's pleasure is rotation revealing the impossibility, which a static slide does not have — a second junction, or an unstaged one, reads as a drawing error. Occlusion and shadow consistency are what license either grammar.
9. **Staging (optional).** A card may require framing devices for Scene/Complex — converging structure lines, an arch/gate shape around the Lead's zone, a light shaft as a shape (per the light model) — so prominence is a property of the environment's composition, not only of the Lead's channels. Framing copied as decoration (an arch around nothing, vignette corners on a scene whose Lead sits at the edge) argues with the subject, and the eye believes the frame.
