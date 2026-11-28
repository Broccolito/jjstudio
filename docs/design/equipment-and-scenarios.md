# Equipment and scenarios — the buildable specification

> Written 2026-11-28. Replaces the Kit and Light sections of
> [`specification.md`](specification.md) (its sections 6 and 7, signature moments 4 and 5,
> and the whole "Anatomy figures" chapter) and the Plates layout (its section 5). Everything
> else in that document stands. Where the two disagree, this one wins.
>
> This is a design document. It contains no production code. Three concepts were designed
> for this brief ("Run Sheet", "The Second Frame", "One Take") and scored by three judges; a
> fourth designer wrote the portfolio layout. This file is the one design that came out of
> that, with the reasons.

## Contents

0. Why this exists, and how the judges' disagreement was settled
1. What is deleted, and why
2. The new section, in scroll order
3. The stage: layout, cast, colour, the egg
4. Choreography: the model, the scroll mapping, every transition
5. Every piece of research that reaches the screen, with its confidence
6. Without motion: the plates edition
7. The portfolio: "Spreads"
8. How to build it: files, gates, order, verification
9. Content keys, English and Chinese
10. Weight, risks, and what is not resolved

## 0. Why this exists

The owner looked at the live page and said, of the equipment section:

> "the camera anatomy part does not make any sense — we discussed a lot of technical details
> but they are not included here. also the point is to show professionality, but this is just
> an anatomy of a camera."

and of the studio/field section:

> "the text is just introducing the basic parts. What I really wanted to see is a dynamic
> animation of the cameras and all the different studio lights and different photography
> components (in and out of the studio), being used in different scenarios, etc., with a very
> smooth transition in the animation. […] I need you to use innovation to show that there is
> professionalism associated with every single one of those scenarios."

The three figures answer "what is this object made of". The visitor's question is "does this
person know what they are doing". So the rule for everything below is: **show the decision,
not the object.** No part is ever labelled. Each thing on screen is there because it is being
used, and each use has a visible consequence.

### What was chosen, and how the judges' disagreement was settled

Two judges chose Run Sheet (a lighting plan seen from above, in which one cast of objects
rearranges itself job by job). One judge, reading as a bride on a phone, chose The Second
Frame (pairs of real photographs with a small drawing in the margin). They were not
disagreeing about taste. They were each right about a different half:

- The owner asked to watch *equipment being used across scenarios*. Only Run Sheet makes the
  equipment the thing that moves. In The Second Frame the kit is a 320px thumbnail. That
  settles the base: **the plan-view stage is the engine.**
- A client trusts photographs, not diagrams, and Run Sheet as written made the photograph a
  footnote and opened with 40% unverified diagram. That settles the layout and the content:
  **the photograph gets half the stage, every field scene is one of The Second Frame's
  real EXIF pairs, and the readout is cut to one line with only the focal length large.**

Plan view was kept over an isometric scene for one mechanical reason, which the second judge
stated: seen from above, a light crossing the floor, a head turning, the camera backing off
and the lens angle narrowing are each an exact `translate`, `rotate` or `scale` of a flat
shape. One Take's isometric scene needed a nine-pose flipbook to turn a softbox, and a
flipbook is a tick, not a turn, in the one place the owner said "smooth".

What was taken from each concept:

| From | Taken | Where |
|---|---|---|
| Run Sheet | One pose table that renders both the animated stage and the static pages; the true-angle view wedge; "pack and leave" | sections 3, 4 |
| The Second Frame | The lawn pair (40mm to 64mm, 34 seconds) with the second frame growing out of its own crop; the dusk pair (ISO 160 to 10000 at a fixed f/2.8); the lens opening drawn to true relative size; the 37-frame focal ruler; numbers read from EXIF at build, never typed | scenes 3 and 5, interlude |
| One Take | The damped scroll follower; the ending in which three battery flashes land where the three studio strobes stood; the visible "Plan" versus "From the file" tag | sections 4.2, scene 5, every scene |

What was refused, and why:

- **Run Sheet's shelf, contact strip, three text rows and lens rail in the stage.** Six
  instruments at once is the "complicated" look the owner rejected. The stage now holds a
  plan, a photograph, one readout line and two sentences. The lens rail moved out of the pin
  into a still block between the two pins.
- **Run Sheet's wedding beat (two frames 15 minutes apart) and its indoor reception plot.**
  The first is a weak pair. The second drew a specific lighting setup beside a real
  photograph nobody has confirmed was lit that way.
- **The Second Frame's ten takes and its drawn head-and-shoulders.** One mechanism ten times
  is too long, and a face in four flat tones is the likeliest thing here to look amateur.
  Unphotographed lighting is shown on an egg, which is what photographers actually test
  light on and which the existing specification already chose.
- **The Second Frame's "first option / chosen" labels.** Both frames in every pair were
  delivered to a client. Neither is called the worse one.
- **One Take's printed distances and ratios** ("1 m", "two stops under", "27 cm"). Nobody
  confirmed them. Nothing is printed here that is not in a file.
- **The 600 to 760svh single pin.** It is two pins, 210svh and 260svh of travel, with a
  still block between them. Both are inside the existing 300svh limit.

---

## 1. What is deleted, and why

Measured on the current build: `dist/en/index.html` is 608,288 bytes. The three inline
figures were reported at 293,986 + 126,511 + 154,424 = 574,921 bytes of that, about 94%. (The
page total was re-measured for this document; the per-figure split is the concept authors'
figure and was not re-measured.)

### Sections

| Section | Fate | Reason |
|---|---|---|
| `#kit` ("Taken apart.", Fig. 1 and Fig. 3) | **Deleted entirely** | It is the anatomy the owner rejected. It also has the literal strings `Fig. 1` and `Fig. 3` typed into `page.mjs`, which breaks the no-text-in-markup rule today. |
| `#light` ("The room, and everywhere else.", Fig. 4 and the swapping panel) | **Replaced in place** | The id `#light` and the Ink stock are kept, so the masthead "Studio" link still lands. Everything inside is new. |
| `#plates` | **Re-laid** (section 7) | Same id, same photographs source, new layout. |
| About, `about.para3` and the kicker | **Edited** | `para3` is a kit list, which the new section now shows instead of telling. The kicker moves to the end of the new section, where it is the conclusion of what was just watched, and is removed from About so it is not printed twice. |

### Figure modules in `src/figures/`

| File | Fate |
|---|---|
| `fig1-camera.mjs` | **Deleted.** Exploded internals (sensor, stabiliser, mount, card door). Nothing in it is reused. |
| `fig3-strobe.mjs` | **Deleted.** Flash tube, baffle, speed ring. Same reason. |
| `fig4-stage.mjs` | **Deleted as a module.** Its *idea* survives (lights taking positions, studio units staying behind as footprints, the mains cable as the honest mark of mains power) but none of its code does: it is isometric and built on the anatomy kit, and the new stage is plan view built from flat glyphs. |
| `CONTRACT.md` | **Rewritten and moved** to `src/scenes/CONTRACT.md`. Rules that carry over unchanged: no `<text>` or `<title>` in any SVG, no colour literals, deterministic output, no logos or engraved text, `vector-effect="non-scaling-stroke"` on strokes. Rule that changes: "exactly one lit part per figure" becomes "honey means light, walnut means the decision" (section 3.3). Rules that go: `data-m` explode vectors, the projection block, the legend array. |
| `vendor/anatomy/` | **Removed from the repository** once nothing imports it. Git history keeps it. The owner called the anatomy skill "just a reference"; keeping 0 importers of a vendored kit invites the next agent to use it. |

`src/figures/` is left empty and removed. New build-time modules live in `src/scenes/`
(section 8).

### Code

- `src/page.mjs`: the `figure()` helper and its label de-collision pass; sections 6 and 7 of
  the template; the `figures` argument to `render()`.
- `src/build.mjs`: `loadFigures()`.
- `src/app.js`: `wireFigures`, `wireLightScene`, `project()` and the `DEG` constant. Trap 4
  in `CLAUDE.md` (per-figure fitted scale) goes away with them.
- `src/styles/base.css`: every `.fig` rule, `.fig__labels`, `.fig__label`, `.legend`,
  `.plate` (the bordered figure box; the name is reused for photographs in section 7, so
  delete the old rule rather than leave it to collide), the `#light` sticky rules,
  `.light__panel`, `@keyframes panelIn`, `.fig [data-sun]`.

### Content keys removed (both locale files, same commit)

`studio.*` (5 keys), `setting.*` (all, including `setting.fig4.legend.*`), `kit.*` (all),
`light.legend.*`, `about.para3`, `transformation.stages.*` (8 keys; not referenced by
`page.mjs` today, and it names "sensor" and megapixels as parts, the same failure),
`a11y.figure_label`, `portfolio.view_all` (unused).

**Trap 10 applies.** These are the facts that live only in the strings being deleted, and
where each one goes. Check this list again before the deletion commit.

| Fact in the old copy | Old key | New home |
|---|---|---|
| A modelling lamp lets the light be seen before it is fired | `setting.studio.body` | `run.k1.why` |
| "The same portrait can be made twice" (repeatability) | `setting.studio.body` | Dropped on purpose. It is a claim about results that nothing on the page demonstrates. |
| Three battery flashes on stands; two continuous lights for when the result has to be seen live | `setting.field.body` | `run.k7.why` |
| What fits in a bag and still lights a room | `setting.field.body`, `about.para3` | Shown by the pack-and-leave transition and by scene 5; stated in `run.k7.call` |
| Two full-frame bodies, constant-aperture zooms, an 85mm prime | `about.para3` | The kit line in the interlude (`run.kit.*`) |
| Two card slots; stabilisation | `kit.fig1.legend.*` | Two card slots: `run.kit.cards`. Stabilisation: dropped. Nothing on the page shows it doing anything, and the Sony body has none. |

---

## 2. The new section, in scroll order

Page order after the change: Cover, Proof, Note, Services, Plates (re-laid, section 7),
**Light (new, this section)**, About, Enquire. The masthead is unchanged.

The new section keeps `id="light"` and `data-stock="ink"`. It is the page's one dark
passage: a room where the only light is the light he brings. Internally it is called
**the run**, and its content keys are under `run.`.

It has five scenes. Scenes are jobs; a scene has one or two **keyframes** (rest states).

| # | Scene | Keyframes | Evidence | Service it maps to |
|---|---|---|---|---|
| 01 | In the studio | K1 one sitter, K2 two people | **Plan.** No studio photograph exists in the repository. | Portraits, Bridal |
| 02 | A wedding | K3 | **From the file.** Two frames, two cameras, one ceremony. | Wedding day |
| — | *Interlude: every frame, by focal length* | still | 37 EXIF records | — |
| 03 | A family | K4a, K4b | **From the file.** Two frames 34 seconds apart. | Family |
| 04 | A graduation | K5 | **From the file.** One frame at 85mm f/2. | Graduation |
| 05 | As the light goes | K6, K7 | K6 **from the file** (two frames, 1 h 44 min apart). K7 **plan.** | all on-location work |

In order, what the visitor meets:

### 2.1 Head (normal flow, not pinned)

On the grid, Ink stock: eyebrow in columns 1-2, `h2` in columns 3-10, one body sentence in
columns 3-8. Existing `data-rise` treatment. Then `--s-8` of space.

### 2.2 Pin A: scenes 01 and 02

A track 310svh tall holding one sticky stage (`100svh − --masthead-h`), so 210svh of scroll
travel. Section 3 describes the stage; section 4 describes what moves.

What the visitor sees, by scroll position within the pin:

| Travel | What is on screen |
|---|---|
| 0-14% | A dark room from above. A camera on a tripod, one sitter, three softboxes on stands, each with a cable to the wall. They glow dimly, then come on one at a time: key, fill, rim. Beside the plan, an egg is lit from one side, then has its shadow opened, then gains a bright edge. |
| 14-22% | Hold. The three lights carry the words Key, Fill, Rim. Text: "Three lights, three jobs." |
| 22-40% | The sitter becomes two. The camera rolls back and swaps the 85mm for the zoom; its view widens. Two softboxes cross the floor and stand shoulder to shoulder. The third turns to face the back wall. Two flat continuous lights slide in from the bench. |
| 40-48% | Hold. Two eggs, evenly lit, on a lit wall. |
| 48-80% | **Pack and leave.** Light off. Cables draw back into the lights. Each softbox folds and a small flash grows out of the same head. The flashes and the two continuous lights go into a bag. The strobes and their stands stay where they are and fade to footprints labelled "Stays in the studio". The walls swing open. The floor shrinks away behind. An arch, rows of guests and a horizon arrive. The camera walks to the back of a lawn and its view opens to its widest. |
| 80-84% | Hold. The first real photograph develops: a ceremony on a lawn above the sea, at 24mm. The readout shows what the file says. |
| 84-93% | A second, smaller camera comes out of the bag and settles beside the first. A needle-thin view runs from it to the couple. The wide photograph shrinks into the corner of the mat and the second develops: the groom's face at 118mm. |
| 93-100% | Hold. The pin releases. |

### 2.3 Interlude: every frame, by focal length (normal flow, at least 100svh)

A still block on the Ink stock. Nothing is pinned and nothing scrubs. This is the breathing
space between the two pins, and it is where the lens research lives, as one chart of real
data instead of three labelled lenses.

- Columns 1-2: label, "37 frames, by focal length".
- Columns 3-12: **the ruler**. A hairline log scale from 18 to 300mm, ticked at 24, 35, 50,
  70, 85, 135, 200, 300. Two rows.
  - Row 1, the main system: a solid bar from 24 to 70; an **outline-only** bar from 70 to
    200 that butts against it with no gap; a tick at 85. One filled dot per frame at its
    focal length, stacked where they coincide (33 dots: 26 on the zoom, 7 on the prime).
  - Row 2, the second camera: a dashed bar from 18 to 300 with 4 hollow dots, the furthest
    at 277.
  - Under the bars, in label type: what each bar is (`run.ruler.*`). The 70-200 bar says
    plainly that it is in the kit and that none of these frames used it.
- Below the ruler, columns 3-8, one body sentence (`run.ruler.no_gap`) and the count line.
- Below that, columns 3-12, **the kit line**: three short rows in label type, Cameras /
  Lenses / Afterwards, built from `content/shared.json` gear labels. This is the only place
  on the page the kit is listed, and it is a colophon, not a display.
- If and only if `run.flags.dual_card_confirmed` is true: the **two cards** drawing
  (section 2.6).

Motion: on first entry the bars draw left to right and the dots drop into place. Once.

### 2.4 Pin B: scenes 03, 04 and 05

A track 360svh tall, 260svh of travel, same stage.

| Travel | What is on screen |
|---|---|
| 0-6% | A lawn from above. Five people in a row, a street behind them with parked trucks. The camera's view takes in all of it. Photograph: the family full length at 40mm. |
| 6-10% | Four corner ticks land on the photograph, around the family. |
| 10-22% | The camera does not move. Its view narrows until the trucks fall outside it. The photograph inside the ticks grows to fill the mat: the same family at 64mm, the trucks gone. The first frame shrinks to the corner. A chip reads "34 seconds later". |
| 22-30% | Hold. |
| 30-44% | The zoom comes off the camera and goes into the bag; a short, fat lens comes out and goes on. The family leaves; one person stays. Two hedges close in to make a path. The view narrows again and a thin band appears across it at the sitter: the only part that is sharp. The lens-opening disc swells to more than twice its size. |
| 44-52% | Hold. Photograph: a graduate on an ivy-covered path at 85mm f/2. Everything behind her in the plan is drawn faint. |
| 52-70% | The low sun slides off the edge. The hedges swing into the walls of a room. The zoom goes back on. A photograph of a family on a pavement develops small; the ISO number in the readout climbs from 160 to 10000 while the f-number beside it does not move; a second photograph develops large: a girl reading indoors. A chip reads "1 h 44 min later". |
| 70-77% | Hold. The plan is nearly dark. |
| 77-92% | The bag opens. Three faint rings appear on the floor, labelled "The same three places": where the studio lights stood. The two continuous lights come out first and are simply on. Three small flashes on stands travel out of the bag onto the three rings. They fire: key, fill, rim. The egg is lit exactly as it was in scene 01. |
| 92-100% | Hold. Under the stage the kicker rises: "Good equipment is the easy part. Knowing where to put the light is the rest." The pin releases into About. |

### 2.5 After the pin

`--gap-section` of Ink, then the seam back to Paper and the About section.

### 2.6 The two-cards drawing (gated)

Shown only when Jake has confirmed that he records every frame to both cards
(`run.flags.dual_card_confirmed`). Until then it is not rendered at all, and no "written
twice" sentence appears in this section.

Two lanes in columns 3-10, each a row of twelve small frame cells feeding card outlines.
Top lane, "One card": cells fill one card. Bottom lane, "Two cards": the same cells, each
landing on two cards. Halfway along, the first card in each lane is struck through. In the
top lane every cell empties to an outline. In the bottom lane nothing changes. One sentence
beneath. On entry the cells arrive left to right, then the strike draws, then the top lane
empties (time-based, 1.4s total, once). This was the one place in any concept where the
lay-reader judge said a guarantee was shown as a consequence, so it is kept, but it does
not ship on an unconfirmed claim.

---

## 3. The stage

One stage design, used by both pins.

### 3.1 Layout (scrub mode: 1100px and wider, 700px and taller, fine pointer)

Sticky, `100svh − --masthead-h`, on the 12-column grid. Three rows.

```
row 1  (auto)   index: 01 In the studio · 02 A wedding · 03 A family · 04 … · 05 …      Skip this scene
row 2  (1fr)    ┌──────── THE PLAN ────────┐   ┌──────── THE MAT ────────┐
                │ columns 1-6, aspect 6:5  │   │ columns 7-12, 3:2 box   │
                │                          │   │ photograph or egg       │
                └──────────────────────────┘   └─────────────────────────┘
row 3  (auto)   readout line, columns 1-6        tag · title · call · why, columns 7-12
```

- **Index** (row 1): five anchor links in label type; the current scene at `--ink`, the
  rest at `--ink-faint`. The same five appear in both pins; in pin A the last three are
  links forward, in pin B the first two are links back. At the inline end, a focusable
  "Skip this scene" link to the element after the current pin.
- **The plan** (columns 1-6): the floor seen from directly above. Subject toward the top,
  camera toward the bottom. Ground is `--paper-deep` (Ink value), with a faint 1-unit
  hairline grid. One line of label type under its bottom-left corner: "Seen from above.
  Angles of view are true; distances are not to scale." No scale bar. No metres anywhere.
- **The mat** (columns 7-12): a fixed 3:2 box in `--paper-deep` with a 1px `--rule` border.
  Every photograph for the pin is stacked inside it; landscape frames fill it, portrait
  frames are height-fitted and centred on the linen. Because the box never changes size,
  nothing below it moves. In a pair, the earlier frame sits as a "contact" at 26% scale in
  the mat's top-left corner while the later one fills the mat, so both are on screen at the
  hold.
- **Readout** (row 3, columns 1-6), one line, left to right: the lens-opening disc; the
  focal length in the serif at `--fs-lede`; then f-number, shutter, ISO and clock time in
  label type with tabular figures; then the elapsed chip when there is one. In plan scenes
  the readout shows the lens's short name only and no exposure numbers.
- **Text** (row 3, columns 7-12): the tag ("From the file" or "Plan, not a photograph") in
  label type, the scene title in label type, the **call** at `--fs-lede`, and one **why**
  sentence in `.body`. All keyframes' text blocks are stacked in one grid cell whose
  `min-block-size` comes from the tallest block in the taller locale, measured after fonts
  load.

Half the stage is the photograph. That is the answer to the judge who said the photographs
are the proof and the drawing is the explanation.

### 3.2 The cast

The plan is 120 by 100 units (6:5). One unit is the plan's inline size divided by 120. The
runtime caches that number on resize and writes pixel transforms. Positions below are in
these units, origin top-left.

Every actor is its own absolutely positioned HTML element holding a small inline `<svg>`
with a `<use>` of a symbol from one sprite sheet. This is deliberate: the current runtime
sets `transform` attributes on `<g>` inside one large SVG, which repaints the whole drawing
on the main thread each tick. Separate HTML elements are composited.

Glyphs are drawn in plan (top view), in the four tones and the `ln`/`cr` strokes. **They
must read as the object at a glance; that is the first acceptance test (section 8, step
2).** Drawing notes:

| Glyph | Size (units) | How it is drawn so it reads |
|---|---|---|
| Main camera body | 7 × 4.5 | Rounded body, deeper grip bulge on one side, viewfinder hump with a hot-shoe rectangle on top, a shutter-button dot. No logo. |
| Zoom lens (24-70) | 4.5 × 6 | Barrel with a ribbed zoom ring (four `cr` lines) and a petal hood. |
| Prime lens (85) | 4.5 × 3.6 | Shorter, same diameter, no hood petals, one ribbed ring. The difference in length from the zoom is what makes the swap visible. |
| Second camera | 5 × 3 body, 3.2 × 7 lens | Smaller, flat-topped body with the viewfinder at one end; a long thin lens. One glyph, body and lens together. |
| Tripod | 9 across | Three legs at 120°, a centre column dot. One tripod only (count is Unknown). |
| Light unit: stand | 8 across | Three thin legs, shorter than the tripod's, centre dot. |
| Light unit: strobe and softbox | 6 × 9 strobe-to-face | A short cylinder (the strobe head) with a tapering box opening to a 9-unit diffuser face. The face is a 0.8-unit bar that turns honey when lit. Four `cr` rod lines inside the taper. All three identical: sizes and shapes are Unknown, and no strip box is implied. |
| Light unit: battery flash | 2.2 × 3.4 | Small rectangular head on a short foot, a 2-unit face bar. Drawn at the same anchor as the strobe so one can grow where the other folds. |
| Mains cable | 1 × length | A straight hairline from the unit to the wall, with a plug dot at the wall end. Straight because it retracts with `scaleX` and curves cannot. |
| Continuous light | 7 × 1.4 | A flat bar with a row of dots along its face. Deliberately form-neutral: panel or tube is an open question. |
| Bag | 9 × 6 | Rounded rectangle, a flap line across the top third, two strap ends. The flap is its own element so it can rotate open. |
| Sitter | 3.2 across | Head circle over a shoulder ellipse, facing the camera. A plain person seen from above. |
| Guests | block | Two blocks of small dots in rows either side of an aisle. One element. |
| Arch | 10 across | Two post dots joined by a thick arc with small leaf ticks. |
| Street | 100 across | A hairline with small blocks along it; three of them are larger rounded rectangles (the trucks) placed where the 40mm view includes them and the 64mm view does not. |
| Egg (in the mat, not the plan) | 3:4 | Section 3.4. |

Environment elements that are plain CSS, not glyphs: the floor grid, two wall lines, the
back-wall line, the horizon line, the ambient wash (a paper-coloured rectangle over the
floor whose opacity stands for daylight), the sun disc, the light pools (radial gradients
in `--sun`), the view wedges, the sharp band, the three position rings, the corner ticks on
the mat.

**The bench.** In the studio keyframes, everything owned but not in use sits in one quiet
row along the bottom edge of the plan (y = 94) at 35% opacity: the bag, the two continuous
lights, the other lens, the second camera. It has no label. It exists so that nothing ever
pops into existence: an actor always arrives from somewhere the visitor can already see.
Outdoors the bench is gone and the bag is the home for everything not in use. (One judge
wanted the shelf cut and one wanted it reduced to a quiet row. It is the quiet row, because
"smooth" needs things to come from somewhere.)

Total: about 30 posed actors, about 50 DOM nodes. `will-change: transform, opacity` is set
on the stage's actors only while its pin is intersecting the viewport, and removed after.

### 3.3 Colour in the plan

- **Honey (`--sun`) means light.** Diffuser faces, flash faces, pools, the sun, the egg's
  highlights. Its opacity is how strong the light is drawn.
- **Walnut (`--accent`) means the decision.** The edges of the view wedge, the sharp band,
  the corner ticks on the mat, the lens-opening disc. Nothing else is walnut.
- Everything else is the four tones and `--ink` hairlines.

This replaces the old contract's "exactly one lit part per figure".

