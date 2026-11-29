# Scene module contract

Every file in this directory is a **build-time** module. It runs under Node during
`node src/build.mjs` and is never shipped to the browser. What ships is the markup these
modules emit.

This replaces the figure contract that governed three exploded isometric figures. Those
are deleted, and so is the vendored anatomy kit they were drawn with. What is drawn here
is a **plan** — the floor seen from directly above — and the objects on it are **flat
glyphs**, not solids.

The design is [`docs/design/equipment-and-scenarios.md`](../../docs/design/equipment-and-scenarios.md),
amended by [`docs/design/dark-and-type.md`](../../docs/design/dark-and-type.md) §3. Where
this file and those disagree, the amendment wins, then the specification, then this file.

## Why flat, and why from above

Seen from above, a light crossing the floor, a head turning, the camera backing off and
the lens angle narrowing are each an exact `translate`, `rotate` or `scale` of a flat
shape. An isometric scene needs a nine-pose flipbook to turn a softbox, and a flipbook is
a tick, not a turn, in the one place the owner asked for smooth.

## The drawing surface

The plan is **120 × 100 units** (6:5), origin top-left, subject toward the top and camera
toward the bottom. One unit is the plan's rendered inline size ÷ 120; the runtime caches
that number on resize and writes pixel transforms. Every pose in the pose table is in
these units.

Angles of view are true. **Distances are not to scale, and nothing on the plan states a
distance** — no scale bar, no metres, no ratios, no numbers of any kind. Assumed subject
distances exist in the pose table because the depth-of-field formula needs them; they
never reach the screen.

The plan's ground is `--paper`, the page's own ground. It has no border and no panel:
`--paper-deep` on `--paper` is 1.08:1, which reads as a rendering fault rather than a
surface, and it costs the tones 8% of their contrast. **The plan has no edge. Its lit
floor is its frame.**

## Export

```js
// glyphs.mjs — one exported function per glyph, returning the CHILDREN of a <symbol>.
export function softboxFace() {
  return `<rect x="0.2" y="0.2" width="8.6" height="0.85" style="fill:var(--sun-hi)"/>`;
}
```

- A glyph returns symbol children only. It never emits the `<symbol>`, the `<svg>`, an id,
  a transform or a pose.
- Every glyph has a row in the exported `GLYPHS` table, and the row is the data the
  runtime places it by:

  | Field | Is |
  |---|---|
  | `id` | the symbol id, emitted as `g-<id>` |
  | `w`, `h` | the glyph's box in plan units — its viewBox |
  | `ax`, `ay` | the **anchor**: the point the pose table positions it by, in the glyph's own coordinates |
  | `fo` | for a light, how far in front of the anchor its emitting **face** sits |
  | `scope` | `"plan"` (on the floor) or `"mat"` (in the photograph box) |
  | `of` | for a part, the parent glyph it overlays |

  The anchor is the stand's centre for a light, the body centre for a camera, the mount
  face for a lens, the unit end for a cable. **Nothing that the runtime needs in order to
  place a glyph may be typed at the call site**: a softbox's face is 5.13 units out and a
  flash's is 2.6, and a number typed twice is a number that will disagree with itself.
- `sprite(ids)` assembles one sheet of `<symbol>` elements, emitted once per page. Each
  actor on the plan is its own absolutely positioned HTML element holding a small inline
  `<svg>` with a `<use>` of its symbol. This is deliberate: transform attributes on `<g>`
  inside one large SVG repaint the whole drawing on the main thread every tick, and
  separate elements are composited.
- Where one glyph grows out of another — the battery flash out of the folding softbox —
  both are drawn in the **same box at the same anchor**, or the swap slides.

## Directions

A directional glyph is drawn **facing up**, toward −y, the top of the plan, where the
subject is. So rotation 0 means "facing the subject", which is what the pose table's ↑
means for the camera; a sitter facing the camera is `r = 180`; a light at `(x, y)` aimed
at `(sx, sy)` is `r = atan2(sx − x, y − sy)` in degrees.

