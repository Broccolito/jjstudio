/* The live stage — the scrubbed edition of the run.

   docs/design/equipment-and-scenarios.md §3.1, §4 and §6.1, amended by
   docs/design/dark-and-type.md §3. Build-time only: this runs under Node and emits markup
   and one JSON payload, exactly like run.mjs and glyphs.mjs.

   WHY THE STAGE IS NOT THE PLATES' DRAWING. The plates edition (run.mjs) draws one
   keyframe as one inline <svg> of <use> elements. That is right for a still: it costs a
   tenth of the markup. It is wrong for a scrub, because transform attributes on elements
   inside one large SVG repaint the whole drawing on the main thread every tick. So the
   live stage gives every actor its own absolutely positioned host (§3.2), which the
   compositor moves without the main thread touching a pixel.

   THE TWO RENDERERS AGREE BECAUSE THEY CALL ONE FUNCTION. Neither this file nor the
   runtime holds a pose: poseAt in run.mjs composes the static plans, and a byte-identical
   copy in src/app.js composes the live one from the same table, shipped as the JSON
   below. §8.4's check that the live plan equals the static plan at every hold is a check
   that two callers of one function agree, not that two drawings agree.

   WHY THE HOSTS ARE A LIST AND NOT MARKUP — a deviation from §6.1, recorded here.
   §6.1 says the live plan's markup is emitted by the build, "about 6KB", hidden. Written
   as markup it is 9.9KB, and the pose table is 10KB rather than the 5KB §10.1 estimated:
   together they put the page over gate 8's 120KB with the plates edition already at
   101.9KB. So the draw list ships as data (HOSTS and GLYPHS below, about 3.3KB) and
   src/app.js builds the elements from it. Three things this buys besides the bytes:
   one source of truth for what is drawn, elements that carry the same data-a / data-k
   attributes the markup would have carried (so §8.4's "read it off the DOM" is unchanged),
   and no hidden markup at all — which closes §6.1's own worry, that a script failure
   after the class is added is the one case that could hide content.

   Everything a host needs in order to be placed is in the list. Nothing about a glyph is
   typed here: w, h, ax, ay and a light's face offset are read off the GLYPHS table in
   glyphs.mjs, the same source the static renderer reads.
*/
import { GLYPHS, EGG_LAYERS, byId } from "./glyphs.mjs";
import {
  LANES, POSES, SEGMENTS, WINDOWS, PINS, SOCKETS, STUDIO, n,
} from "./run.mjs";
import { SENSOR_MM } from "./frames.mjs";

/* The wedge's throw, in plan units: how far past the camera a view wedge is drawn. One
   number, shared with run.mjs's static renderer through the table rather than typed
   twice — §8.4 compares the two drawings to within half a pixel. */
export const REACH = 150;