Tone fills inside symbols must be written as `fill: var(--tone-0)` and so on, never through
a selector with an ancestor such as `.run .t0`. Selectors match a `<use>`d symbol where it
is *defined*, not where it is used; custom properties inherit through the `<use>` host. Get
this wrong and every glyph renders black. Prove it on one glyph before drawing the rest.

### 3.4 The egg

Plan scenes have no photograph, and a drawn face is the likeliest thing in this section to
look amateur. So the mat shows an egg on a surface, in the four tones, labelled "Diagram".
It is stacked layers whose opacity follows the lights in the plan:

1. base: the egg in `--tone-1` with an `ln` outline, and a soft cast shadow;
2. shadow side: a `--tone-0` shape over the half away from the key;
3. key: a honey radial highlight on the key side;
4. fill: a `--tone-2` shape over the shadow side (it lifts the shadow, it does not remove it);
5. rim: a thin honey crescent on the far edge;
6. wall: a honey wash behind the egg (K2 only, when the third light turns to the wall).

K2 shows two eggs side by side from the same symbol. K7 shows one egg with exactly the same
layers at exactly the same opacities as K1. That identity is the point of the ending.

### 3.5 Three true things and one schematic thing

The plan is "not to scale" in distance, but three quantities in it are exact and one is
honestly approximate. The build computes all four; none is typed.

| Drawn thing | Value | Status |
|---|---|---|
| **View wedge angle** | `2·atan(w / 2f)`, with sensor width `w` = 36mm for the main camera and 23.5mm for the second. 24mm → 73.7°, 40mm → 48.5°, 50mm → 39.6°, 64mm → 31.4°, 85mm → 23.9°, 118mm on the second camera → 11.4°. | Exact, from EXIF focal length. |
| **Lens-opening disc** | Entrance pupil diameter = focal length ÷ f-number, drawn to one common scale (1mm = 1.03px, so 42.5mm is 44px). 24mm f/5 → 4.8mm; 40mm f/3.2 → 12.5mm; 64mm f/3.2 → 20mm; 85mm f/2 → 42.5mm; 54mm f/2.8 → 19.3mm; 50mm f/2.8 → 17.9mm. | Exact, from EXIF. |
| **Readout numbers** | Focal length, f-number, shutter (`1/round(1/exp)`), ISO, clock time. | Exact, from EXIF. |
| **Sharp band** | Depth of field from the standard formula with a 0.03mm circle of confusion and an *assumed* subject distance held in the pose table. Drawn as a band across the wedge; background actors inside the wedge beyond a thin band are drawn at 33% opacity. | Schematic. Labelled "In focus (approximate)". **Never printed as a number.** |

Plan scenes (K1, K2, K7) draw a wedge for the lens shown but print no exposure numbers, and
draw no sharp band.

---

## 4. Choreography

This is the part the owner cares about most. "Very smooth transition" is his phrase.
Smoothness here comes from five rules, and each is a thing to build, not a mood:

1. **One model for every change.** Every visible thing is a function of one number per pin.
2. **The scroll is smoothed before it is used.** Wheel steps never reach the screen.
3. **Nothing appears or disappears.** Things arrive from a place already on screen, grow
   out of the thing they replace, or fade while something else is moving.
4. **One group moves at a time**, in a fixed order: light off, then equipment, then
   camera, then light on, then the photograph answers.
5. **Only `transform` and `opacity` change.** No colour, clip-path, filter, stroke-dash or
   layout property is animated anywhere in this section.

### 4.1 The model

A build-time module holds one **pose table**: for each actor and each keyframe, a pose
`{x, y, r, sx, sy, o}` (position in plan units, rotation in degrees, scale, opacity) and,
for each transition, a **window** `[a, b]` inside that transition (fractions of it) during
which that actor moves. Outside its window an actor rests at the nearer keyframe's pose.

Keyframes: `K0` (the dark studio, before any light is on), `K1`, `K2`, `K3`, `K3b` (second
camera out), `K4a`, `K4b`, `K5`, `K6`, `K7`. Pin A runs K0 → K3b. Pin B runs K4a → K7.

For a pin at progress `p` (0 to 1):

1. Find the segment `p` is in (table in 4.3). A segment is a **hold** (everything at one
   keyframe) or a **move** between two keyframes, with local progress `u` in 0..1.
2. For each actor with window `[a, b]`: `t = clamp((u − a) / (b − a))`, `e = ease(t)`,
   pose = `lerp(from, to, e)`. Rotation takes the shortest arc. Focal length is
   interpolated in log space and the wedge's cross-axis scale is derived from it, so a zoom
   looks like a zoom ring turning and not like an angle tweening.
3. Aimed things are solved, not posed: a cable's rotation and length come from `atan2` and
   distance between its unit and its wall socket; a pool's rotation from its unit toward
   its target. They stay attached while their ends move.
4. Write `transform` and `opacity` to each element whose value changed by more than a
   threshold (0.01 unit, 0.1°, 0.004 opacity).

Scrolling backwards runs the same function with a smaller `p`. Nothing has to be undone.

**Easing.** Inside a window: power2 in-out, `t < .5 ? 2t² : 1 − (−2t + 2)² / 2`. No
overshoot, no bounce, anywhere. Time-based pieces (4.6) use the page's existing
`cubic-bezier(.22, 1, .36, 1)`.

### 4.2 Scroll mapping and the follower

Target progress: `p* = clamp(−trackRect.top / (trackRect.height − innerHeight))`, read in
the existing scroll handler.

Rendered progress chases it: each frame, `p += (p* − p) · (1 − exp(−dt / 120ms))`. The
existing single rAF loop is extended so a scrubber can report "still settling" and get
another frame; the loop sleeps again when `|p* − p| < 0.0001` for every scrubber. A mouse
wheel delivers scroll in steps of about 100px; without the follower each step is a visible
jump in every actor. With it, a step becomes about a third of a second of eased motion.
Trackpads and touch are already continuous and the follower is close to invisible on them.

No scroll snapping. No scroll-jacking. The page's own scroll position is never written.

### 4.3 Segment tables

**Pin A** (210svh of travel)

| `p` | Segment | Kind |
|---|---|---|
| 0.00-0.14 | K0 → K1 (lights come on) | move |
| 0.14-0.22 | K1 | hold, fires on entry |
| 0.22-0.40 | T1: K1 → K2 | move |
| 0.40-0.48 | K2 | hold, fires on entry |
| 0.48-0.80 | T2: K2 → K3, pack and leave | move |
| 0.80-0.84 | K3 | hold |
| 0.84-0.93 | T3: K3 → K3b, the second camera | move |
| 0.93-1.00 | K3b | hold |

**Pin B** (260svh of travel)

| `p` | Segment | Kind |
|---|---|---|
| 0.00-0.06 | K4a | hold |
| 0.06-0.22 | T4: K4a → K4b, the zoom | move |
| 0.22-0.30 | K4b | hold |
| 0.30-0.44 | T5: K4b → K5, the lens swap | move |
| 0.44-0.52 | K5 | hold |
| 0.52-0.70 | T6: K5 → K6, the light goes | move |
| 0.70-0.77 | K6 | hold |
| 0.77-0.92 | T7: K6 → K7, the bag opens | move |
| 0.92-1.00 | K7 | hold, fires on entry |

Every hold is at least 4% of its pin (8 to 21svh of scroll in which nothing moves), and the
first and last segments of each pin are holds or slow builds, so the stage is never
mid-move as it pins or releases.

### 4.4 Keyframe poses (principal actors)

Plan units, origin top-left, 120 × 100. `→` after a position is the heading. These are the
designed values; expect to tune them by a unit or two once drawn. Assumed subject distances
for the sharp band are noted in metres because the formula needs them; they are never shown.

| Actor | K1 | K2 | K3 / K3b | K4a / K4b | K5 | K6 | K7 |
|---|---|---|---|---|---|---|---|
| Walls (left, right) | x=24, x=96, closed | same | swung open 90°, 12% | off (0%) | hedges at x=50, x=70 | room, x=38, x=82 | same as K6 |
| Back wall | y=20 | y=20 | 0% (horizon at y=12 instead) | street at y=18 | 0% | y=22 | y=22 |
| Floor grid scale | 1 | 1 | 0.3 | 0.45 | 0.6 | 0.9 | 1 |
| Ambient wash | 0 | 0 | 0.10 | 0.14 | 0.10 | 0.03 | 0 |
| Sun disc | off-plan | off-plan | 0% (flat grey day) | (112, 30), 80% | (114, 44), 50% | off-plan | off-plan |
| Sitter A | (60, 42) | (56, 42) | (58, 33) under the arch | (60, 40), row of five with B and the family group | (60, 40) | (60, 40) | (60, 42) |
| Sitter B | under A, 0% | (64, 42) | (62, 33) | in the row | under A, 0% | 0% | 0% |
| Camera | (60, 74) ↑, on tripod | (60, 82) ↑, on tripod | (30, 78) → arch, handheld | (60, 80) ↑ | (60, 80) ↑ | (60, 62) ↑ | (60, 74) ↑, on tripod |
| Lens on camera | 85 | zoom | zoom | zoom | 85 | zoom | 85 |
| Wedge focal | 85 | 50 | 24 | 40 / 64 | 85 | 50 | 85 |
| Sharp band | none | none | whole wedge beyond the camera (12m) | deep (6m) / shallower (6m) | sliver (5m) | thin (2.5m) | none |
| Second camera | bench | bench | in bag / (33, 79), wedge 118 to the couple | in bag | in bag | in bag | in bag |
| Light 1 (key) | (50.5, 51.5) → sitter, strobe | (44, 54) → pair | footprint 10% → gone | — | — | — | (50.5, 51.5) → sitter, flash |
| Light 2 (fill) | (69, 61) → sitter, strobe | (49.5, 58) → pair, beside light 1 | footprint → gone | — | — | — | (69, 61) → sitter, flash |
| Light 3 (rim) | (71, 31) → sitter, strobe | (60, 29) → back wall | footprint → gone | — | — | — | (71, 31) → sitter, flash |
| Pool strength (key / fill / rim) | 0.90 / 0.35 / 0.60 | 0.80 / 0.80 / 0.50 on the wall | 0 | 0 | 0 | 0 | 0.90 / 0.35 / 0.60 |
| Continuous lights | bench | (36, 23), (84, 23), steady | in bag | in bag | in bag | in bag | (44, 26), (76, 26), steady |
| Bag | bench (30, 94) | bench | (26, 82), shut | (72, 84), shut | (72, 84), shut | (46, 70), shut | (40, 84), open |

The key, fill and rim positions at K7 are **the same numbers** as at K1. So are the pool
strengths and the egg. The camera, the sitter and the tripod are too. The only things that
differ between the first keyframe and the last are the heads on the stands and the absence
of cables. That is "positions are the constant, equipment is the variable", shown.

The pool strengths are drawing values for how bright each pool is painted. They are not
ratios, they are not printed, and no sentence on the page states a ratio.

### 4.5 The transitions, one by one

Windows are fractions of the transition. "Cause, then effect" from the existing
specification still holds: the plan changes first and the mat answers 0.012 of pin progress
later; the two never change in the same window.

**K0 → K1: the lights come on.** *What becomes what: darkness becomes three lights with
three jobs.*

| Window | What moves |
|---|---|
| 0.00-0.12 | Key: its diffuser face and pool rise to 15% (the modelling lamp: the light is seen before it is fired). |
| 0.12-0.30 | Key face and pool rise to full. The "Key" label fades in beside it. Then the egg's key layer. |
| 0.34-0.44, 0.44-0.60 | Fill: modelling glow, then on. Label. Then the egg's fill layer. |
| 0.64-0.74, 0.74-0.90 | Rim: modelling glow, then on. Label. Then the egg's rim crescent. |
| 0.90-1.00 | Settle. |

Nothing changes position. This is the only transition that is opacity alone, and it is
first on purpose: the visitor learns what a pool means before anything moves.

**T1, K1 → K2: the same three lights, a different job.** *The fill light becomes half of a
wider key. The rim becomes a background light. One sitter becomes two.*