## Hard rules

1. **No `<text>`, no `<title>`, no words of any kind inside any SVG.** Every label, every
   number and every sentence is HTML, from `content/{en,zh}.json`. One drawing serves both
   language builds, and the build fails on `<text>` or `<title>` inside `<svg>`.

2. **No colour literals.** Fills and strokes name custom properties only, written **on the
   shape itself as an inline style**: `style="fill:var(--tone-2)"`. Not a `fill="var(…)"`
   presentation attribute, which is not dependable across engines; and not a stylesheet
   rule with an ancestor such as `.run .t0`, which matches nothing — see Palette below.

3. **Honey means light. Walnut means the decision.** This replaces the old contract's
   "exactly one lit part per figure".
   - **Honey** (`--sun`, and `--sun-hi` at a source) is light and only light: diffuser
     faces, flash faces, light pools, the sun, the egg's highlights. Its *opacity* is how
     strong the light is drawn.
   - **Walnut** (`--accent`) is the decision and only the decision: the edges of the view
     wedge, the sharp band, the corner ticks on the mat, the lens-opening disc.
   - Everything else is the four tones and `--ink` hairlines. Nothing else is walnut.

4. **The light rule.** *Nothing drawn on this page is brighter than the type, except
   light, and light is only made here.* Form backs up colour: **honey is always an area**
   — a gradient, a face, a wash — and **walnut is always a line** — wedge edges, corner
   ticks, band edges, the disc outline. Where the two tans meet, one glows and one rules.
   `--sun-hi` is the one drawn value above the type and appears only at the **source** of
   a light: a diffuser face, a flash face, a pool's core, the egg's key core and rim, the
   crescent on a lit sitter.

5. **The opacity floor is 0.40.** Any actor meant to be seen is at whole-element opacity
   0.40 or more. At 0.40 the ink hairline is 3.4:1 and carries the glyph; the fills sit at
   1.15–1.49:1 and are allowed to be faint. **Nothing meant to be seen may rely on a faded
   fill.** This replaces every 25%, 33%, 35%, 12% and 10% in the specification.

6. **No glyph is fill alone.** A glyph has to survive its own light. Around a 35% pool the
   tone fills have merged with the floor (1.0–1.7:1) and only the hairline carries the
   shape; in a 90% pool core the hairline falls to 1.55:1 and the fill reads as a
   silhouette. One of the two is always above 3:1, and a glyph with large unstroked fill
   areas loses its shape in one of the two. Check both; the glyph sheet renders all three
   grounds for exactly this.

7. **No logos, badges, brand marks or engraved text on any solid.** The site may not name a
   brand Jake has not confirmed, and a drawn logo is a named brand. Lighting, modifiers and
   supports are brand-Unknown: all three light units are drawn identical, all three flashes
   are drawn identical, the continuous light is a form-neutral bar, and no strip box, no
   named reflector and no umbrella is implied.

8. **`vector-effect="non-scaling-stroke"` on every stroked path**, so hairlines stay 1px at
   any rendered size. Note the limit: it does **not** survive a *CSS* transform on the host
   element, so a glyph the runtime scales thins its strokes while it scales. Where that
   happens the glyph is fading while it scales; check it rather than assuming.

9. **Only `transform` and `opacity` are ever animated.** A glyph must not need a colour,
   `clip-path`, filter, stroke-dash or layout change to play its part. A part that has to
   move or fade on its own — a diffuser face, a bag flap that rotates open, a cable that
   retracts — is its own glyph, drawn in its parent's box at its parent's anchor. An unlit
   face is the parent's pale frame; a lit face is the honey glyph fading in over it.