/* ---- the draw list -----------------------------------------------------------
   Every element of the live plan, in the order one thing stands in front of another —
   the same order renderPlan draws in, because the plates edition and the stage are the
   same picture and a visitor who switches the motion toggle should see no restacking.

   k is how the runtime places it; a is the lane whose pose drives it:
     g      a glyph: translate to the plan point, rotate and scale about its own anchor
     face   a glyph whose opacity is its head's opacity times a pool strength
     lit    a sitter's --sun-hi crescent, turned toward the key light
     pool   a honey radial, placed at a light's face and turned to its heading
     cable  solved from its unit and its own wall socket, every frame
     plug   fixed at the socket, opacity from the cable's plug value
     grid   the floor, scaled about the camera
     wash   an opacity-only rectangle: the ambient --ink wash, and the spill
     sweep  the found-sun wash, which travels with the disc
     sun    the sun disc
     wall   a hairline of a given length, rotated about its far end
     wallb  the back wall, horizontal
     horiz  the horizon, full width, scaled from its centre
     ring   one of the three places the studio lights stood in
     wedge  the angle of view: a clipped triangle, from a focal length
     edge   one walnut edge of a wedge
     band   one edge of the band of sharpness
     mat    an egg layer, in the mat rather than on the plan (§3.4)
*/
function hostList() {
  const L = [1, 2, 3];
  const h = [];
  /* [kind, lane, glyph id or 0, options or nothing]. The CSS class is a function of the
     kind and lives in the runtime's own map, so it is not shipped eighty-five times. */
  const put = (k, a, o = {}) => {
    const { g = 0, ...rest } = o;
    const row = [k, a, g];
    if (Object.keys(rest).length) row.push(rest);
    h.push(row);
  };

  /* ground */
  put("grid", "grid");
  put("wash", "ambient");
  put("sweep", "sweep");
  put("sun", "sun");

  /* pools, under the actors: in the penumbra the ink hairline carries a glyph and in the
     hot core the tone fill carries it as a silhouette, and one is always above 3:1 */
  for (const i of L)
    put("pool", `l${i}`, { m: `pk${i}`, b: `l${i}b`, f: `l${i}f` });
  for (const i of [1, 2])
    put("pool", `con${i}`, { m: `qc${i}` });

  /* walls, the back wall, the horizon */
  put("wall", "wallL");
  put("wall", "wallR");
  put("wallb", "wallB");
  put("horiz", "horizon");

  /* the three places */
  for (const i of [0, 1, 2]) put("ring", "rings", { i });

  /* the wedges and the band. The sensor width is the number, not the body's name: the
     angle of view is 2·atan(w / 2f) and the runtime should not have to look anything up
     to draw the only true angle on the plan. */
  const main = SENSOR_MM.r5, second = SENSOR_MM.a6300;
  put("wedge", "wedge", { v: "cam", w: main });
  for (const s of [-1, 1]) put("edge", "wedge", { v: "cam", w: main, s });
  put("wedge", "wedge2", { v: "cam2", w: second });
  for (const s of [-1, 1]) put("edge", "wedge2", { v: "cam2", w: second, s });
  for (const s of [-1, 1]) put("band", "band", { v: "cam", w: main, s });

  /* the drawing */
  put("g", "street", { g: "street" });
  put("g", "guests", { g: "guests" });
  put("g", "arch", { g: "arch" });
  put("g", "bag", { g: "bag" });
  put("g", "flap", { g: "bag-flap" });
  for (const i of L) {
    const [sx, sy] = SOCKETS[i - 1];
    put("cable", `c${i}`, { g: "cable", u: `l${i}`, x: sx, y: sy });
    /* The plug carries its unit too, because it is turned to the cord's own heading — the
       same atan2 the cable is turned by, so the cord runs into the plug's body instead of
       ending at a dot on the wall. */
    put("plug", `c${i}`, { g: "plug", u: `l${i}`, x: sx, y: sy });
  }
  /* each unit: its stand, then whichever head it wears, then that head's face at the
     strength its pool is painted at. A head lane carries only scale and opacity — where
     the unit IS, is the unit's own pose, or a head caught mid-fold would be left behind
     as the stand recedes. */
  for (const i of L) {
    put("g", `l${i}`, { g: "stand" });
    put("g", `l${i}b`, { g: "softbox", u: `l${i}` });
    put("face", `l${i}b`, { g: "softbox-face", u: `l${i}`, m: `pk${i}` });
    put("g", `l${i}f`, { g: "flash", u: `l${i}` });
    put("face", `l${i}f`, { g: "flash-face", u: `l${i}`, m: `pk${i}` });
  }
  for (const i of [1, 2]) {
    put("g", `con${i}`, { g: "conlight" });
    put("face", `con${i}`, { g: "conlight-face", u: `con${i}`, m: `qc${i}` });
  }
  for (const a of ["fam1", "fam2", "sitA", "sitB", "fam3"]) {
    put("g", a, { g: "person" });
    put("lit", a, { g: "person-lit", m: "litA" });
  }
  put("g", "tripod", { g: "tripod" });
  put("g", "cam", { g: "cam" });
  put("g", "lensZ", { g: "lens-zoom" });
  put("g", "lensP", { g: "lens-prime" });
  put("g", "cam2", { g: "cam2" });

  /* The spill: the one moment on the site where light leaves its frame (dark-and-type
     §3.4). Behind the whole stage, not on the plan, so the runtime appends it to the
     stage rather than to the plan. Scrub mode only — not step mode, not the plates. */
  put("spill", "spill");

  /* the mat: the egg's eight layers, and the second egg of K2 from the same symbols. Each
     layer is its own host for the same reason every actor is: eight opacities on eight
     composited elements, not eight opacities inside one SVG that repaints. */
  for (const id of EGG_LAYERS) put("mat", LANE_OF_LAYER[id], { g: id });
  for (const id of EGG_LAYERS) put("mat", LANE_OF_LAYER[id], { g: id, m: "egg2", e: 2 });

  return h;
}

/* Which lane lights which egg layer. The same join eggOf() makes in run.mjs, written
   once here for the runtime; a layer with no lane would be drawn at opacity undefined. */
const LANE_OF_LAYER = {
  "egg-wall": "eW", "egg-table": "eT", "egg-cast": "eC", "egg-base": "eB",
  "egg-shadow": "eS", "egg-key": "eK", "egg-fill": "eF", "egg-rim": "eR",
};