| Window | What moves |
|---|---|
| 0.00-0.18 | Rim pool to 0. Key and fill pools down to the 15% modelling level. Egg layers follow. |
| 0.10-0.55 | Sitter B slides out from under sitter A; both spread to their marks. Camera and tripod roll straight back, (60, 74) to (60, 82). |
| 0.15-0.50 | **Lens exchange.** The 85mm slides off the front of the camera along the lens axis and travels to the bench, while the zoom leaves the bench and crosses it coming the other way, then slides onto the mount along the same axis. Two glyphs, two translates, opacity untouched: it is a physical swap, not a cross-fade. The wedge widens over the same window (85 → 50). |
| 0.25-0.75 | Light 2 crosses the floor to stand beside light 1; both turn to face the pair. Its cable swings and lengthens to follow, re-solved every frame. Light 1 shifts a little to make room. |
| 0.30-0.75 | Light 3 slides along the back of the room and rotates 180° to face the wall. This is a real continuous rotation; it is why the scene is drawn from above. |
| 0.45-0.80 | The two continuous lights leave the bench for the foot of the back wall. Their pools are on as soon as they stop, at a fixed level. |
| 0.78-1.00 | Strobe pools come back up: the two side-by-side pools overlap into one wide pool on the pair; the third lands on the wall. Labels re-seat: Key, Fill, and Rim's label fades out (it is not a rim any more). Then the egg redraws as two eggs with the wall layer. |

**T2, K2 → K3: pack and leave.** The hero. 32% of pin A, about 67svh of scroll. *A softbox
becomes a flash. A room becomes a lawn. A cable becomes nothing.*

| Window | What moves |
|---|---|
| 0.00-0.12 | Every pool to 0, strobes first, continuous lights last. Egg layers to base, then the mat's egg fades (its paper sheet comes down). Labels out. |
| 0.10-0.26 | The three cables retract into their units: `scaleX` 1 → 0 with the origin at the unit, one after another (0.10-0.20, 0.13-0.23, 0.16-0.26). The plug dots go last. |
| 0.20-0.44 | **Softbox into flash.** On each unit, at the same anchor: the softbox folds toward its strobe head (`scaleX` across the face 1 → 0.12, `scaleY` along its depth 1 → 0.5, opacity 1 → 0 over the last third of the window), while the battery-flash glyph grows from the same point (scale 0.4 → 1, opacity 0 → 1 over the first third). For the middle third both are visible: the big head is seen becoming the small one. Units staggered by 0.04. |
| 0.34-0.50 | The strobe heads and their stands do **not** leave. They drop to 10% opacity as footprints, and one label fades in over them: "Stays in the studio". The tripod: the camera lifts off it (translates 2 units toward the bottom edge) and the tripod drops to 10% with the others. |
| 0.40-0.66 | The bag slides from the bench to the camera's side. The three flashes and the two continuous lights travel into it on arcs (x eased ahead of y by offsetting the two windows 0.03), each shrinking to 0.3 as it arrives and reaching 0% only inside the bag's outline. The 85mm and the second camera go in the same way from the bench. The flap rotates shut (0.62-0.68). The bench row is now empty and fades. |
| 0.52-0.86 | **The room opens.** The two wall lines rotate outward 90° about their far ends and fade to 12%. The back wall fades as the horizon line draws (`scaleX` from centre) above it. The floor grid scales 1 → 0.3 about the camera, carrying the footprints and their label down into a small cluster that reaches 0% at 0.80: the studio is seen receding, with its lights still standing in it. The ambient wash rises to 0.10. |
| 0.60-0.90 | The arch fades in where the back wall was. The two sitters slide under it. Guest rows fade in back to front (`opacity`, three groups, staggered). |
| 0.66-0.94 | The camera travels to the back-left of the lawn along a curve (x and y on offset windows) and turns to face the arch. The wedge opens from 50mm to 24mm. The sharp band fades in across the whole wedge. |
| 0.94-1.00 | Settle. The readout rolls to the first file's values during 0.90-0.98. Then, in the K3 hold, the first real photograph develops. |

**T3, K3 → K3b: the second camera.** *One view becomes two.*