10. **Shapes that are solved must be monotonic along the axis they are solved on, and
    made of straight segments.** A mains cable's length is its distance to its own
    socket, written as a `scaleX` on a glyph 10 units long, so every x in it is stretched
    by the same factor and nothing in it may depend on an x it does not keep. A curve
    cannot survive that: an arc scaled on one axis is a different arc. Four straight
    segments can, which is what the cable is — a cord with a little slack in it, every
    segment monotonic in x, so an x-scale is exactly a change of length and nothing else.
    It was one perfectly straight hairline until the three of them, two of them level
    with their lights and one plumb above its own, read as the extension lines of a
    dimension; the rule has always been about what a scale can carry, not about the
    picture being ruled.

11. **Deterministic output.** No `Math.random()`, no `Date`. The same input must always
    give byte-identical markup.

12. **Absence fails loudly.** `byId` throws on a name nobody defined rather than returning
    `undefined`; a missing face offset throws rather than defaulting to zero. A lookup that
    returns empty when its input is missing will ship — that is trap 15 in `CLAUDE.md`, and
    it is how two empty section shells once reached production.

13. **It must read as the object at a glance.** This is the first acceptance test, and it
    is the one the whole redesign turns on:

    > Someone who has not read the design document should be able to point at the camera, a
    > softbox, a flash and a person without being told. If they cannot, redraw before going
    > further.

    Detail exists to make the object recognisable *from above* — a grip bulge, a mount
    collar breaking the front edge, a viewfinder hump with a hot shoe, a ribbed zoom ring,
    a petal hood's flare, three legs at 120°, a wide diffuser face on a taper, a head in
    front of a shoulder mass — not to decorate it. **If a glyph reads as a circle or a
    trapezoid, redraw it; do not add a label.** The fallback, if a glyph cannot be made to
    read from above, is not a label either: it is a shallow three-quarter view standing on
    the same plan, and that decision belongs at the glyph sheet, not later.

## Palette

The owner's root tokens live in `src/styles/tokens.css` and are **not edited**. The stage
overrides six of them once, on the `.run` container in `src/styles/scene.css`, because his
four root tones are 1.25 to 2.02:1 against `--paper` and a fill at 1.25:1 is invisible.

| Property | On `.run` | On `--paper` | Is |
|---|---|---|---|
| `--tone-0` | `#3A342C` | 1.52:1 | the four warm neutrals, darkest face first |
| `--tone-1` | `#4A4238` | 1.90:1 | |
| `--tone-2` | `#5C5346` | 2.48:1 | |
| `--tone-3` | `#6E6454` | 3.22:1 | and the mains cord, via class `cd` (1.7px) |
| `--sun` | `#F4CE8A` | 12.5:1 | honey — light |
| `--sun-hi` | `#FFF4DC` | 17.1:1 | the source of a light, and nothing else |
| `--accent` | not overridden | 7.29:1 | walnut — the decision |
| `--ink` | not overridden | 15.9:1 | hairlines, via class `ln` (1px) and `cr` (0.75px crease) |
| `--paper` | not overridden | — | the plan's ground |

**Write tone fills as an inline `style="fill:var(--tone-1)"` on the shape itself, never
through a selector with an ancestor** such as `.run .t0`. A selector matches a `<use`>d
symbol where it is *defined*, not where it is used, so an ancestor selector silently
matches nothing and every glyph renders black. Custom properties go the other way: they
inherit **through the `<use>` host**, which is why tokens reach a glyph at all, and why
the `.run` override reaches every symbol in a sprite that is not itself inside `.run`.
Section F of the glyph sheet draws the same sprite inside and outside `.run` and is the
standing proof of both halves.

The same asymmetry is why every rule in `scene.css` is ancestor-free: `.ln`, `.cr`, `.cd`
and the glyph classes are written with no parent selector, and that is not a style
preference.

**Three strokes, and the third is not a hairline.** `ln` and `cr` are `--ink`: they are
what makes a glyph legible inside its own pool, and rule 6 rests on them. `cd` is the
mains cord and nothing else — `--tone-3` at 1.7px, the thickest stroke on the plan and the
quietest. A cord is an object lying on the floor; drawn in `ln` it was the
highest-contrast line in the drawing, which is what a dimension line is.