/* The glyph geometry the hosts refer to: box, anchor and a light's face offset, in plan
   units, read off the GLYPHS table. Only the glyphs the draw list uses. */
function glyphTable(hosts) {
  const used = [...new Set(hosts.map((x) => x[2]).filter(Boolean))];
  const out = {};
  for (const id of used) {
    const g = byId(id);
    out[id] = [g.w, g.h, g.ax, g.ay];
    if (g.fo !== undefined) out[id].push(g.fo);
  }
  return out;
}

/* ---- the compact pose table --------------------------------------------------
   One dictionary of distinct poses, and per keyframe one index per lane. A pose written
   as {"x":0,"y":0,"r":0,"sx":1,"sy":1,"o":0} is 39 bytes; as [0,0,0,1,1,0] it is 12, and
   REST repeats across keyframes often enough that 660 poses are 177 distinct values. The
   windows are dictionaried the same way — [0, 0.12] appears twenty-five times in one
   transition. Three decimals, the rounding run.mjs's n() already applies, so the
   runtime's numbers are the static renderer's numbers and not a re-rounding of them.

   src/app.js expands this back into the shape poseAt expects before poseAt sees it, in
   about a dozen lines. The expansion is checked by §8.4's hold comparison: if it were
   wrong the live plan would not equal the static plan anywhere. */
export function compactTable(extra = {}) {
  const lanes = Object.keys(LANES);
  const shapes = [];
  const shapeOf = (v) => {
    const keys = typeof v === "number" ? 0 : Object.keys(v);
    const s = keys === 0 ? "0" : keys.join(",");
    let i = shapes.findIndex((x) => (x === 0 ? "0" : x.join(",")) === s);
    if (i < 0) { i = shapes.length; shapes.push(keys); }
    return i;
  };
  const shape = lanes.map((l) => shapeOf(POSES.K1[l]));

  const vals = [];
  const seenVal = new Map();
  const val = (i, v) => {
    const keys = shapes[shape[i]];
    const enc = keys === 0 ? n(v) : keys.map((k) => n(v[k]));
    const s = JSON.stringify(enc);
    if (!seenVal.has(s)) { seenVal.set(s, vals.length); vals.push(enc); }
    return seenVal.get(s);
  };

  const poses = {};
  for (const [kf, pose] of Object.entries(POSES))
    poses[kf] = lanes.map((l, i) => val(i, pose[l]));

  /* A window is [a, b] or [a, b, waypointIndex]. The pairs repeat heavily, so they are
     dictionaried too and a transition is a flat list of [laneIndex, windowIndex]. */
  const wins = [];
  const seenWin = new Map();
  const win = (w) => {
    const s = JSON.stringify(w);
    if (!seenWin.has(s)) { seenWin.set(s, wins.length); wins.push(w); }
    return seenWin.get(s);
  };
  const windows = {};
  for (const [tr, table] of Object.entries(WINDOWS)) {
    const list = [];
    for (const [lane, w] of Object.entries(table)) {
      const i = lanes.indexOf(lane);
      if (i < 0) throw new Error(`stage.mjs: window ${tr}.${lane} names no lane`);
      list.push([i, win(w.length > 2 ? [w[0], w[1], val(i, w[2])] : [w[0], w[1]])]);
    }
    windows[tr] = list;
  }

  const segments = {};
  for (const [pin, segs] of Object.entries(SEGMENTS))
    segments[pin] = segs.map((s) => [s.a, s.b, s.from, s.to, s.id]);

  const hosts = hostList();
  return JSON.stringify({
    lanes, shape, shapes, vals, wins, poses, windows, segments,
    hosts, glyphs: glyphTable(hosts),
    reach: REACH, sockets: SOCKETS, places: STUDIO.lights,
    pins: Object.fromEntries(Object.entries(PINS)
      .map(([k, v]) => [k, { kfs: v.kfs, travel: v.travel }])),
    ...extra,
  });
}

/* ===============================================================================
   CUES

   Everything on the stage that is not a pose. The plan is driven by the pose table; the
   photographs, the sentences and the readout are driven by these, and they are written in
   TRANSITION-LOCAL fractions so that they read as §4.5 reads — "the first photograph
   begins to shrink toward the mat's corner (0.00-0.20, finishing at 0.55)" is
   `contact: ["T3", 0, 0.55]` here and nothing has to be recomputed by hand if a segment
   boundary moves. pinAt() below converts them.

   WHY NOT LANES. A photograph is not on the plan and has no pose; it is in the mat, it
   belongs to one keyframe, and the only things that happen to it are develop, shrink to
   the contact corner, and fade. Putting it in the pose table would add six lanes that are
   zero at nine keyframes out of ten and would make the "every lane at every keyframe"
   check harder to read for nothing.
   =============================================================================== */