| Window | What moves |
|---|---|
| 0.00-0.20 | The first photograph begins to shrink toward the mat's corner (scale 1 → 0.26, translate to top-left), finishing at 0.55. |
| 0.10-0.45 | The bag's flap opens; the second camera slides out and settles beside the main one, turned toward the couple. Flap shuts. |
| 0.40-0.80 | The second wedge grows from the second camera along its own axis (`scaleY` 0 → 1 from the camera end) at 11.4°. The main wedge drops to 45% opacity but stays. The lens-opening disc gains a second, hollow ring for the second lens (21.1mm against the first's 4.8mm). |
| 0.70-1.00 | A second readout row fades in under the first, in label type: 118mm, f/5.6, and the second camera's name. No clock time, no interval: that camera's clock was on a different time zone. Then the second photograph develops in the mat. |

**T4, K4a → K4b: the zoom.** *A wide frame becomes its own centre.* The camera does not
move. This is the cleanest decision in the section because 64mm is very nearly a centre
crop of 40mm.

| Window | What moves |
|---|---|
| 0.00-0.25 | Four walnut corner ticks scale in on the first photograph (from 0.6 to 1, opacity 0 → 1), marking the region the second frame covers. The region is stored per pair as a rectangle in fractions of the frame; start from a centred rectangle 62.5% of the width (the ratio of the focal lengths) and fit it by eye. |
| 0.25-0.90 | In the plan: the wedge narrows from 40mm to 64mm, and the truck blocks on the street end up outside its edges. The sharp band thins. The lens-opening disc grows from 12.5mm to 20mm. The readout's focal number rolls 40 → 64; the f-number, shutter and ISO do not move, and their stillness is part of what is being shown. |
| 0.30-0.90 | In the mat: the second photograph starts exactly on the ticks (translate and scale to the rectangle), fades in over the first fifth of its window, and grows to fill the mat. The first photograph shrinks to the 26% contact in the corner over the same window. Both are on screen throughout. |
| 0.90-1.00 | Ticks fade. The elapsed chip ("34 seconds later") fades in beside the clock. |

**T5, K4b → K5: the lens swap.** *The zoom becomes the prime. A wide slice of sharpness
becomes a thin one.*

| Window | What moves |
|---|---|
| 0.00-0.15 | Both lawn photographs fade (sheet down). The elapsed chip fades. |
| 0.08-0.40 | Sitter B and the family group step out sideways and fade; sitter A stays. The street fades. The sun slides a little lower along the edge. |
| 0.20-0.60 | **Lens exchange with the bag.** Flap opens. The zoom slides off the mount along its axis and travels into the bag; the 85mm comes out past it and slides onto the mount. Flap shuts. |
| 0.30-0.75 | The two wall lines return from 0% as two long parallel hedges flanking the camera axis. The arch glyph fades in far up the path. |
| 0.45-0.90 | The wedge narrows (64 → 85). The sharp band collapses to a sliver at the sitter: the single most legible moment in the section, so nothing else moves during 0.60-0.90. The arch and the far ends of the hedges drop to 33%. The lens-opening disc swells from 20mm to 42.5mm. |
| 0.88-1.00 | Readout rolls to the file's values. Then the photograph develops. |

**T6, K5 → K6: the light goes.** *Daylight becomes a room. One number climbs; the one
beside it stays.*

| Window | What moves |
|---|---|
| 0.00-0.12 | The graduation photograph fades. |
| 0.08-0.40 | Lens exchange with the bag, the other way: 85mm in, zoom out and on. Wedge widens (85 → 54). |
| 0.12-0.30 | The first photograph of the pair (the pavement, 17:23) develops at full size. Readout: 54mm, f/2.8, ISO 160. Sharp band thin. |
| 0.30-0.75 | The sun disc slides off the plan and fades. The ambient wash falls 0.10 → 0.03. The hedges rotate and translate into the two side walls of a room; the back wall fades in; the grid scales up. The camera steps in. |
| 0.40-0.80 | In the readout the ISO strip rolls 160 → 10000 and the clock rolls 17:23 → 19:07. **The f-number cell does not move**, and a short walnut underline sits under it for the length of this window. The lens-opening disc barely changes (19.3mm → 17.9mm). |
| 0.55-0.90 | In the mat the first photograph shrinks to the contact corner. |
| 0.90-1.00 | The second photograph develops. The elapsed chip fades in. |

**T7, K6 → K7: the bag opens.** *The three places come back. Small lights take them.*

| Window | What moves |
|---|---|
| 0.00-0.12 | The pair of photographs fades. Readout empties to the lens name. |
| 0.05-0.40 | The room re-seats to the K1 geometry: sitter to (60, 42); lens exchange (zoom into the bag, 85mm on); the tripod comes out of the bag growing from 0.3 and the camera settles onto it at (60, 74). |
| 0.20-0.40 | **Three rings** fade in on the floor at the K1 key, fill and rim positions, each the size of a stand's footprint, hairline, 40% opacity. The label "The same three places" fades in. |
| 0.30-0.55 | Flap opens. The two continuous lights come out first and go to the back of the room. Their pools come on as they stop, steady. |
| 0.40-0.85 | The three flashes leave the bag on arcs, growing 0.3 → 1, each with its stand unfolding beneath it (scale 0.5 → 1), and land on the three rings in the order key, fill, rim (windows 0.40-0.62, 0.50-0.72, 0.60-0.85). Each turns to face the sitter as it lands. The rings fade as they are covered. |
| 0.85-1.00 | Labels Key, Fill, Rim fade in. No pools yet: a flash has no modelling lamp, and that difference from scene 01 is shown by its absence. |

Then the K7 hold fires (4.6): the three pools come up in order and the egg is lit, layer by
layer, to the same state as K1.

### 4.6 The three time-based pieces

Everything above is scrubbed. Three small things are not, because they are events and not
positions. Each runs once when its hold is entered going forward, never on the way back,
and each ends in the state the scrub would show anyway.

- **Fire** (K1, K2, K7): on entering the hold, the strobe or flash pools pulse to 100% and
  settle to their drawn strength over 240ms. Continuous-light pools do not pulse. The
  difference between a flash and a light that is simply on is shown without a word. At K7
  the three fire in sequence, 180ms apart.
- **Develop**: a photograph's reveal is the page's existing treatment, a sheet in the
  stock's `--paper` colour lifting off an already-opaque image, 0.9s. In scrub mode the
  sheet's opacity is tied to progress across a window 0.012 after the plan stops, so it
  reverses cleanly; it is listed here because in step and static modes it is time-based.
- **Kicker**: at `p ≥ 0.95` of pin B the closing line rises by line mask, once.

### 4.7 The readout strips

Each of focal length, f-number, shutter, ISO and clock is a vertical strip of that cell's
values in keyframe order, inside an `overflow: hidden` mask one line tall. A change of
value is a `translateY` of the strip, driven by the same pose function. Where consecutive
keyframes share a value (f/3.2 at K4a and K4b; f/2.8 at both ends of T6) the strip has one
entry for both and does not move. Tabular figures, so nothing shifts sideways.

### 4.8 Step mode (phones, tablets, coarse pointers, short windows wider than they are tall)

Motion allowed, but the scrub gate not met. Same pose table, same function, no scrub:

- The plan is sticky at the top of the viewport, 42svh tall, full width.
- Under it, one **card** per keyframe scrolls in normal flow: the photograph or egg at full
  width, the readout line, the tag, the call and the why. Minimum height 62svh, so one card
  is in view at a time. On a phone the photograph is the largest thing on the screen.
- An IntersectionObserver on the cards sets the target keyframe when a card crosses 55% of
  the viewport height. The runtime tweens `p` to that keyframe's hold over 900ms with
  power2 in-out, running the whole transition between them, pack-and-leave included.
- Because nothing is tied to scroll position, the mobile address bar cannot desync it.
- Pairs (K3/K3b, K4a/K4b, K6) are one card showing both photographs stacked, earlier above
  later, each with its capture line. The corner ticks are drawn on the first.

Step mode's plan is the same 6:5 drawing at a smaller size. Role labels drop to the label
size floor; if Key and Fill collide at 375px the pose table's per-keyframe label offset is
the fix, not a general de-collision pass.

---

## 5. Every piece of research that reaches the screen

All EXIF values below were re-read from `docs/assets/exif-raw.json` while writing this
document, and the photographs were looked at (400px derivatives). The file has 38 rows; one
is the stock silhouette with no EXIF, so the count of frames with data is 37.

### 5.1 The frames used in the run

| Slot | Frame (category / slug) | Body, lens | Focal | f | Shutter | ISO | Clock | What is in it |
|---|---|---|---|---|---|---|---|---|
| K3 | wedding / lu-joe84 | Canon EOS R5, RF 24-70mm F2.8 | 24mm | 5.0 | 1/400 | 200 | 11:53:24 | A ceremony on a lawn above the sea, from behind the seated guests |
| K3b | wedding / lu-joe83 | ILCE-6300, 18-300mm (B061) | 118mm | 5.6 | 1/250 | 160 | *not shown* | The groom laughing under the arch, the bride's back to the camera |
| K4a | family / 7n1a7903 | R5, 24-70 | 40mm | 3.2 | 1/200 | 100 | 17:51:48 | Five people full length on a lawn; a street and parked trucks behind |
| K4b | family / 7n1a7915 | R5, 24-70 | 64mm | 3.2 | 1/200 | 100 | 17:52:22 | The same five, closer; the trucks are out of the frame |
| K5 | graduation / 7n1a7717 | R5, RF 85mm F2 Macro | 85mm | 2.0 | 1/800 | 100 | 17:04:21 | A graduate walking down an ivy-covered path, soft behind her |
| K6 (first) | family / 20250101-6 | R5, 24-70 | 54mm | 2.8 | 1/250 | 160 | 17:23:23 | A family walking along a pavement in low sun |
| K6 (second) | family / 20250101-50 | R5, 24-70 | 50mm | 2.8 | 1/160 | 10000 | 19:07:17 | A girl indoors, reading, a red cup in her hand |

Derived, by arithmetic on those rows and nothing else:

- K4a to K4b: 34 seconds; same f-number, shutter and ISO; only the focal length changed.
- K6: 1 hour 43 minutes 54 seconds, printed as "1 h 44 min"; the f-number is the same and
  the ISO is 62.5 times higher.
- K3 and K3b carry no interval. The second camera's clock reads 02:17 on the following day,
  so it was set to another time zone. The page says "same ceremony" and no more.

Select frames by category **and** slug. `7n1a8230` exists in both family and graduation.

The two wedding slugs contain the couple's names. They already appear in image URLs on the
live site; they must never be printed as visible text or used in a caption.

### 5.2 Facts, their source, and the confidence check

| On screen | Exact fact | Source | Inventory confidence | Named? |
|---|---|---|---|---|
| Main camera name, in the readout and kit line | Canon EOS R5 | EXIF, 33 frames | Confirmed | Yes |
| Second Canon body, kit line only | Canon EOS R6 Mark II | Jake's transcript ("R6 II") | Stated; absent from EXIF; open question 8 | Yes, behind `gear.r6ii` being listed; never drawn in a scene, never given a frame |
| Zoom name | RF 24-70mm F2.8 L IS USM | EXIF, 26 frames | Confirmed | Yes |
| Prime name | RF 85mm F2 Macro IS STM | EXIF, 7 frames | Confirmed | Yes |
| The 85 is used wide open | All 7 frames are f/2.0 to f/2.5 | EXIF | Confirmed | — |
| Long zoom, ruler and kit line | "70-200mm f/2.8", generic wording, outline bar, "not used in these frames" | Transcript; only one such Canon product | **Derived**; absent from EXIF; open question 9 | Generic description only. The `RF` model name in `shared.json` is **not** printed until Jake confirms it. |
| The two zooms meet with no gap | 24-70 and 70-200, both constant f/2.8 | Inventory section 2 | Follows from the two items above | — |
| Second camera name | Sony a6300 | EXIF `ILCE-6300`, 4 frames | Confirmed | Yes |
| Second camera's lens | 18-300mm; full label "Tamron 18-300mm F3.5-6.3" in the kit line only | EXIF `B061`, Tamron's model code | Confirmed | Short form "18-300mm" in scenes; full label once, in the kit line |
| Furthest frame | 277mm | EXIF, wedding / dsc04309 | Confirmed | — |
| Frame counts on the ruler | 26 / 7 / 4 of 37 | EXIF | Confirmed | — |
| Two card slots | R5: one CFexpress Type B, one SD UHS-II | Canon specification, in the R5 dossier | Hardware fact | Printed as "Two card slots". **Not** printed for the a6300, which has one. |
| Every frame written to both cards | — | Not established. It is a camera setting, not a property of having two slots. | **Unconfirmed** | Gated by `run.flags.dual_card_confirmed`, default false |
| Three mains strobes with modelling lamps | "三盏影棚级别的那种闪光灯，是需要供电的" | Transcript; modelling lamp from the strobe dossier as a property of the class | Stated, brand **Unknown** | Described by function. Never named. All three drawn identical. |
| Three softboxes | "三套柔光箱" | Transcript | Stated; sizes and shapes **Unknown** | Three identical generic boxes. No strip box. |
| Three battery flashes | "三盏专业的闪光灯" | Transcript | Stated, brand **Unknown** | Described by function. Never named. |
| Two continuous lights, colour adjustable | "两盏长亮灯，可以调成各式各样的色彩…还有不同的色温" | Transcript | Stated, brand and form **Unknown** | Form-neutral bar. Never named. |
| A tripod | "三脚架" | Transcript | Stated; count, brand, head **Unknown** | One, generic. |
| A bag | — | Existing approved copy ("what fits in a bag") | Not an inventory item | Generic. |
| Lightroom Classic | EXIF software string on 27 frames | EXIF | Confirmed | Yes, kit line |
| PixCake | "像素蛋糕" | Transcript | Stated; how much it is used is open question 7 | Yes, kit line, second and quieter |

Not drawn and not mentioned, because none is in the inventory: a backdrop or seamless, a
flash trigger, a reflector, an umbrella, a light meter, a laptop. Light 3 in K2 turns to
the studio's back **wall**, not to a backdrop.

### 5.3 What is a statement about Jake's practice, and is therefore tagged "Plan"

EXIF records no lighting. Three keyframes describe what the kit allows, not how a named job
was lit:

- **K1**: three strobes as key, fill and rim on one sitter.
- **K2**: key and fill side by side on two people, the third on the wall, two continuous
  lights on the wall.
- **K7**: three battery flashes in the K1 positions, two continuous lights behind.

Each carries the tag "Plan, not a photograph", shows an egg and never a photograph, prints
no exposure number, and is written in the language of what the equipment does. None of
their sentences says "I lit this job this way". They still need Jake to read them
(section 10).

Three plan details in the *field* scenes are also unverified and are implicit claims:

- K3 and K4 draw no added light. Whether a flash was used at that ceremony or on that lawn
  is not in the EXIF extract (it has no Flash tag). No sentence says "no flash" or "natural
  light". The bag is simply shut.
- K4 draws the camera standing still between the two frames. EXIF proves the focal lengths
  and the 34 seconds, not that he did not also step forward.
- K3b draws the second camera beside the first. The two photographs are consistent with
  that (both from the bride's side, behind the guests) but do not prove it.

---

## 6. Without motion: the plates edition

The static version is **the base HTML**. It is what the build writes, what a crawler reads,
what a visitor without JavaScript gets, what `prefers-reduced-motion` gets, and what the
motion toggle switches to. The animated stage is an enhancement applied over the same DOM
by adding one class. It is not a second copy that can drift.

### 6.1 One DOM, three layouts

The markup inside `#light` is an ordered list of five scene articles with the interlude
between the second and third. Each article holds its keyframes; each keyframe holds its
static plan (an inline SVG of `<use>` elements, composed by the build from the pose table
at that keyframe), its photograph or egg, its readout as plain text, and its sentences.

| Mode | When | What CSS does |
|---|---|---|
| **Plates** (default) | No JS; or reduced motion by media query or toggle; or viewport under 600px tall | Nothing is sticky. Articles are ordinary blocks in order. Section 6.2. |
| **Scrub** | JS, motion allowed, and the existing `mqFine` gate (≥1100 wide, ≥700 tall, hover, fine pointer). JS adds `.run--scrub`. | The track gets its height; the stage is sticky; articles' photographs and text are placed into the mat cell and text cell and stacked; the per-keyframe static plans are `display: none`; the live plan is shown. |
| **Step** | JS, motion allowed, gate not met. JS adds `.run--step`. | The live plan is sticky at the top; articles become cards beneath it; static plans hidden. Section 4.8. |

The live plan's markup is emitted by the build too (about 6KB), `hidden` by default, and
`aria-hidden="true"` always. Screen readers get the articles, in reading order, in every
mode. The pose table is emitted once as `<script type="application/json">`.

The motion toggle already reloads the page, so no teardown is needed: on load, `reduced()`
is true and neither class is added.

### 6.2 What the plates edition shows

It is not "animations off". It is a five-plate proof book, and the things the motion said
are said by drawing both ends of each change on one plan.

For every keyframe, on the grid: the static plan in columns 1-6, the photograph or egg in
columns 7-12 at full developed opacity, then the tag, the readout as a line of text, the
call and the why. Under 900px these stack: photograph first, then plan, then text.

How each change survives without movement:

| Change | In the plates edition |
|---|---|
| Lights coming on (K1) | All three on at drawn strength, labelled. The egg fully lit. Beside the egg, a strip of three small eggs: key only; key and fill; key, fill and rim. Same symbol, different layer opacities, so the strip costs almost nothing. |
| The rearrangement (K1 → K2) | K2's plan draws each light at its new position at full weight and at its K1 position as a 25% ghost, joined by a hairline. Same for the camera. |
| Pack and leave (K2 → K3) | Drawn as its own small plan between scenes 01 and 02, half width: the three strobes as footprints with the label "Stays in the studio"; three flashes and two continuous lights in a row beside an open bag; the walls open. One still frame from the middle of the transition, composed by the build from the same pose function at `u = 0.5`. |
| The second camera (K3 → K3b) | One plan with both wedges. Both photographs side by side, each with its capture line. |
| The zoom (K4a → K4b) | One plan with the 64mm wedge solid and the 40mm wedge as a ghost outline around it; the trucks visibly between the two. Both photographs side by side, the corner ticks drawn on the first. The readout prints both focal lengths with a hairline arrow between, and "34 seconds later". Two opening discs side by side at their true relative sizes. |
| The lens swap (→ K5) | The 85mm on the camera; the zoom drawn beside the bag. Sharp band drawn. Two opening discs: 20mm and 42.5mm. |
| The light going (→ K6) | One plan of the room with the sun and the hedges as ghosts. Both photographs side by side. The readout prints `ISO 160 → ISO 10000` with `f/2.8` once, underlined, and "1 h 44 min later". |
| The bag opening (→ K7) | The three rings drawn under the three flashes with the label "The same three places". Egg fully lit. K1's plan is repeated beside it at half size, so the two can be compared without scrolling back. |

The interlude is identical in all three modes except that its dots and bars are simply
present. The kicker is simply present.

Hidden initial states exist only under `.js` and only inside `.run--scrub` or `.run--step`,
so a script failure after the class is added is the one case that could hide content; the
class is therefore added as the last line of `wireRun`, after the first frame has been
written.

---

## 7. The portfolio: "Spreads"

`#plates` keeps its id and its place. Its layout is replaced.

### 7.1 What is wrong now

Measured against `src/page.mjs` and the image manifest:

1. Every one of the 37 portfolio frames is exactly 3:2 or 2:3 (manifest aspects 1.499,
   1.500 and 0.667; re-checked). The current rule ignores this. Portraits get 4 columns and
   landscapes 9, so a landscape is about five times the area of a portrait for no reason.
2. Each figure is its own grid row. Portraits alternate columns 3-6 and 8-11 but never
   share a row, so every portrait has empty columns beside it. That is the dead area and
   the ragged left edge.
3. `slice(0, 4)` takes alphabetical filename order. Graduation shows four near-identical
   portraits of one sitter stacked in a tall zig-zag; wedding and family show whatever
   sorts first.
4. Row gap is a flat `--s-8` between images of unrelated heights. There is no unit larger
   than one image and smaller than a chapter.
5. The category label is 12px in the margin on the first row only. Nothing else separates
   graduation from wedding. The owner asked for visual separation between categories.
6. `sizes="(max-width:899px) 100vw, 40vw"` is wrong for both orientations.
7. `alt` is empty on every photograph.

The earlier specification's "pairs are offset by 16svh" is dropped on purpose. With only
two aspect ratios, offsets produce exactly the raggedness the owner objected to.

### 7.2 The one rule

The section is three **chapters**. A chapter is a short stack of **spreads**. A spread is
one row of plates that **share one exact height and fill all 12 columns flush on both
edges**.

Because the set is only 3:2 and 2:3, a landscape in a spread is always exactly 2.25 times
the width of a portrait beside it. No cropping and no JavaScript: the spread is
`display: flex; gap: var(--gutter)`, each figure gets `flex: <aspect> 1 0` with the aspect
from the manifest, and `.ph` keeps its `aspect-ratio`. Row height is
(width − gaps) ÷ (sum of aspects).

Spreads span grid columns 1-12. Plates are wider than the text block, as in a plate book;
text keeps the existing label-in-1-2, content-from-3 axis.

### 7.3 Allowed recipes

`P` is a portrait, `L` a landscape, `S` the sum of aspects. Heights are for a 1440px window
(content width 1296, gutter 28.8).

| Recipe | S | Height | Use |
|---|---|---|---|
| P P P | 2.00 | 619px | |
| Mosaic: P-big, 2×2 P, P-big (six portraits) | 2.00 | 619px | graduation |
| L P or P L | 2.17 | 585px | the workhorse |
| P P P P | 2.67 | 454px | |
| P P L or L P P | 2.83 | 427px | |
| L L | 3.00 | 422px | |
| L L L | 4.50 | 275px | "strip"; only as a chapter's last spread |
| L alone | 1.50 | capped | only as an opener |

Not allowed: a lone portrait, P P alone, anything with S above 4.5. **The build fails on a
disallowed recipe**, in keeping with the repository's other gates. Main rows therefore land
between a third and a half of the width in height: large, medium and small are three
deliberate sizes.

Height cap: `.spread { max-inline-size: calc(82svh * var(--sum)); margin-inline: auto }`,
with `--sum` written inline by the build. At 1440×800 and 1920×1080 it never bites; on a
short window the spread narrows and centres so a plate is always visible whole.

Mosaic: on a 12-column grid inside the spread, the two big plates span 4 columns and 2
rows; the four small plates span 2 columns each; row gap `--s-5`. The small plates set the
row height through `aspect-ratio`; the big plates stretch to it with `block-size: 100%;
object-fit: cover` (a crop under 2%, invisible).

### 7.4 Chapter head

Directly above its plates, full width, never in the margin:

- a 1px `--rule` hairline across columns 1-12;
- `--s-5` below it, one baseline-aligned row: the chapter numeral (I, II, III) in label
  type in columns 1-2; the chapter title as an `h3` at `--fs-h2` in columns 3-8, from the
  existing `services.<cat>.title`; the existing `services.<cat>.line` at `--fs-voice`,
  `--ink-soft`, end-aligned in columns 9-12;
- `--s-7` from head to first spread.

No new copy is needed for the heads. Portraits and Bridal have no frames, so they get no
chapter. Never render an empty one.

The numerals number the portfolio's own chapters. The portfolio designer intended them to
match numerals in the Services section, but Services prints none, and Family is the fourth
service there, not the third. They are chapter numbers and nothing more.

### 7.5 Rhythm

Three intervals and no others:

- inside a spread: `--gutter`;
- between spreads of a chapter: `--s-7` below the caption line;
- between chapters: `--s-10`, then the hairline. Section headline to first chapter: `--s-9`.

Caption under each plate: the plate number only, in label type, `--s-3` below the image,
start-aligned: "Pl. 7" / "图 7", numbered continuously, so a client can write "like plate
12" in an enquiry.

Section head: unchanged eyebrow and `h2`. Under it at columns 3-12, one label line of three
anchor links to `#plates-graduation`, `#plates-wedding`, `#plates-family`, from the
existing service titles.

How the eye moves: L P then P L mirror each other, so the landscape swaps sides and the eye
makes one soft S down the chapter while both page edges stay straight. Each chapter steps
down in scale and the hairline resets it.

### 7.6 Provisional sequence

Lives in one data file, `src/plates.mjs`, so the owner's deferred final selection is a data
edit and not a layout change.

**A frame appears once on the page.** The Proof section and the run both use portfolio
frames as evidence, and the portfolio designer's sequence repeated four of them. This
sequence removes those repeats. The build checks it, with one allowlisted exception.

- **I Graduation** (6 frames, all portrait, one sitter, one afternoon). Mosaic. Big left
  `7n1a7717` (ivy walk, full length); centre `7n1a8052`, `7n1a8092`, `7n1a8789`,
  `7n1a8850`; big right `7n1a8230` (arcade). The two arcade frames are kept apart.
  `7n1a7717` is also K5 in the run. Graduation has six frames and the mosaic needs six, so
  this is the one allowed repeat.
- **II Wedding** (7 used of 13):
  1. L P: `7n1a1764` + `7n1a1744` (garden bench; the same couple, seated)
  2. P L: `7n1a1909` + `dsc04171` (staircase; the family on the steps)
  3. L L L strip: `lu-joe24`, `lu-joe32`, `lu-joe57`
  Used elsewhere and so left out here: `7n1a2345`, `7n1a2352` (the Proof), `lu-joe84`,
  `lu-joe83` (the run). Left out as weak or spare: `dsc04125` (ISO 3200), `dsc04309`.
- **III Family** (8 used of 18):
  1. L P: `7n1a8230` + `7n1a7987` (the lake; mother and daughter)
  2. P P P P: `7n1a0722`, `7n1a0737`, `7n1a6857`, `7n1a7444` (toddler pair, newborn pair)
  3. P L: `7n1a8558` + `7n1a8355` (dusk lift; the hat at 85mm f/2)
  Used in the run and so left out: `7n1a7903`, `7n1a7915`, `20250101-6`, `20250101-50`.

21 plates. After the last chapter: a closing hairline, then `portfolio.pending` in label
type at columns 3-8.

The earlier specification's wedding "reliability passage" (three plates "from one wedding"
at 24, 118 and 277mm) is **withdrawn**. The 24mm and 118mm frames are one ceremony. The
277mm frame is, by filename series and by what is in it, a different couple. The honest
pair now lives in the run as K3 and K3b, and 277mm appears on the ruler as "furthest".

### 7.7 Responsive

The grid switches to 4 columns at 899px, but stacking plates there would make a full-width
portrait over 1000px tall on a tablet, so plates switch later.

- **600px and up**: spreads stay as flex rows. Below 900px the chapter head puts numeral
  and title on one line and the service line on the next, both from column 1.
- **Under 600px**: `.spread { flex-wrap: wrap }` and every edge stays flush. A landscape is
  alone at full width. A portrait paired with a landscape goes full width beside it in
  source order. Portraits that sit together on desktop go two-up: P P P P becomes 2×2; the
  mosaic becomes big, 2×2, big. L L and L L L stack. The build writes
  `data-phone="full|half"` per plate. The 82svh cap is off. Intervals: `--s-4` between
  stacked plates of one spread, `--s-6` between spreads, `--s-9` between chapters.

`sizes` per plate: under 600px, `100vw` or `50vw`; otherwise
`min(share × 90vw, share × 1408px)` where share = aspect ÷ sum. Drop the 2400w candidate
for any plate narrower than half the row.

### 7.8 Motion

Nothing moves position. No pin, parallax, offset, carousel, lightbox or hover zoom.

- Plates: the existing develop, once, with `transition-delay: calc(var(--i) * 90ms)` where
  `--i` is the plate's index in its spread, so a row develops left to right in under half a
  second.
- Chapter hairline: `scaleX(0)` to 1 from the inline-start edge, 0.9s, on entry, through
  the existing reveal observer. Hidden state gated on `.js`. Added to both reduced-motion
  rules.
- Chapter title: existing `data-rise`.

Reduced motion and no-JS: the same layout with everything visible. "Smooth" here is the
absence of jumps: explicit aspect-ratio boxes with LQIP give zero layout shift.

### 7.9 CSS and template changes

- `.spread`: `display: flex; gap: var(--gutter); grid-column: 1/-1;` plus the cap. Figures
  inside: `flex: var(--a) 1 0; min-inline-size: 0; margin: 0`.
- `.spread + .spread { margin-block-start: var(--s-7) }`.
- `.spread--mosaic`, `.is-big`, as in 7.3.
- `.chapter`, `.chapter__rule`, `.chapter__head`, `.plate-cap`, as in 7.4 and 7.5.
- `.develop::after` gains the delay on the `is-developed` state.
- Under 600px: the wrap rules in 7.7.
- `src/page.mjs`: replace the `byCat().slice(0, 4)` loop with spreads read from
  `src/plates.mjs`; write `--sum`, `--a`, `--i` and `data-phone` inline; compute `sizes`
  per plate; number plates continuously; pass a real `alt`.
- Cost: 21 photographs instead of 12, all lazy with LQIP. About +14KB of HTML uncompressed
  per locale (estimate). No new JavaScript.

---

## 8. How to build it

### 8.1 Files

New, build-time (`src/scenes/`, never shipped):

| File | Holds |
|---|---|
| `CONTRACT.md` | The rules in section 1, rewritten for flat glyphs. |
| `glyphs.mjs` | One exported function per glyph returning symbol children. No text, no colour literals. |
| `frames.mjs` | The slot table in 5.1 (category, slug, crop rectangle for the K4 pair) and a reader that joins each slot to its row in `docs/assets/exif-raw.json` by source path and formats focal, f-number, shutter, ISO, clock, and the elapsed time between two rows. **This is the only place capture numbers come from.** |
| `run.mjs` | The cast, the pose table, the windows, the segment tables, `poseAt(pin, p)`, and two renderers that both call it: the live stage markup and the static plan for any keyframe. Also emits the pose JSON for the runtime. |
| `ruler.mjs` | The interlude's ruler from all 37 EXIF rows. |
| `src/plates.mjs` | The portfolio sequence (7.6) and the recipe check. |

Changed: `src/page.mjs` (sections 5 to 8 of the template), `src/build.mjs` (drop
`loadFigures`, add the gates below), `src/app.js` (`wireRun` replaces `wireFigures` and
`wireLightScene`; the rAF loop learns "still settling"), `src/styles/base.css`,
`content/*.json`, `CLAUDE.md` section 3.

`poseAt` exists twice: once in `run.mjs` for the static plans and once in `app.js` for the
runtime. They must agree. Keep the function under 60 lines, keep it free of DOM and of
imports, and have the build fail if the text of the function in `app.js` (between two
marker comments) is not byte-identical to the one in `run.mjs`.

### 8.2 Build gates to add

Each fails the build with the key or file named.

1. **Capture numbers.** Every `{placeholder}` in a `run.*` string resolves from
   `frames.mjs`. No `run.*` string in either locale may contain a typed focal length,
   f-number or ISO value. The four lens names (`24-70mm`, `70-200mm`, `85mm`, `18-300mm`)
   and the constant-aperture wording on the ruler's bar labels are the allowlist: they name
   lenses, not exposures.
2. **Brand denylist.** Neither locale file may contain the name of a lighting, modifier or
   support brand, in Latin or Chinese. Seed list: Godox 神牛, Profoto 保富图, Elinchrom
   爱玲珑, Broncolor 布朗, Neewer 纽尔, Aputure 爱图仕, Nanlite 南光, Yongnuo 永诺,
   Manfrotto 曼富图, Gitzo 捷信, Benro 百诺, Sirui 思锐, Speedlite. Camera and lens names
   may appear only in `content/shared.json`.
3. **Derived names.** A `gear.*` entry whose confidence is `derived` may be printed only
   through its generic description key, never its `label`.
4. **Flags.** `run.flags.dual_card_confirmed`, `run.flags.r6ii_listed`,
   `run.flags.long_zoom_listed`, `run.flags.pixcake_listed` live in `content/shared.json`.
   The build prints their state on every run so nobody ships a flag by accident.
5. **One frame, one place.** No (category, slug) is rendered twice on the page, except
   those in an explicit allowlist (today: graduation / 7n1a7717).
6. **Spread recipes** (7.3).
7. **No SVG text.** The built HTML contains no `<text>` or `<title>` inside any `<svg>`.
8. **Weight.** Fail if a built locale page exceeds 120KB uncompressed. Today's is 608KB.

### 8.3 Order of work

Trap 6 applies to `run.mjs` and `glyphs.mjs`: write a skeleton that loads, then one glyph
or one actor per edit, loading the module every few edits. Do not emit either file in one
write.

**Step 0. Record the brief.** Append the owner's message verbatim to `docs/brief/raw/`
before anything else, as `CLAUDE.md` requires.

**Step 1. Delete.** Remove the two sections, the three figure modules, the helper, the
runtime wirings and the CSS in section 1. Remove the content keys after re-reading the
trap-10 table. The build should pass with `#light` holding only its head. Commit. The page
is now about 35KB and has no equipment section; that is a valid intermediate state.

**Step 2. The glyph sheet, and stop.** `glyphs.mjs`, the sprite, the tone custom
properties, and a throwaway page that shows every glyph at plan size on the Ink stock with
K1 composed statically beside it. **This is the first acceptance test: someone who has not
read this document should be able to point at the camera, a softbox, a flash and a person
without being told.** If they cannot, redraw before going further. Every later step
inherits this drawing, and "this is just a diagram" is the failure this whole document
exists to avoid. Show it to the owner.

**Step 3. The plates edition.** `frames.mjs`, `run.mjs` with all ten keyframe poses and
the static renderer, the article markup, the mat, the egg, the readout as text, all copy in
both locales, `tools/build-fonts.py` re-run. No runtime code. At the end of this step the
section is complete, correct and shippable for every visitor without motion. Commit and
push.

**Step 4. The engine, on one transition.** `wireRun`, the follower, `poseAt`, scrub mode
for pin A from K0 to K2 only. Check it in Safari on a mid-range laptop before building
anything else. If it stutters: fewer simultaneous movers first, then `will-change` scoped
tighter, then merging static environment elements into one layer.

**Step 5. Pack and leave.** T2 on its own. It is the hero and has the most windows.

**Step 6. The rest of pin A, then pin B.** T3, then T4 through T7, then the fire pulse and
the kicker.

**Step 7. Step mode.** The card layout and the observer.

**Step 8. Verification.** Section 8.4.

**What can run in parallel without touching the same files:**

- **Track P, the portfolio** (`src/plates.mjs`, the `#plates` block of `page.mjs`, new
  `.spread`/`.chapter` CSS, `portfolio.*` keys). Independent of everything else from
  step 1 onward. One conflict to manage: both tracks add keys to `content/*.json` and both
  need `tools/build-fonts.py` re-run. Land track P's content first, or have one person own
  the two JSON files.
- **Track R, the interlude** (`ruler.mjs`, the kit line, the cards drawing). Independent of
  the engine; needs only `frames.mjs` from step 3.
- **Track C, the Chinese copy.** A native reader reviews section 9 against the house voice
  while steps 2 and 3 are in progress.
- Steps 4 to 7 are one person's work, in order. Do not split the engine.

Per the owner's instruction for this round: implementation on Opus 5.5, planning on Fable
5.2, and no Sonnet, including for the verification in step 8.

### 8.4 How to verify

Trap 1 will recur here: a screenshot of a scrubbed stage taken mid-transition looks broken
and is not. So:

- `wireRun` exposes a debug hook (`?run=A:0.62` in the URL sets pin A's rendered progress
  to 0.62 and freezes it). Verify by setting exact values and reading computed transforms
  from the DOM, at every segment boundary in 4.3 and at the middle of every move.
- At each hold, the live plan's transforms must equal the static plan's for that keyframe
  to within 0.5px. This is the check that the two renderers agree.
- K1 and K7: the three light positions, the three pool opacities and the six egg layer
  opacities must be numerically equal. That equality is the ending.
- Both locales at 375, 768, 1100, 1440 and 1920 wide, and 1440×700: no overflow, no text
  block taller than its reserved cell.
- Reduced motion and no-JS: every sentence and every photograph present; nothing sticky.
- Report the measured page weight; the numbers in section 10.1 are estimates.

---

## 9. Content keys

Both locale files get the same key set in the same commit. Numbers that come from a
photograph are placeholders in braces, filled by the build from `frames.mjs`: `{f1}` and
`{f2}` are the focal lengths of a slot's first and second frame, `{n1}` the f-number,
`{iso1}` and `{iso2}` the ISO values. Rendered English is shown in the notes where it helps.

The Chinese was written as Chinese, not translated, and each line was read for a second
meaning. The owner rejected 拍人 because it reads as "hitting people"; nothing below uses
拍人, 打人, or 拍 with a bare person as its object. Where 打 appears it is 打背景墙 (to
light the wall), which is ordinary studio speech. **A native reader still has to pass
these before they ship** (track C).

Equipment names never appear in the locale files. They come from `content/shared.json` and
are wrapped in `<span lang="en" class="nw">` in the Chinese build.

### 9.1 New keys: the run

| Key | English | 中文 |
|---|---|---|
| `run.eyebrow` | The kit, at work | 器材怎么用 |
| `run.headline` | One kit, five jobs. | 一套器材，五种拍法。 |
| `run.body` | A list of equipment proves very little. Below, the same cameras, lenses and lights are set up five times for five jobs. Where there is a photograph, the numbers beside it were read from that file. | 光列一张器材清单，说明不了什么。下面是同一批相机、镜头和灯，为五种拍摄摆了五次。配了照片的地方，旁边的参数都是从那张照片的文件里读出来的。 |
| `run.skip` | Skip this scene | 跳过这一段 |
| `run.index.s1` | In the studio | 棚内 |
| `run.index.s2` | A wedding | 婚礼 |
| `run.index.s3` | A family | 全家福 |
| `run.index.s4` | A graduation | 毕业照 |
| `run.index.s5` | As the light goes | 天色渐暗 |
| `run.plan_note` | Seen from above. Angles of view are true; distances are not to scale. | 俯视图。视角按真实角度画，距离不按比例。 |
| `run.a11y.plan` | Plan of the set, seen from above: {title} | 俯视平面图：{title} |
| `run.a11y.stage` | An animated plan of the set. The same content follows as photographs and text. | 现场布置的平面动画。同样的内容在下面以照片和文字列出。 |
| `run.tag.file` | From the file | 数据读自照片文件 |
| `run.tag.plan` | Plan, not a photograph | 布光示意，不是照片 |
| `run.tag.diagram` | Diagram | 示意图 |
| `run.role.key` | Key | 主光 |
| `run.role.fill` | Fill | 辅光 |
| `run.role.rim` | Rim | 轮廓光 |
| `run.label.stays` | Stays in the studio | 留在棚里 |
| `run.label.same_places` | The same three places | 还是那三个位置 |
| `run.label.second_camera` | Second camera | 第二台相机 |
| `run.label.opening` | Lens opening, to scale | 光圈开口，按真实比例 |
| `run.label.sharp` | In focus (approximate) | 清晰范围（示意） |
| `run.elapsed.seconds` | {n} seconds later | {n} 秒之后 |
| `run.elapsed.hm` | {h} h {m} min later | {h} 小时 {m} 分钟之后 |
| `run.k1.call` | Three lights, three jobs. | 三盏灯，各管一件事。 |
| `run.k1.why` | The key shapes the face. The fill opens the shadows. The rim lifts the hair off the wall behind. Each strobe has a modelling lamp, so the shadow is seen before the flash fires. | 主光定脸上的明暗，辅光把暗部提起来，轮廓光把头发从背景里分出来。影室灯带造型灯，闪之前就能看到影子落在哪儿。 |
| `run.k1.kit` | Three mains-powered strobes · three softboxes | 三盏插电的影室灯 · 三套柔光箱 |
| `run.k2.call` | Two people, so the lights move. | 换成两个人，灯位跟着换。 |
| `run.k2.why` | Key and fill stand side by side and work as one wide light. The third turns to the wall. Two continuous lights add colour, and what they do can be seen before the shutter. | 主光和辅光并排，合成一面更宽的光。第三盏转过去打背景墙。两盏常亮灯负责加颜色，亮着就能看到效果，不用等快门。 |
| `run.k2.kit` | The same three strobes · two continuous lights | 还是那三盏影室灯 · 两盏常亮灯 |
| `run.k3.call` | One camera on the whole lawn. One on a face. | 一台拍全场，一台拍表情。 |
| `run.k3.why` | At {f1}mm the main camera takes in the arch, the guests and the sea. A second camera with an 18-300mm was at {f2}mm on the groom's face. Same ceremony. | 主机用 {f1}mm，拱门、宾客和海都在画面里。第二台相机装着 18-300mm，拉到 {f2}mm 拍新郎的表情。是同一场仪式。 |
| `run.k4a.call` | {f1}mm: the family, and the street behind them. | {f1}mm：一家人，连同身后的街。 |
| `run.k4b.call` | {f2}mm: just the family. | {f2}mm：只留一家人。 |
| `run.k4.why` | Same lawn, same light. At {f2}mm the trucks parked behind them are out of the picture. | 同一块草坪，同样的光。换到 {f2}mm，身后停着的那几辆车就不在画面里了。 |
| `run.k5.call` | The 85mm, wide open. | 换上 85mm 定焦，光圈开到最大。 |
| `run.k5.why` | At f/{n1} only a thin slice is sharp. She is in it. The path behind her is not. | f/{n1} 的时候，清晰的只有薄薄一层。人在这一层里，身后的小路不在。 |
| `run.k6.call` | The light went. The aperture stayed. | 天暗了，光圈没动。 |
| `run.k6.why` | ISO {iso1} on the pavement, ISO {iso2} indoors, f/{n1} both times. This zoom holds the same aperture through its whole range. The camera makes up the rest. | 人行道上是 ISO {iso1}，进了屋是 ISO {iso2}，两张都是 f/{n1}。这支变焦从头到尾都是这个光圈，差的那几档交给机身。 |
| `run.k7.call` | The same three places. Smaller lights. | 还是那三个位置，灯换小了。 |
| `run.k7.why` | Three battery flashes on stands do the work of the studio's three strobes. Two continuous lights come out when the result has to be seen before the shutter. | 三盏电池闪光灯上了灯架，干的是棚里那三盏影室灯的活。需要先看到效果再按快门的时候，就把两盏常亮灯拿出来。 |
| `run.k7.kit` | Three battery flashes · two continuous lights | 三盏电池闪光灯 · 两盏常亮灯 |
| `run.alt.egg` | Diagram: an egg lit by three lights. | 示意图：三盏灯照着一枚鸡蛋。 |
| `run.alt.k3` | A wedding ceremony on a lawn above the sea, seen from behind the guests. | 海边草坪上的婚礼仪式，从宾客身后看过去的全景。 |
| `run.alt.k3b` | The groom laughing under the flower arch, holding the bride's hands. | 花拱门下，新郎握着新娘的手在笑。 |
| `run.alt.k4a` | A family of five standing on a lawn, a street and parked trucks behind them. | 一家五口站在草坪上，身后是街道和停着的车。 |
| `run.alt.k4b` | The same family, framed closer. | 同一家人，取景更近。 |
| `run.alt.k5` | A graduate in a white dress and a blue stole walking down an ivy-covered path. | 穿白裙、披蓝色绶带的毕业生，走在爬满藤蔓的小路上。 |
| `run.alt.k6a` | A family walking along a pavement in low sun. | 夕阳下，一家人沿着人行道走过来。 |
| `run.alt.k6b` | A girl indoors reading a book, a red cup in her hand. | 屋里，一个女孩端着红色的杯子在看书。 |

Rendered, `run.k3.why` reads "At 24mm the main camera takes in the arch, the guests and the
sea. A second camera with an 18-300mm was at 118mm on the groom's face. Same ceremony."
and `run.k6.why` reads "ISO 160 on the pavement, ISO 10000 indoors, f/2.8 both times. …".

Scene titles reuse `run.index.s1` to `s5`. The closing line reuses the existing, approved
`about.kicker`; its key is unchanged and it is rendered at the end of `#light` only.

Notes on particular lines:

- `run.k1.why`, `run.k2.why` and `run.k7.why` describe what the equipment does. They do not
  say "I light it this way". Keep that distinction in any edit.
- `run.k5.call` says "wide open", which is true of f/2.0 on an f/2 lens. It does **not**
  say "the longest lens", because a 70-200mm is in the kit.
- `run.k6.why` does not say "no flash". The EXIF extract cannot show that.
- 影室灯 follows the existing site copy; 插电的 carries Jake's own 需要供电. 电池闪光灯 is
  used instead of 机顶闪 in this section because these flashes are shown *off* the camera,
  on stands, and 机顶 ("on top of the camera") would contradict the picture.

### 9.2 New keys: the interlude

| Key | English | 中文 |
|---|---|---|
| `run.ruler.title` | {n} frames, by focal length | {n} 张照片，按焦距排开 |
| `run.ruler.body` | Every photograph on this site that still carries its camera data, placed at the focal length it was shot at. | 这个网站上还带着拍摄数据的每一张照片，都按拍摄时的焦距排在这条刻度上。 |
| `run.ruler.zoom` | 24-70mm, f/2.8 throughout | 24-70mm，全程 f/2.8 |
| `run.ruler.long_zoom` | 70-200mm, f/2.8 throughout. In the kit; not used in these frames. | 70-200mm，全程 f/2.8。在包里，这批照片没用到。 |
| `run.ruler.prime` | 85mm prime, f/2 | 85mm 定焦，f/2 |
| `run.ruler.second` | Second camera, 18-300mm | 第二台相机，18-300mm |
| `run.ruler.no_gap` | The two zooms meet at 70mm. Nothing between 24 and 200 is left uncovered. | 两支变焦在 70mm 接上，24 到 200 之间没有空档。 |
| `run.ruler.count` | {a} on the 24-70 · {b} on the 85 · {c} on the second camera | 24-70 拍了 {a} 张 · 85 拍了 {b} 张 · 第二台相机 {c} 张 |
| `run.ruler.furthest` | Furthest: {n}mm | 最远：{n}mm |
| `run.kit.cameras` | Cameras | 机身 |
| `run.kit.lenses` | Lenses | 镜头 |
| `run.kit.after` | Afterwards | 后期 |
| `run.kit.mount` | Both Canon bodies take the same lenses. | 两台佳能机身卡口相同，镜头通用。 |
| `run.kit.cards` | Two card slots in each. | 每台都有两个卡槽。 |
| `run.kit.colour` | {app} for raw files and colour | {app}：处理原片和调色 |
| `run.kit.skin` | {app} for skin | {app}（像素蛋糕）：修肤 |
| `run.cards.one` | One card | 只写一张卡 |
| `run.cards.two` | Two cards | 两张卡同时写 |
| `run.cards.line` | Cards fail rarely, and never on a convenient day. With two, the day is still there. | 存储卡很少坏，可一坏总挑最要紧的那天。写了两张，这一天就还在。 |

`run.ruler.no_gap` and `run.ruler.long_zoom` are rendered only when
`run.flags.long_zoom_listed` is true. `run.kit.mount` and the "in each" of `run.kit.cards`
depend on `run.flags.r6ii_listed`; with it false the cards line is not rendered and the
R5's row simply reads "Canon EOS R5". `run.cards.*` render only when
`run.flags.dual_card_confirmed` is true. `run.kit.skin` renders only when
`run.flags.pixcake_listed` is true. Ship with `long_zoom_listed` and `r6ii_listed` true
(both are things Jake said he owns), `pixcake_listed` true, `dual_card_confirmed` false.

`run.kit.mount` contains 佳能. That is a brand name in a locale file, and it is the one
exception to gate 2: it is Confirmed, it is how a Chinese reader writes Canon, and the
alternative is a Latin word with no Han around it. Allowlist the key.

### 9.3 New and changed keys: the portfolio

| Key | English | 中文 |
|---|---|---|
| `portfolio.plate` | Pl. {n} | 图 {n} |
| `portfolio.alt.graduation` | Graduation portrait, plate {n} | 毕业照，图 {n} |
| `portfolio.alt.wedding` | Wedding photograph, plate {n} | 婚礼照片，图 {n} |
| `portfolio.alt.family` | Family photograph, plate {n} | 全家福，图 {n} |

The three alt templates are a floor, not the goal. A sentence per plate describing what is
in it is better and should replace them when the owner settles the selection.

### 9.4 Keys removed

Listed in section 1.

### 9.5 Copy elsewhere that this round should fix

Not part of this section's design, but the same owner message asked for it and the new
copy should not ship beside it:

| Key | Now | Proposed |
|---|---|---|
| `about.para1` (zh) | Jake Yang 拍人超过十五年。 | Jake Yang 从事摄影已超过十五年。 |
| `meta.description` (zh) | …拍人十五年。 | …专注摄影十五年。 |
| `services.graduation.body` (en) | Shot at the longest focal length available and wide open, so you stand clear of the background. … | Shot on an 85mm prime with the aperture wide open, so you stand clear of the background. … |
| `services.graduation.body` (zh) | 用手上最长的焦段、光圈开到最大，把人从背景里拎出来。… | 用 85mm 定焦、光圈开到最大，把人从背景里分出来。… |

The graduation line says "the longest focal length available". That was the inventory's
reading of the EXIF sample, where 85mm is the longest Canon focal length. But the kit
includes a 70-200mm, so the sentence is false as a statement about the kit. The proposed
wording says what the files show.

`services.wedding.body` says "every frame written to a backup card as it is taken" in both
languages. That is the unconfirmed dual-card claim, already live. See section 10.

---

## 10. Weight, risks, and what is not resolved

### 10.1 Weight

Estimates, not measurements. The builder reports the real numbers at step 8.

| | Today | After |
|---|---|---|
| Locale page, uncompressed | 608KB (measured) | about 75 to 90KB |
| of which inline figures | about 575KB | 0 |
| Glyph sprite (about 16 symbols) | — | 7 to 9KB |
| Live stage markup, two pins | — | about 6KB |
| Static plans (10 keyframes and one mid-transition, as `<use>` lists) | — | about 14KB |
| Pose table JSON | — | about 5KB |
| Ruler, kit line, egg | — | about 5KB |
| New copy and markup | — | about 8KB |
| Portfolio, 21 plates with srcsets | 12 plates | about +14KB |
| `app.js` | 12.4KB | about 15KB |
| `base.css` | 15.5KB | about 19KB |

Photographs: seven in the run, all already in `assets/web/`, lazy-loaded, at 800w or 1200w
(the mat is about 45vw). Roughly 0.5MB across the section on a desktop, fetched as each
scene approaches. No new image files.

Fonts: the new Chinese copy adds Han characters. Re-run `tools/build-fonts.py`; the build
refuses to publish until it has been.

### 10.2 What needs Jake before it is true

In order of how much rests on each.

1. **The three plan keyframes.** K1, K2 and K7 are correct practice for this kit. Nobody
   has confirmed he sets his lights this way. They are tagged, carry no numbers and use an
   egg, but he should read the three sentences and look at the three plans. If he corrects
   a placement it is a pose-table edit.
2. **Two real studio photographs.** There is no studio frame in the repository. Two would
   replace the egg at K1 and K2, supply real exposure numbers for them, and turn the
   section's opening from plan into proof. This is the single most valuable thing he could
   send.
3. **Dual-card recording.** Is every frame written to both cards? Until he says yes, the
   cards drawing and its sentence do not render. The existing `services.wedding.body`
   already makes the claim on the live site; if the answer is no, that line has to change,
   and the contract with it if the contract repeats it.
4. **The R6 Mark II and the 70-200mm** (inventory questions 8 and 9). Neither is in the 37
   frames. Both are listed in the kit line and the 70-200 has an outline bar on the ruler;
   neither appears in any scene. If either is retired, set its flag to false. The design
   does not depend on them. Note that the second camera the evidence actually shows at a
   wedding is the Sony, which is what K3b draws.
5. **Whether any field frame here used flash.** The plans for K3, K4 and K5 show the bag
   shut. Re-running the EXIF dump on the originals with the Flash and SubjectDistance tags
   would settle it without asking, and would also give real distances for the sharp band.
   If the tags were stripped on export, ask.
6. **The frames themselves.** Seven client photographs, several with identifiable children,
   are used as evidence beside technical readouts. Portfolio selection is deferred to the
   owner in `CLAUDE.md` section 8; these seven need his yes.
7. **PixCake.** "但是不是我常用的" most likely referred to it. It is listed second and
   quietly. One question settles whether it is listed at all.
8. **Naming the Tamron.** Confirmed by EXIF, never said by Jake. The scenes say
   "18-300mm"; the full label appears once, in the kit line. If he would rather it not be
   named, change one `shared.json` label.

### 10.3 Evidence I found and did not use

- **family / 20250101-7** (32mm, f/2.8, ISO 3200, 18:18:30, the same evening as the K6
  pair) shows one person holding a small bright lamp on a pole, aimed at another, at dusk.
  It is a photograph of a light being used on location. If that lamp is one of Jake's two
  continuous lights, this frame is real evidence for scene 05 and should become K7's
  photograph, captioned with its EXIF and nothing else. I did not use it because I cannot
  tell what the lamp is. Ask.
- **family / 20250101-11** appears to have a softbox on a stand at the edge of a kitchen
  scene. Same caveat.
- **graduation / 7n1a8850** (61mm, f/2.8, 19:14:21) has the sun visibly behind the sitter,
  2 h 10 min after K5's frame. An earlier concept used it for "the sun becomes the rim".
  It was cut to keep the section to five scenes and because the lighting claim is
  unverified. K5's own frame is in open shade, so K5's plan draws no sun on the sitter.

### 10.4 Build risks

1. **Glyph legibility is the risk that decides whether this works.** Two judges said the
   same thing: if the plan reads as circles and trapezoids, the owner will say "this is
   just a diagram" again. That is why step 2 stops for a look before anything moves. If the
   glyphs cannot be made to read from above, the fallback is not to add labels; it is to
   draw the equipment in a shallow three-quarter view standing on the same plan, accept
   that heads then turn in steps, and re-plan T1 so that no light rotates. Decide at
   step 2, not later.
2. **Smoothness is designed, not yet measured.** About 30 composited actors and two
   photographs transforming at once in T4 should hold 60fps, but Safari on a mid-range
   laptop has to be checked at step 4 on one transition before the other seven are built.
3. **Scaling a softbox glyph thins its strokes**, since `non-scaling-stroke` does not apply
   to a CSS transform on the element. It is fading while it scales, so this should not
   show. Check it in T2.
4. **Two photographs growing and shrinking in the mat** (T3, T4, T6) are large composited
   layers. Request them at the mat's real width, not the page's.
5. **The K4 crop rectangle is fitted by eye.** The pair is close to a true crop but the
   family also regrouped between frames. If the first frames of the grow show a visible
   mismatch, start the second photograph at 30% opacity later in its window, or fall back
   to the plain contact-corner swap used for K3 and K6.
6. **`poseAt` in two places.** The byte-identity gate in 8.1 is what stops the static plans
   and the animation drifting apart. Do not relax it.
7. **Two pins total 470svh of travel.** Each is under the 300svh limit and they are 100svh
   apart, with an index and a skip link. It is still the longest scripted stretch on the
   page. If it feels long in use, cut K2 first (T1 and its hold are 26% of pin A), then
   T3. Scenes 03 and 05 are the ones not to cut.
8. **Role labels over moving lights.** At K2, Key and Fill stand side by side and their
   labels will collide. The pose table carries a per-keyframe label offset for each.
9. **Step mode on a 375px phone** shows the plan at about 375 × 312. The wide K3 plan is
   the tightest. It may need its own, closer camera position in the pose table for small
   widths.
10. **The lint on Latin-only Chinese values** will not fire on anything in section 9, but a
    later edit that leaves a bare `{f1}mm` as a whole Chinese value would be flagged. Keep
    Han in every Chinese string.

### 10.5 Not resolved by this document

- Whether the run should sit before or after the portfolio. It is after, where the two
  sections it replaces were. There is an argument for moving it up, since it now contains
  seven photographs and is the strongest evidence on the page. That is the owner's call
  and a one-line change in `page.mjs`.
- The earlier specification planned pins for the Proof and for a services morph. Neither
  is built. If either is built later, the page would have three or four pins and the
  budget in that document (three pins, 850svh in total) would need restating.
- Per-plate alt text for the portfolio.
- The same owner message asked for "the JJ Studio helper text" to be removed and for the
  layout of one passage to be made more elegant. This document covers the equipment
  section, the studio section and the portfolio. It does not cover the masthead or the
  cover; those items belong to the rest of this round's fixes.
