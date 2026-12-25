# Anatomy and proportion cards

Ratios are construction guides for the stylized Spot/Scene tiers, measured in units of the subject's own bounding box unless stated. They exist because models judge rendered pixels far better than they predict geometry: draw to the card, then let the render critique check the card was followed.

## Person — summary (governing reference: `references/people.md`)

Any figure beyond a LOW crowd silhouette is built under **people.md**, which governs: the canon dial, construction, views, pose families, crowd composition, identity, and the People Gate (run first in Step 7). Figures in relation are governed by people.md §8, with the Pair Gate (§8.3) run after the People Gate. This card is the compact summary only.

- **Canon is a dial:** height = N head-lengths, declared per deck — default **N = 6** editorial adult; 6.5–7 elegant; 5 compact/older child; 4–4.5 child (a distinct parameter set, never a scaled adult).
- **Landmarks (fractions of H; invariants at every N: crotch 0.50 H, knee 0.72–0.75 H).** At N = 6, units below the crown: chin 1.0, chest 1.5, navel 2.25, crotch 3.0, knee 4.5, floor 6.0.
- **Widths in head-lengths only:** shoulders 2.0–2.3 (× 0.85 slim / × 1.2 stocky), hips 1.4–1.7, head width 0.70–0.78, neck 0.25–0.35. (Shoulders are never stated in head-widths — that unit understates by 30–40%.)
- **Arms by hanging alignment:** elbow at the navel line, wrist at the crotch line, fingertips at 0.58–0.62 H (segments: upper arm 0.82, forearm 0.74, hand 0.56 hl). Legs: thigh 0.23 H, shin 0.22 H, knee 0.73 H, ankle joint 0.95 H; foot 0.9–1.0 head-lengths.
- **Construction:** three unequal masses, silhouette first; every body part a closed station form (G0 — stroked centrelines are the wireframe body); head seated via neck pit + trapezius (G1), head ∩ (neck ∪ torso) ≥ 10% (floating head is a named defect); limbs tapered station forms with hidden sockets and shoulder caps (G5); garments are the torso outline offset outward 0.03–0.06 + a waist band at the navel line (garment = torso path is a paper garment; a single rectangle is a block garment); hands follow people.md's closed gesture table — no digits by default, never a two-or-three-mass fork.
- **Identity:** skin is a stable-class family (`skin-1…5`, identical values across themes); figure hair uses the stable `hair-1…5` roles. Every figure carries a recorded parameter vector (people.md §6).

## Quadruped animal (side view, Spot)

- Body: length ≈ 2.2 × body depth (chest to belly). Shoulder and hip are the two high points; the back line between them is near-straight, the belly tucks up behind the ribs.
- Legs: front pair under the shoulder, hind pair under the hip; upper leg ≈ 45% of leg length, lower ≈ 40%, paw/foot ≈ 15% as one mass, no toes in Spot. Far-side legs are offset a few px back and drawn in `shade`, never full detail duplicated.
- Neck rises from the chest at ~45° for alert heads; head length ≈ body depth. Ears are defining features — size and shape carry species (fox: tall triangles; dog: fold; horse: small triangles on a long head).
- Tail attaches at the hip's rear top and follows one continuous curve; a curled tail is one thick tapering shape, not a spiral of strokes.
- Eye: one dark ellipse at ~40% of head length from the nose, on the head's midline. Nose is the front-most point of the head mass.
- **Sitting variant:** the torso is one upright mass leaning ~10–15° back from the front-leg line; the front leg is a straight vertical column from shoulder to a ground-line paw (no segmentation); the hind leg folds — represented only by the haunch curve on the body's rear lower quarter, its paw emerging at the ground line beside the front paw; far-side legs are omitted entirely (the standing card's shade-duplication does not apply). The tail wraps along the ground from the hip base around the front paws as one thick tapering shape whose tip ends beside the paws — a tail drawn as a straight horizontal band under the body is the named defect of this pose.

## Seated figure — summary (governing reference: `references/people.md` §4, family 4)

- A seated figure is its own construction under people.md, not a cropped stander (the cropped stander is its named failure): **seat line at 0.27 H, thigh horizontal (0.23 H), shin vertical**, sitting on the G7 pelvis seat wedge; **sitting height (crown → seat line) 0.53–0.58× the same figure standing**, total visible extent ≈ 0.80–0.85×.
- **Front view:** torso a wedge narrowing ~15% from the shoulder line to the desk line; arms as two masses angling down-forward to the desk surface. The lower body is **desk-occluded**: not drawn at all behind the desk mass — drawing legs under a desk and letting the desk overlap them wastes shapes and risks a leg escaping the occlusion edge. In a row, the minimum legible variation is **hair mass + arm configuration** — a row differing only in shirt colour is a clone row.
- **From behind (spectator / audience POV):** no face exists and none is invented: head = one oval, hair mass covering its top 60–80% (hair-mass variants do the differentiating), shoulders one broad wedge mass, torso tapering to the seat line. A raised arm is a separate mass at a declared angle; two raised arms on one figure are two angles, never a mirrored pair.
- Seat and figure are separate groups in assembly z-order (support → occupant → furniture-front): the chair back occludes the torso's bottom edge, the figure occludes the chair's seat, and nothing of the figure is drawn below the chair's occlusion line.