/* A transition-local window as a window in pin progress. */
function pinAt(pin, tr, a, b) {
  const s = SEGMENTS[pin].find((x) => x.id === tr);
  if (!s) throw new Error(`stage.mjs: pin ${pin} has no transition ${tr}`);
  return [n(s.a + (s.b - s.a) * a), n(s.a + (s.b - s.a) * b)];
}
/* The progress at which a named keyframe's hold begins. */
function holdAt(pin, kf) {
  const s = SEGMENTS[pin].find((x) => x.from === kf && x.to === kf);
  if (!s) throw new Error(`stage.mjs: pin ${pin} has no hold at ${kf}`);
  return s.a;
}

/* The mat (§3.1). `show` is the develop window — in scrub mode a photograph's sheet is
   tied to progress 0.012 of the pin after the plan stops, so it reverses cleanly (§4.6).
   `contact` shrinks it to 26% in the mat's top-left corner, where it stays while the
   later frame fills the mat, so both are on screen at the hold. `from` starts a frame on
   the corner ticks of the one before it (§4.5 T4), and `grow` is how long that takes.

   WHY `grow` IS NOT `show`. §4.5's T4 row asks for a frame that "starts exactly on the
   ticks, fades in over the FIRST FIFTH of its window, and grows to fill the mat" — two
   durations, not one. Driven off one window the 0.60-of-T4 growth also set the fade, and
   the second family frame crossed 225px of scroll as a half-transparent copy of itself
   laid over the full-size first one: one family, two sizes, both see-through. Every other
   photograph here shows in 0.017-0.019 of its pin and reads right; the arrival is
   0.30-0.90, so its first fifth is 0.30-0.42, which is 0.019 of pin B — the same length
   as the others. runCue takes the opacity from `show` and the transform from `grow`. */
export const MAT_CUES = {
  k3: { pin: "A", show: ["T2", 0.94, 1], contact: ["T3", 0, 0.55] },
  k3b: { pin: "A", show: ["T3", 0.70, 1] },
  k4a: { pin: "B", on: true, contact: ["T4", 0.30, 0.90], hide: ["T5", 0, 0.15] },
  k4b: { pin: "B", show: ["T4", 0.30, 0.42], grow: ["T4", 0.30, 0.90],
    from: "k4", hide: ["T5", 0, 0.15] },
  k5: { pin: "B", show: ["T5", 0.88, 1], hide: ["T6", 0, 0.12] },
  k6a: { pin: "B", show: ["T6", 0.12, 0.30], contact: ["T6", 0.55, 0.90], hide: ["T7", 0, 0.12] },
  k6b: { pin: "B", show: ["T6", 0.90, 1], hide: ["T7", 0, 0.12] },
};

/* The sentences. One block per scene, cross-faded: the outgoing block leaves in the first
   fifth of a transition and the incoming one arrives around its middle, so the two are
   never both at full and the text column is never mid-change while the plan is mid-change
   (§4.5's "cause, then effect").

   The gap between them is six to thirteen svh of scroll. An earlier timing had the
   incoming block arrive at 0.80 of the transition, which reads well on paper and left the
   text column empty for 31svh in T6 — a third of a minute of scrolling beside an empty
   half of the stage. The incoming sentence describes where the plan is going, and the
   plan is already going there by the middle of the move.

   T2 and T7 keep a longer gap on purpose. Pack and leave, and the bag opening, are the
   two stretches where the drawing is the whole story: a sentence about the scene being
   left or the scene being arrived at would be wrong for most of the distance. */