## What is not in this contract any more

- **`data-m` explode vectors.** Nothing explodes. Position, rotation, scale and opacity
  come from the pose table in `run.mjs` and are written by the runtime.
- **The projection block.** There is no camera, no azimuth, no elevation and no per-figure
  fitted scale. Plan units map to pixels by one divisor, which is what retires trap 4 in
  `CLAUDE.md`.
- **The `legend` array and its label anchors.** **No part is ever labelled.** The only
  words over the plan are the three light roles and the few scene labels the design
  document names; they are HTML, placed from the pose table, not from the drawing.
- **The vendored anatomy kit.** Removed from the repository. Nothing here imports it, and
  it is a solid-modelling kit for a drawing that has no solids.

## What the glyph sheet changed, and why

The specification's §3.2 sizes are designed values and it says to expect tuning once drawn.
These four were tuned against `docs/design/glyph-sheet.html`, at plan size on the real
ground, and each is recorded because the reason outlives the number.

| Thing | Spec | Now | Why |
|---|---|---|---|
| Sitter | 3.2 across | 3.8 across, head in front of the shoulder mass | At 3.2 with a head on a uniform bar it read as a keyhole at plan size. The asymmetry, not the nose, is what carries the heading. |
| Battery flash | 2.2 × 3.4 | 2.7 × 3.5 | The smallest that still reads as a head with a face on a foot. Still a third of the softbox's width, which is the comparison the ending makes. |
| Zoom hood | box 4.5 wide | box 5.2 wide | A petal hood seen from directly above projects as one curve, furthest forward at the centre and dipping at both edges. At 4.5 the flare was barely wider than the barrel and the lens read as a bin. |
| Floor | 1-unit ruled grid | 5-unit stipple, vignetted | Two passes. A 1px line every 5.3px is a weave and it moiréd against the glyph hairlines, so the pitch went to 4 units; then the lattice itself went, because ruled lines running full bleed to four edges are graph paper with a border and the room is supposed to be seen from above. The spacing is what gives the scale, so the spacing stayed and the ruling did not: one soft `--ink` dot per node, faded out by an inscribed `--paper` ellipse so the floor has no edge. The pitch was never a measure of anything. |
| Mains cable | straight `ln` hairline, plug a dot | four-segment `cd` cord, plug a moulded body, sockets moved off every light's own axis | Three marks that between them drew a dimension line: the highest-contrast weight on the plan, two runs exactly level with their lights and one plumb above its own, and a terminator at the end. Rule 10 asks what an x-scale can carry, which a polyline can. |

Two drawing lessons from the same pass, which apply to anything added later:

- **Nested ellipses of rising opacity draw rings.** The egg's key highlight was five of
  them and read as a bullseye. Broad light now follows the object's own form — the key
  half is the shadow path mirrored about the centre line — with one hotter patch and one
  small `--sun-hi` core over it. Two contours, both of which read as form.
- **A rim light is an edge, and an edge is thin.** At 1.1 units running pole to pole the
  egg's rim read as a bright outline and the egg became a disc. It is 0.55 units now and
  dies where the surface turns away from the light.

---

## The pose table, and the one function that exists twice

`run.mjs` holds the cast, the pose table, the windows, the two segment tables, `poseAt`,
and the renderers. Four rules govern it, and all four are asserted at module load so that
breaking one fails `node src/build.mjs` with the lane named rather than writing `NaN` into
a transform.

1. **A keyframe is a lane map, and every lane exists at every keyframe with one shape.**
   Keyframes are built from `REST` — every lane, off — and override what they use.
   `poseAt` walks the `from` keyframe's keys and reads the same keys off `to`, so a lane
   that gains a key in one keyframe interpolates against `undefined`. A light carries a
   `th` (its throw) that an ordinary actor does not, which is why it has its own builder.