## Mechanical parts (mini-card: fans, pulleys, belts)

- **Fan:** hub diameter ≈ 0.28 of the fan's overall diameter; blade count 5–9 for machine fans (7 is the common case — count the reference, do not default); blades are one repeated wedge-with-twist shape rotated about the hub, authored as a part and instantiated by rotation, inside a ring whose thickness is ≈ 4% of diameter. A fan drawn as a circle with radial lines is a wheel, not a fan: the blades must read as separate masses with gaps.
- **Pulley and belt:** a pulley is a disc with a hub circle (≈ 0.3 of disc diameter) and a groove shown as one inner ring line. A belt is **one closed path tangent to every pulley it wraps**: the belt's straight runs touch each pulley at its tangent points and its arcs follow the pulley circumference between them — a belt drawn as a rounded triangle or loop *around* pulleys, crossing a pulley's face or floating off its rim, is the named defect. Belt width is constant along the whole path (≈ 8–12% of the smallest pulley's diameter); where the belt's far run passes behind a component, the occlusion is by document order, not by breaking the path.

## Bird (side view, Spot)

- Body is one teardrop mass, breast low and forward, tail rising or trailing per species. Wing is one shape on the body, its leading edge from the shoulder, ≤ 60% of body length.
- Legs attach under the body's balance point (just behind mid-body), two segments, feet as 3-toe fan only if the bird stands on a visible surface; perched birds wrap the foot mass around the perch line.
- Beak shape is the defining feature: length and profile carry species. Eye high on the head, at the beak's base line.
- **Flying variant (the common slide case — gulls, accents):** the bird reduces to two wing arcs meeting at a shallow central body wedge; wings are mirror curves (one crescent shape, mirrored), no body detail, no legs, no beak at Spot when the bird is a secondary element under ~15% of canvas width. A flying accent bird with a drawn eye or feet is over-detailed for its role.

## Building (front or ¾ view, Spot)

- One perspective rule per graphic: pure front (no side faces) or ¾ with both side faces sharing one horizon. Mixing is the defect.
- Front view: width:height ratios measured from the reference; roof is its own mass overhanging the wall mass by ~3% each side; the door is centered or at a measured offset, reaches the ground line (or drawn steps), and its height is ≈ 45–70% of the ground floor — measure it; small cottages run tall doors.
- Repetition discipline: windows are one shape repeated on a grid — same size, aligned rows/columns, count from the reference profile, never placed by feel. A tower/lighthouse tapers: each band narrower than the one below by a consistent ratio.
- Ground: the building sits on a ground mass or line; a door that does not reach the ground line needs drawn steps.

## Wheeled vehicle (side view, Spot)

- Wheels: two (or the reference's count) perfect circles of equal diameter, both touching the same ground line; wheelbase ≈ 60–68% of body length for cars/trucks, wheel diameter ≈ 22–28% of body height for trucks, less for cars.
- Body masses in order: chassis/rocker line just above wheel centers; main body; cab/glasshouse with glass as one `surface`/`muted` mass per window group, pillars in body color between.
- Wheel wells are arcs cut around the wheels with a consistent gap; wheels are drawn hub (one circle) + tyre (one circle), no spokes in Spot except bicycles/motorcycles, where spokes are 6–8 lines maximum.
- A bicycle/motorcycle: two wheels, frame as a triangle of tubes between the wheel hubs and the seat/head points — geometry first, tubes second; a rider is a Person card figure seated with hips over the seat point and hands reaching the bar point.
- Serving windows, doors, and panels are rectangles aligned to the body's baseline; signage areas are blank or abstract bars (no lettering, per the skill's text rule).

## Hand-held / free-standing object (Spot)

- Draw the object's own silhouette first at its real-world aspect (measure the reference); handles, lids, necks, and strings are separate masses only where they change the silhouette.
- Symmetry rule: an object that is symmetric in life (guitar body excepted at the waist, bottle, lamp) is drawn symmetric — build half, mirror it. Asymmetry must come from the reference, not from drawing drift.
- Stringed instruments: strings are 3–4 parallel lines maximum in Spot, the sound hole is one ellipse, the bridge one small bar. Detail below that scale is omitted, not thinned.