export const TEXT_CUES = {
  t1: { pin: "A", on: true, hide: ["T1", 0, 0.18] },
  t2: { pin: "A", show: ["T1", 0.35, 0.60], hide: ["T2", 0, 0.12] },
  /* Pack and leave's own plate (§6.2 draws it as a half-width still at the head of scene
     02) carries the one line that is true for every inch of this transition and for
     nothing else in it: the tag. Between t2 leaving at 0.12 of T2 and t3 arriving at 0.70
     the text cell used to hold nothing, which is 351px of an empty half screen beside the
     one stretch where the drawing is the whole story — and for most of it the mat holds a
     DRAWN egg with no line anywhere saying it is drawn. CLAUDE.md's rule for this section
     is that "Plan" versus "From the file" stays on every plate, and this was the one plate
     with neither.
     It meets t2 at 0.12 and t3 at 0.70 exactly, the way k6a meets k6b in T6: one block is
     replaced by another rather than crossfaded with it (trap 26). */
  t2b: { pin: "A", show: ["T2", 0.12, 0.22], hide: ["T2", 0.60, 0.70] },
  t3: { pin: "A", show: ["T2", 0.70, 0.90] },
  t4: { pin: "B", on: true, hide: ["T5", 0, 0.18] },
  t5: { pin: "B", show: ["T5", 0.35, 0.60], hide: ["T6", 0, 0.12] },
  t6: { pin: "B", show: ["T6", 0.35, 0.60], hide: ["T7", 0, 0.12] },
  t7: { pin: "B", show: ["T7", 0.50, 0.75] },
};

/* The two calls of scene 03, which is the one plate whose photographs carry a sentence
   each — the 40mm and the 64mm frame, 34 seconds apart. In the scrub edition they share
   one slot in that scene's text block, and these are their windows.

   THEY DO NOT OVERLAP, AND THAT IS THE POINT. The windows the runtime used to give them
   were their photographs': the first left as its frame shrank to the contact and the
   second arrived as its frame grew, both across 0.108-0.204 of pin B. That put two
   different sentences, 78px and 39px tall, stacked at the same inset and both legible
   for 206px of scroll — one on top of the other, letters through letters. It is the
   exact failure the owner named in the old section, "a crossfade, not a transformation",
   and this was the one place in the run that still did it.

   So the first one LEAVES, and then the second ARRIVES: the windows meet at 0.46 of T4
   and do not share an inch beyond that one point, where both are zero. The slot keeps
   the taller of the two as its height (runSize), so nothing below it moves; what the
   visitor sees is one sentence replaced by another, which is what the drawing beside it
   is doing. Each is 0.0256 of pin B, about 60px of scroll.

   Why there and not at the photographs' own timing: a sentence is about the frame you
   are looking at, and by 0.46 of T4 the 40mm frame is on its way to the 26% contact and
   the 64mm one has been opaque since 0.42. The sentence leaves with the frame it
   describes and the next arrives with the frame that has replaced it. */
export const CALL_CUES = {
  k4a: { pin: "B", on: true, hide: ["T4", 0.30, 0.46] },
  k4b: { pin: "B", show: ["T4", 0.46, 0.62] },
};

/* The four walnut corner ticks on the first frame of a pair, marking the region the
   second frame covers (§4.5 T4). They scale in from 0.6 as the pair is introduced and
   fade once the second frame has filled the mat. In the plates edition they are simply
   drawn, which is what §6.2 asks for. */
export const TICK_CUES = {
  k4: { pin: "B", show: ["T4", 0, 0.25], hide: ["T4", 0.90, 1] },
};

/* Which plate carries which text block and which photographs, so run.mjs can stamp the
   cue ids onto the elements the scrub edition moves. The plates edition ignores them. */
export const PLATE_CUES = { K1: "t1", K2: "t2", K3b: "t3", K4b: "t4", K5: "t5", K6: "t6", K7: "t7" };

/* The readout (§3.1, §4.7). A row per state the readout passes through, in order, each
   with the window it rolls in over. Every cell is a strip of that cell's values with
   consecutive duplicates collapsed, so a value that does not change does not move — which
   is the whole of scenes 03 and 05: at 40mm and 64mm the f-number, shutter and ISO hold,
   and between 17:23 and 19:07 the f-number holds while the ISO goes up by a factor of
   62.5. `pair` marks the two rows of one pair, which is where a held value is underlined.

   A row is either a frame (its numbers come from frames.mjs, the only place they come
   from) or a lens name: plan scenes print the lens's short name and no exposure number. */
export const READOUT_ROWS = {
  A: [
    { lens: "rf85" },
    { lens: "rf2470", roll: ["T1", 0.15, 0.50] },
    { slot: "k3", roll: ["T2", 0.90, 0.98] },
  ],
  B: [
    { slot: "k4a" },
    { slot: "k4b", roll: ["T4", 0.25, 0.90], chip: "k4" },
    { slot: "k5", roll: ["T5", 0.88, 1] },
    { slot: "k6a", roll: ["T6", 0.12, 0.30] },
    { slot: "k6b", roll: ["T6", 0.40, 0.80], chip: "k6" },
    { lens: "rf85", roll: ["T7", 0, 0.12] },
  ],
};
/* The pairs, by row index, for the held underline. */
const READOUT_PAIRS = { A: [], B: [[0, 1], [3, 4]] };