2. **A lane's rest position is where that actor waits, never (0, 0).** Rule 3 of §4 is
   "nothing appears or disappears — things arrive from a place already on screen", and a
   lane whose rest position is the plan's corner slides diagonally out of it the moment it
   is faded in. The bench, the studio mark, the aisle, the inside of the bag.

3. **A window may carry a waypoint.** §4.1 gives a lane one window per transition, which
   can only express a monotonic move, and three things in §4.5 are not monotonic: the key
   and fill pools drop to their modelling level in T1 and come back; a battery flash grows
   out of a folding softbox in T2 and then travels into the bag, so its opacity goes
   0 → 1 → 0 inside one transition; the strobe heads drop to the 0.40 footprint and only
   then recede with the floor. A window is therefore `[a, b]` or `[a, b, via]`, where
   `via` is a **complete** value of the lane's own shape that the lane passes through at
   the window's midpoint. A `via` missing a key is refused.

4. **What repeats is written once.** K4b is K4a with one focal length changed and K7 is K1
   with different heads on the stands, written as spreads of the keyframes they repeat.
   §4.4's "the key, fill and rim positions at K7 are the same numbers as at K1" is then
   true by construction, and the check at the foot of `run.mjs` says so out loud.

**`poseAt` is the one function that exists twice** — here for the static plans, and in
`src/app.js` for the runtime. It lives between `/* POSEAT:BEGIN */` and `/* POSEAT:END */`,
it is under 60 lines, it is free of DOM and of imports, and `src/build.mjs` refuses to
build if the two copies are not byte-identical between those markers. It takes the table
as its first argument rather than closing over it, because the `app.js` copy has to be
import-free: there the table arrives as JSON parsed out of the page. **Edit it here, then
copy the result into `app.js`.**

## Solved, not posed

The pose table holds the primitives. Everything below is derived from them by the
renderer, every frame, so that nothing is a number typed twice:

| Drawn thing | Solved from |
|---|---|
| A light's heading | its own position and what it is aimed at |
| A cable's angle and length | its unit and its own socket; the lane carries only how far it has retracted |
| Its plug's heading | the same `atan2`, so the cord runs into the plug's body rather than ending at a mark on the wall |
| A pool's origin, rotation and reach | the light's face — the face offset read from `GLYPHS` and weighted by which head is on, so a unit halfway through becoming a flash does not jump its pool forward |
| The view wedge's angle | `2·atan(w / 2f)` from the focal length in the pose and the sensor width of the body holding it |
| The lens-opening disc | focal ÷ f-number, at one scale across the whole section |
| The sharp band | the focal length, the f-number and an assumed distance, mapped onto the plan by the one distance the drawing fixes: camera to subject |
| A lens's position on the camera | the camera's own pose, so a camera turned toward the arch carries its lens round with it |

## The two renderers

- **The static plan** (this step) is one inline `<svg>` of `<use>` elements on a viewBox of
  120 × 100 plan units, over CSS elements for everything that is a gradient or a hairline
  rectangle. Plan units map to percentages with no pixel maths: the plan is 6:5 and
  120 × 100, so one unit is 1/1.2 % of the inline size and 1 % of the block size, which are
  the same number of pixels — which is also why a rotation on any of them is not skewed.
  **A `<use>` must carry `width` and `height`**, or the symbol gets a viewport of
  100% × 100% of the plan and its viewBox scales a 7-unit camera up to 120.
- **The live stage** (step 4) gives each actor its own absolutely positioned host, because
  transform attributes on `<g>` inside one large SVG repaint the whole drawing on the main
  thread every tick. Nothing animates in the plates edition, so one SVG is right there and
  costs a tenth of the markup.

`PLATES` holds the plates-only depictions: three things §6.2 shows on a still plan that the
scrub pose cannot, such as the zoom drawn beside the bag at K5 when the scrub has already
put it inside. They are merged for the static plan only, so the two renderers still agree
on everything the scrub actually draws.