/* Which frame's f-number the band of sharpness is drawn from, per keyframe. The band is
   depth of field from the focal length, the f-number and an assumed subject distance held
   in the pose table; the focal length and the distance are lanes, and this is the third
   number. It is not typed: it is read from frames.mjs, the only place a capture number
   comes from. The plan keyframes draw no band at all and have no f-number (§3.5). */
const KF_FRAME = { K3: "k3", K3b: "k3", K4a: "k4a", K4b: "k4b", K5: "k5", K6: "k6b" };
export function fnumTable(frames) {
  const out = {};
  for (const kf of Object.keys(POSES)) {
    const slot = KF_FRAME[kf];
    out[kf] = slot ? frames.get(slot).fnum : 0;
  }
  return out;
}

/* The second readout row (§4.5 T3): the second camera's frame, in label type, under the
   first. No clock and no interval — that camera's clock was set to another time zone. */
const SECOND_ROW = { A: { slot: "k3b", fade: ["T3", 0.70, 1] }, B: null };

/* A cue, as the one attribute the runtime reads off a moved element. Space-separated
   `name:a,b` windows in pin progress, plus the bare word `on` for something that is
   already on screen when the pin starts. Written as an attribute rather than hidden in
   the JSON because §8.4 is read off the DOM: with the cue beside the element, a
   photograph that develops at the wrong moment can be diagnosed in the inspector. */
export function cueAttr(id, table, crop) {
  const c = table[id];
  if (!c) throw new Error(`stage.mjs: no cue "${id}" — ids are ${Object.keys(table).join(", ")}`);
  const out = [];
  if (c.on) out.push("on");
  for (const name of ["show", "hide", "contact", "grow"])
    if (c[name]) out.push(`${name}:${pinAt(c.pin, ...c[name]).join(",")}`);
  let from = "";
  if (c.from) {
    if (!crop) throw new Error(`stage.mjs: cue "${id}" grows out of the ${c.from} crop`
      + ` rectangle and renderRun did not pass one`);
    const r = crop(c.from);
    from = ` data-from="${n(r.x)},${n(r.y)},${n(r.w)}"`;
  }
  return ` data-pin="${c.pin}" data-cue="${out.join(" ")}"${from}`;
}

/* ---- the readout's strips ----------------------------------------------------
   One row per state the readout passes through, one strip per cell, and a strip's entries
   are its values with consecutive duplicates collapsed. The strip translates by whole
   entries, so a cell whose value did not change does not move at all — that is §4.7, and
   it is why the stillness of the f-number is visible rather than merely true. */
const CELLS = ["f", "n", "sh", "iso", "clock", "chip", "lens"];

function rowValues(r, { t, shared, frames }) {
  if (r.lens) {
    const g = shared.gear[r.lens];
    if (!g || !g.short) throw new Error(`stage.mjs: no gear.${r.lens}.short for the readout`);
    return { f: "", n: "", sh: "", iso: "", clock: "", chip: "", lens: g.short, d: 0, o: 0 };
  }
  const fr = frames.get(r.slot);
  let chip = "";
  if (r.chip) {
    const iv = frames.interval(r.chip);
    chip = iv.unit === "seconds"
      ? fillChip(t("run.elapsed.seconds"), { n: iv.n })
      : fillChip(t("run.elapsed.hm"), { h: iv.h, m: iv.m });
  }
  return {
    f: fr.f, n: `f/${fr.n}`, sh: fr.shutter, iso: `ISO ${fr.iso}`,
    clock: fr.clock || "", chip, lens: "", d: n(fr.pupilMm * 1.03), o: 1,
  };
}
/* The elapsed chip's own braces. run.mjs's fill() throws on a name the slot does not
   supply, which is what is wanted; this is the same rule for the two keys used here. */
function fillChip(s, vars) {
  return String(s).replace(/\{([a-z][a-z0-9_]*)\}/gi, (_, k) => {
    if (vars[k] === undefined || vars[k] === "")
      throw new Error(`stage.mjs: the elapsed chip wants {${k}} and it is empty`);
    return vars[k];
  });
}

const esc = (s) => String(s).replace(/[&<>"]/g,
  (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

function renderReadout(pin, ctx) {
  const rows = READOUT_ROWS[pin];
  const vals = rows.map((r) => rowValues(r, ctx));
  const pairs = READOUT_PAIRS[pin];

  /* where each row settles, and where it starts rolling in, in pin progress */
  const at = [], from = [];
  rows.forEach((r, i) => {
    if (!r.roll) { at.push(0); from.push(0); return; }
    const [a, b] = pinAt(pin, ...r.roll);
    from.push(a); at.push(b);
  });

  /* The disc is drawn at the largest entrance pupil the pin ever shows and SCALED down,
     never resized: a width that changed every frame would be a layout property, and §4
     rule 5 allows transform and opacity only. Its outline survives the scale because it
     is an SVG circle with a non-scaling stroke, the same trick every glyph uses. */
  const maxD = Math.max(1, ...vals.map((v) => v.d));
  let html = `<i class="disc disc--live" data-k="disc" style="--d:${maxD}px"`
    + ` data-d="${vals.map((v) => v.d).join(",")}"`
    + ` data-o="${vals.map((v) => v.o).join(",")}">`
    + `<svg viewBox="0 0 2 2"><circle cx="1" cy="1" r="0.94"`
    + ` vector-effect="non-scaling-stroke"/></svg></i>`;

  for (const cell of CELLS) {
    const entries = [], idx = [];
    for (const v of vals) {
      const s = v[cell];
      if (entries.length && entries[entries.length - 1].s === s) {
        entries[entries.length - 1].rows.push(idx.length);
        idx.push(entries.length - 1);
      } else {
        entries.push({ s, rows: [idx.length] });
        idx.push(entries.length - 1);
      }
    }
    if (entries.length === 1 && entries[0].s === "") continue;
    const held = (e) => e.s !== "" && pairs.some((p) => e.rows.join(",") === p.join(","));
    const body = entries.map((e) => (cell === "f"
      ? `<b class="readout__f">${esc(e.s)}${e.s ? "<i>mm</i>" : ""}</b>`
      : `<span class="readout__c${held(e) ? " is-held" : ""}${cell === "chip" && e.s ? " chip" : ""}">`
        + `${esc(e.s)}</span>`)).join("");
    /* The entries move, the mask does not. Putting the translate on the .strip itself —
       the element that carries overflow: hidden — moves its clip box with it, so the
       whole cell slid up the page instead of its contents sliding behind a fixed
       window: at the end of pin B the readout's seven cells were strewn over 140px
       above where the readout actually was. */
    html += `<span class="strip" data-c="${cell}" data-rows="${idx.join(",")}">`
      + `<span class="strip__i">${body}</span></span>`;
  }

  let second = "";
  const sec = SECOND_ROW[pin];
  if (sec) {
    const fr = ctx.frames.get(sec.slot);
    const body = ctx.shared.gear[fr.body].short;
    const [a, b] = pinAt(pin, ...sec.fade);
    second = `<p class="readout readout--second" data-cue="show:${a},${b}">`
      + `<i class="disc disc--ring" style="--d:${n(fr.pupilMm * 1.03)}px"></i>`
      + `<b class="readout__f">${esc(fr.f)}<i>mm</i></b>`
      + `<span class="readout__c">f/${esc(fr.n)}</span>`
      + `<span class="readout__c">${esc(body)}</span></p>`;
  }

  return `<p class="readout stage__readout" data-from="${from.join(",")}"`
    + ` data-at="${at.join(",")}">${html}</p>${second}`;
}

/* ---- the stage ---------------------------------------------------------------
   §3.1's three rows, on the 12-column grid. Emitted per pin because the index, the
   readout and the skip link differ; the plan itself is built by the runtime from the
   draw list, so the expensive half of the stage is shipped once as data.

   `hidden` until wireRun has written its first frame (§6.1). Screen readers get the five
   articles, in reading order, in every mode — and that sentence is now true, which it was
   not. The stage carried aria-hidden="true" on its outer element, which hid the two
   things in it that are NOT a second copy of the articles: its index, whose links and
   skip link are visible and focusable, and — once runMove had moved the sentences and the
   photographs in here — the articles' own content. So:

     - the outer element is not aria-hidden. The index is reachable, as a visible,
       focusable nav has to be.
     - the plan is `role="img"` with run.a11y.stage as its label, exactly as renderPlan
       labels a static plan with run.a11y.plan. One sentence for the whole drawing, and
       role="img" keeps its interior — eighty-six hosts and six words of plan label — out
       of the accessibility tree without an aria-hidden on each.
     - the mat, the readout and the text column are aria-hidden by runMove, in the scrub
       edition only, because that is the one edition where what is in them is the
       articles' own nodes and the plates hold the clone. In step mode they are
       display: none and in the plates edition the whole stage is `hidden`. */
/* The two stages have the same shape — the same rows, the same cells — because the plan
   is sized by the height its own row can give it, and a plan at 73% of the size of the
   one in the other pin would put the three places of K7 somewhere other than where the
   three places of K1 were. That comparison is the ending of the section. */
/* THE MAT IS A PANEL ONLY WHILE IT HOLDS SOMETHING. §3.1 gives the mat a --paper-deep
   fill and a 1px --rule border so that a 1.08:1 panel reads as a panel; it was specified
   on the light palette, where an empty mat was a sheet of paper. On #14120E an empty one
   is a dark rectangle with a hairline round it, and it is empty for the whole middle of
   pack and leave — a bordered void in the right half of the stage, which reads as a
   photograph that failed to load. Nothing can honestly fill it: there is no studio
   photograph in the repository (CLAUDE.md §8), and a frame from another scene would be a
   lie about which scene it belongs to. So the fill and the border move off .mat onto this
   one child, whose opacity the runtime drives from the opacity of whatever is in the mat
   — the egg's layers and the photographs' own cues. The mat's 3:2 box stays, so nothing
   below it moves (the whole reason it is a fixed box); when the mat holds nothing it
   simply is not drawn, and the plan beside it has the stage to itself for the one stretch
   where the drawing is the entire story. */
export function renderStage(pin, ctx) {
  const { t, scenes, next } = ctx;
  const meta = PINS[pin];
  const no = (i) => String(i).padStart(2, "0");
  const idx = `<ol class="stage__idx">` + scenes.map((i) => `<li${meta.scenes.includes(i)
    ? ` data-sc="${i}"` : ""}><a href="#run-s${i}"><i>${no(i)}</i>${t(`run.index.s${i}`)}</a></li>`)
    .join("") + `</ol>`;

  return `<div class="stage" data-pin="${pin}" data-travel="${meta.travel}" hidden>
<div class="grid stage__grid">
<nav class="stage__index" data-at="${sceneStarts(pin).join(",")}">${idx}`
    + `<a class="u-label stage__skip" href="${next}">${t("run.skip")}</a></nav>
<div class="stage__plan"><div class="plan" data-plan role="img"`
    + ` aria-label="${esc(t("run.a11y.stage"))}">${planWords(t)}</div></div>
<div class="stage__mat"><div class="mat" data-mat>`
    + `<i class="mat__panel" data-matpanel aria-hidden="true"></i>`
    + `<div class="stage__egg" data-egg></div></div></div>
<div class="stage__read">${renderReadout(pin, ctx)}`
    + `<p class="u-label stage__opening">${t("run.label.opening")}</p></div>
<div class="stage__text" data-text></div>
</div></div>`;
}

/* The words over the plan. HTML, placed from the pose table, because no part is ever
   labelled inside the drawing (CONTRACT rule 1) and there is no <text> in any SVG on this
   site (gate 7). Each one says which lane's opacity it follows and where it sits:
     data-u + data-off   beside a light unit, at that keyframe's own offset lane
     data-u + data-d     beside an actor at a fixed offset
     data-mid            at the mean position of several actors
     data-fix            at a fixed point on the plan
   The same six words the static plans carry, and the same six lanes drive them. */
function planWords(t) {
  const w = (a, attrs, text, cls = "") =>
    `<span class="plan__lbl${cls}" data-k="lbl" data-a="${a}"${attrs}>${text}</span>`;
  const role = ["key", "fill", "rim"];
  let out = "";
  for (const [i, k] of [[1, "lblK"], [2, "lblF"], [3, "lblR"]])
    out += w(k, ` data-u="l${i}" data-off="${k}o"`, t(`run.role.${role[i - 1]}`));
  out += w("lblStays", ` data-mid="l1,l2,l3"`, t("run.label.stays"));
  out += w("lblPlaces", ` data-fix="${STUDIO.lights[1][0] - 4},${STUDIO.lights[1][1] + 6}"`,
    t("run.label.same_places"));
  out += w("lblCam2", ` data-u="cam2" data-d="-6,5"`, t("run.label.second_camera"));
  out += w("band", ` data-fix="2,4"`, t("run.label.sharp"), " is-quiet");
  return out;
}

/* Where each of a pin's own scenes becomes the current one: the first at 0, and each
   later one at the hold its first keyframe sits in. Read off the segment table, so a
   scene boundary cannot drift from the choreography. */
function sceneStarts(pin) {
  const firsts = { 1: null, 2: "K3", 3: null, 4: "K5", 5: "K6" };
  return PINS[pin].scenes.map((i, j) => (j === 0 ? 0 : holdAt(pin, firsts[i])));
}