## Poses tuned while composing the plates

§4.4 says to expect a unit or two of tuning once the glyphs are drawn. These are the ones,
and the reason each outlives the number.

| Thing | §4.4 | Now | Why |
|---|---|---|---|
| Bag at K3 | (26, 82) | (26, 88) | A 10 × 6.4 bag at (26, 82) runs through the camera body at (30, 78). |
| Second camera at K3b | (33, 79) | (41, 84) | Its 5 × 10 box covered 43% of the main camera's and the two read as one object. A scan of every keyframe for overlapping glyph boxes found these two and nothing else. |
| Bag flap, open | — | hinge held | The flap's hinge is its straight back edge, 0.6 units behind the anchor, so a 180° turn about the anchor moves the hinge 1.2 units: the host has to be translated back by the same amount or the lid detaches from the bag. |
| K4 crop rectangle | 62.5% centred | 55%, left of centre | The ratio of the focal lengths predicts 62.5%; fitted against the two photographs it is 55% and off centre, because the family regrouped and he closed the distance a little. §5.3 already says EXIF does not prove he stood still. |

## The live stage

Step 4 of §8.3. `src/scenes/stage.mjs` emits it; `wireRun` in `src/app.js` drives it. The
drawing is the same drawing — the same sprite, the same glyphs, the same `poseAt` — so
only what is different about it belongs here.

1. **Every actor is its own absolutely positioned host.** An `<svg class="gl">` carrying
   one `<use>`, sized by `--u` and the glyph's own box, with its transform-origin at the
   glyph's anchor. The runtime writes `transform` and `opacity` on it and nothing else.

2. **The host list is data, not markup.** `HOSTS` in `stage.mjs` says what to make, what
   drives it and how to place it; the runtime builds the elements. §6.1 called for the
   markup to be emitted by the build, "about 6KB": written out it is 9.9KB and, with a
   pose table that is 10KB rather than §10.1's estimated 5KB, that put the page over gate
   8's 120KB limit. The data form is 3.3KB, it keeps one source of truth for what is
   drawn, and the elements it builds carry the same `data-a` / `data-k` attributes the
   markup would have, so §8.4 still reads everything off the DOM.

3. **The pose table is a file, not a `<script>`.** `dist/run-table.json`, named by the
   page in `data-run-table` on `#light` so no path logic lives in `app.js`. It is fetched
   only by a visitor who gets the scrub or step edition: the plates edition — no JS,
   reduced motion, the motion toggle — never downloads 12.5KB of choreography it does not
   read. The build refuses to write a page that does not name it.

4. **Environment elements are boxed once, at the largest they ever need to be, and
   every other state is a transform of that box.** A pool is 50 × 100 units and scales; a
   wedge is 225 × 150 and scales in x; a wall is 1px × 100 units and scales in y; the band
   is a zero-height box with a top border. This is rule 9 applied to the things that are
   not glyphs: a pool whose height followed its throw, or a wedge whose width followed its
   angle, would be animating a layout property.

5. **Never put the transform on the element that carries `overflow: hidden`.** A clip box
   moves with its own element. The readout's strips learned this the expensive way: with
   `transform` on the `.strip`, the cell slid up the page instead of its values sliding
   behind a fixed window, and at the end of pin B the seven cells were strewn over 140px
   above where the readout was. The mask is `.strip`; the thing that moves is `.strip__i`
   inside it.

6. **What is in time rather than in the scroll is listed in one place.** §4.6's three
   pieces are `FIRE` in `app.js` (the pools at K1, K2 and K7), the develop windows in
   `MAT_CUES`, and the kicker. Everything else is the pose table. A beat that belongs to
   a hold must be held back by the table too, or the scrub plays it first and the hold
   plays it again: T7's pool windows are `[0.99, 1]` for exactly that reason.
