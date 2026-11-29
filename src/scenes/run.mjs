/* The run — the cast, the pose table, the windows, the segment tables, poseAt, and the
   renderers that turn all of it into the plates edition.

   docs/design/equipment-and-scenarios.md §3 and §4, amended by docs/design/dark-and-type.md
   §3. The drawing rules are src/scenes/CONTRACT.md and the glyphs are src/scenes/glyphs.mjs.
   Build-time only: this runs under Node and emits markup.

   WHAT IS HERE AND WHAT IS NOT. This file is step 3 of §8.3 — the plates edition, which is
   the base HTML and the thing a visitor with no JavaScript and no motion gets. The pose
   table is complete at all ten keyframes and the windows of all eight transitions are
   encoded, because the static plans are composed from the same pose function the runtime
   will use. What is NOT here is the runtime: no live stage markup, no pose JSON in the
   page, no wireRun. poseJson() exists and is tested, and step 4 emits it; emitting it now
   would ship 11 KB that nothing reads, and a dead payload reads like a decision (trap 11).

   HOW THE TABLE IS BUILT. A keyframe is a plain object of LANES. Every keyframe starts
   from REST — every lane, off — and overrides what it uses, so no keyframe can be missing
   a lane and no lane can be interpolated against undefined. K4b is K4a with one focal
   length changed and K7 is K1 with different heads on the stands, written as spreads of
   the keyframes they repeat rather than as a second set of numbers: §4.4's "the key, fill
   and rim positions at K7 are the same numbers as at K1" is then true by construction, and
   there is an assertion at the foot of this file that says so out loud.

   WHAT IS SOLVED RATHER THAN POSED (§4.1 item 3). A light's heading comes from its own
   position and what it is aimed at; a cable's angle and length from its unit and its
   socket; a pool's rotation and throw from the light's face and its subject; the view
   wedge's angle from the focal length and the sensor; the sharp band from the focal
   length, the f-number and an assumed distance. None of those is typed, here or anywhere.
*/
import { EGG_LAYERS, PLAN, byId, sprite } from "./glyphs.mjs";
import { SENSOR_MM, aov, dof, pupil } from "./frames.mjs";

export { PLAN, sprite };

/* ---- numbers -----------------------------------------------------------------
   n() is the one rounding rule in this file. Three decimals in plan units is a
   thousandth of a plan, far below a pixel at any size the stage is ever drawn, and it
   keeps the emitted markup deterministic (CONTRACT rule 11) rather than carrying the
   full float noise of an atan2. */
const RAD = Math.PI / 180;
export const n = (v) => Number(Number(v).toFixed(3));
const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);

/* Heading in degrees clockwise from "up", which is rotation 0 for every glyph: a glyph is
   drawn facing −y, toward the top of the plan, where the subject is. */
const head = (x, y, tx, ty) => n(Math.atan2(tx - x, y - ty) / RAD);
const dist = (x, y, tx, ty) => Math.hypot(tx - x, ty - y);

/* ---- fixed geometry ----------------------------------------------------------
   Not poses: these never move, so they are not lanes. The sockets are where each mains
   cable reaches the wall — left wall, right wall, back wall — and they are the reason a
   cable is a straight run that can retract with scaleX.

   NO SOCKET IS LEVEL WITH THE LIGHT THAT USES IT, AND THAT IS DELIBERATE. They used to be
   (24, 51.5), (96, 61) and (71, 20), which are the y of light 1, the y of light 2 and the
   x of light 3 at K1 — so at K1 two cables ran exactly horizontal and the third exactly
   vertical. Three axis-aligned full-ink hairlines, each ending in a dot, are extension
   lines on a drawing sheet; it was one of the three marks a verifier reading as the owner
   named as still saying "technical drawing" after the copy already passed. These three
   put every run off-axis at both studio keyframes — 154.7°, −27.4° and −57.5° at K1;
   153.4°, −13.3° and −26.6° at K2 — while staying on the wall each light is nearest, and
   none of them crosses a glyph at either keyframe. A cable in a room runs where the socket
   is, which is never exactly where you put the light. */
const ROOM = { left: 24, right: 96, back: 20 };
export const SOCKETS = [[ROOM.left, 64], [ROOM.right, 47], [78, ROOM.back]];

/* The bench: one quiet row along the bottom edge at y = 94 (§3.2). Everything owned and
   not in use sits here in the studio keyframes, so that nothing ever pops into existence —
   an actor always arrives from somewhere the visitor can already see. */
const BENCH = { y: 94, bag: 30, con1: 45, con2: 55, lens: 66, cam2: 78 };

/* The studio: three strobes, one sitter, the camera on its tripod. K1's numbers, kept in
   one constant because K7 is required to repeat them exactly (§4.4) and a second copy
   would be a second thing to keep in step. `pools` are drawing strengths for how bright
   each pool is painted — not ratios, never printed, and no sentence on the page states
   one. */
export const STUDIO = {
  sitter: [60, 42],
  camera: [60, 74],
  lights: [[50.5, 51.5], [69, 61], [71, 31]],
  pools: [0.9, 0.35, 0.6],
};

/* A lens sits on the camera's mount face. The body's mount axis is local x = 3.15 against
   an anchor of (3.5, 2.25), and its front edge is local y = 0.95; every lens glyph is
   anchored at its own mount face, so the two meet with nothing to tune. Solved from the
   camera's pose so that a camera turned toward the arch carries its lens round with it. */
function onCamera(cx, cy, r = 0) {
  const dx = -0.35, dy = -1.3;
  const s = Math.sin(r * RAD), c = Math.cos(r * RAD);
  return { x: n(cx + dx * c - dy * s), y: n(cy + dx * s + dy * c), r };
}

/* ---- the lanes ---------------------------------------------------------------
   Every lane, its kind and its rest state. REST is the table's floor: a keyframe that
   forgets a lane gets this, which is "not here", never undefined.

   kind decides what the build gate in §8.2 (gate 9, from dark-and-type.md §3.5) checks:
     actor  a thing on the floor. Opacity is 0 or at least the 0.40 floor, never between.
     light  honey. Its opacity is how strong the light is drawn, and 0.35 is a legitimate
            fill level, so the floor does not apply.
     env    walls, grid, wedges, washes. Neither an object nor a light.
     mat    the egg's eight layers, which are lit by the same numbers as the plan.
     label  a word's opacity. HTML, not drawing. */
const P = (o = {}) => ({ x: 0, y: 0, r: 0, sx: 1, sy: 1, o: 0, ...o });
/* A light is a pose plus its throw — how far away the thing it is aimed at is. Its own
   shape, because every lane's key set has to be the same at every keyframe or poseAt
   would interpolate a pose against an undefined and write NaN into a transform. */
const L = (o = {}) => ({ ...P(o), th: 0, ...o });

export const LANES = {
  /* camera and lenses */
  cam: "actor", tripod: "actor", lensZ: "actor", lensP: "actor", cam2: "actor",
  /* the three light units: the stand and unit, the softbox head, the flash head, the
     cable. One unit, four lanes, because a softbox folds away exactly where a flash grows
     (§4.5 T2) and a cable retracts on its own. */
  l1: "actor", l2: "actor", l3: "actor",
  l1b: "actor", l2b: "actor", l3b: "actor",
  l1f: "actor", l2f: "actor", l3f: "actor",
  c1: "actor", c2: "actor", c3: "actor",
  con1: "actor", con2: "actor",
  bag: "actor", flap: "actor",
  sitA: "actor", sitB: "actor", fam1: "actor", fam2: "actor", fam3: "actor",
  guests: "actor", arch: "actor", street: "actor",
  /* light, as opacity on fixed elements (dark-and-type.md §3.4) */
  pk1: "light", pk2: "light", pk3: "light", qc1: "light", qc2: "light",
  litA: "light", spill: "light", sweep: "light", ambient: "light",
  /* environment */
  wallL: "env", wallR: "env", wallB: "env", horizon: "env",
  grid: "env", sun: "env", rings: "env",
  wedge: "env", wedge2: "env", band: "env",
  /* the mat: the egg's eight layers, in stacking order, plus the second egg of K2 */
  eW: "mat", eT: "mat", eC: "mat", eB: "mat", eS: "mat", eK: "mat", eF: "mat", eR: "mat",
  egg2: "mat",
  /* words over the plan */
  lblK: "label", lblF: "label", lblR: "label",
  lblStays: "label", lblPlaces: "label", lblCam2: "label",
  lblKo: "label", lblFo: "label", lblRo: "label",
};

/* Where each actor stands when it is not in use. Not (0, 0): rule 3 of §4 is "nothing
   appears or disappears — things arrive from a place already on screen", and a lane whose
   rest position is the plan's top-left corner slides diagonally out of the corner the
   moment it is faded in. Every rest position below is where that actor actually waits —
   the bench, the studio mark, the aisle — at opacity 0. */
const STUDIO_AIM = STUDIO.sitter;
const at0 = (x, y, r = 0) => P({ x, y, r });
const aim0 = ([x, y], t = STUDIO_AIM) =>
  L({ x, y, r: head(x, y, ...t), th: n(dist(x, y, ...t)) });

export const REST = {
  cam: at0(...STUDIO.camera), tripod: at0(...STUDIO.camera),
  lensZ: at0(BENCH.lens, BENCH.y), lensP: at0(BENCH.lens, BENCH.y),
  cam2: at0(BENCH.cam2, BENCH.y),
  l1: aim0(STUDIO.lights[0]), l2: aim0(STUDIO.lights[1]), l3: aim0(STUDIO.lights[2]),
  l1b: at0(...STUDIO.lights[0], head(...STUDIO.lights[0], ...STUDIO_AIM)),
  l2b: at0(...STUDIO.lights[1], head(...STUDIO.lights[1], ...STUDIO_AIM)),
  l3b: at0(...STUDIO.lights[2], head(...STUDIO.lights[2], ...STUDIO_AIM)),
  l1f: at0(...STUDIO.lights[0], head(...STUDIO.lights[0], ...STUDIO_AIM)),
  l2f: at0(...STUDIO.lights[1], head(...STUDIO.lights[1], ...STUDIO_AIM)),
  l3f: at0(...STUDIO.lights[2], head(...STUDIO.lights[2], ...STUDIO_AIM)),
  c1: { sx: 1, o: 0, po: 0 }, c2: { sx: 1, o: 0, po: 0 }, c3: { sx: 1, o: 0, po: 0 },
  con1: aim0([BENCH.con1, BENCH.y]), con2: aim0([BENCH.con2, BENCH.y]),
  bag: at0(BENCH.bag, BENCH.y), flap: at0(BENCH.bag, BENCH.y),
  sitA: at0(...STUDIO.sitter, 180), sitB: at0(...STUDIO.sitter, 180),
  fam1: at0(60, 40, 180), fam2: at0(60, 40, 180), fam3: at0(60, 40, 180),
  guests: at0(58, 58), arch: at0(60, 30), street: at0(60, 18),
  pk1: 0, pk2: 0, pk3: 0, qc1: 0, qc2: 0,
  litA: 0, spill: 0, sweep: 0, ambient: 0,
  wallL: { x: ROOM.left, y: ROOM.back, r: 0, len: 100 - ROOM.back, o: 0 },
  wallR: { x: ROOM.right, y: ROOM.back, r: 0, len: 100 - ROOM.back, o: 0 },
  wallB: { x: ROOM.left, y: ROOM.back, len: ROOM.right - ROOM.left, o: 0 },
  horizon: { y: 12, sx: 1, o: 0 },
  grid: { s: 1, o: 0 },
  sun: { x: 120, y: 0, o: 0 },
  rings: { o: 0 },
  wedge: { focal: 50, o: 0 },
  wedge2: { focal: 118, o: 0 },
  band: { dist: 0, o: 0 },
  eW: 0, eT: 0, eC: 0, eB: 0, eS: 0, eK: 0, eF: 0, eR: 0, egg2: 0,
  lblK: 0, lblF: 0, lblR: 0, lblStays: 0, lblPlaces: 0, lblCam2: 0,
  lblKo: { dx: 0, dy: -6 }, lblFo: { dx: 0, dy: -6 }, lblRo: { dx: 0, dy: -6 },
};

/* ---- the keyframes -----------------------------------------------------------
   §4.4, with the rows dark-and-type.md §3.6 replaces. Positions are plan units, origin
   top-left, 120 × 100. Every rotation below is solved by head(); none is typed. */

/* One light unit: the stand and head at (x, y) turned to face (ax, ay), its cable run out
   to its own socket, its softbox on and its flash folded away.

   `th` is the throw: how far the thing it is lighting is from the stand. A pool starts at
   the light's FACE, and a softbox's face is 5.13 units out while a flash's is 2.6, so the
   renderer subtracts the face offset from this rather than the table carrying a number
   that would be wrong the moment the head changed. */
const unit = (i, x, y, ax, ay, { head: kind = "box", o = 1, cable = 1 } = {}) => ({
  [`l${i}`]: L({ x, y, r: head(x, y, ax, ay), th: n(dist(x, y, ax, ay)), o }),
  [`l${i}b`]: P({ x, y, o: kind === "box" ? o : 0 }),
  [`l${i}f`]: P({ x, y, o: kind === "flash" ? o : 0 }),
  [`c${i}`]: { sx: 1, o: cable, po: cable },
});

/* The eight egg layers, lit by the same three numbers that light the plan (§3.4, amended
   to eight layers by dark-and-type.md §3.5). The table light and the cast shadow arrive
   WITH the key: on a dark page a shadow is evidence that light arrived, and a shadow that
   exists before any light is on is false. */
const egg = (key, fill, rim, { wall = 0, two = 0, base = 1 } = {}) => ({
  eW: wall, eT: n(key * 0.5), eC: key, eB: base, eS: base,
  eK: key, eF: fill, eR: rim, egg2: two,
});

/* The bench row, and the room's three walls. */
const bench = (o = 0.4) => ({
  bag: P({ x: BENCH.bag, y: BENCH.y, o }),
  flap: P({ x: BENCH.bag, y: BENCH.y, o }),
  con1: { ...REST.con1, o },
  con2: { ...REST.con2, o },
  lensZ: P({ x: BENCH.lens, y: BENCH.y, o }),
  cam2: P({ x: BENCH.cam2, y: BENCH.y, o }),
});
/* Inside the bag: at the bag's own position, shrunk to 0.3, invisible. An actor reaches
   0% only inside the bag's outline (§4.5 T2), so this is where it has to be, not (0, 0).
   Outdoors the bag is the home for everything not in use, so every field keyframe stows
   what it is not holding. */
const stow = (x, y, lanes) => Object.fromEntries(
  lanes.map((l) => [l, { ...REST[l], x, y, sx: 0.3, sy: 0.3, o: 0 }]));

/* The studio receding. The floor grid scales 1 → 0.3 about the camera and carries the
   footprints down with it, so a footprint's K3 pose is its own K2 position taken through
   the same scale about the same point. Typed as the transform rather than as new
   coordinates, because the grid's 0.3 and the footprints' 0.3 are one number. */
const recede = (pose, [cx, cy], s) => P({
  ...pose, x: n(cx + (pose.x - cx) * s), y: n(cy + (pose.y - cy) * s),
  sx: pose.sx * s, sy: pose.sy * s, o: 0,
});

const walls = (o = 1) => ({
  wallL: { ...REST.wallL, o },
  wallR: { ...REST.wallR, o },
  wallB: { ...REST.wallB, o },
});

/* K1 — in the studio, one sitter, three lights with three jobs. Plan, not a photograph:
   EXIF records no lighting and there is no studio frame in the repository, so the mat
   shows an egg and the readout shows the lens and no exposure numbers. */
const K1 = {
  ...REST,
  ...bench(),
  ...walls(),
  ...unit(1, ...STUDIO.lights[0], ...STUDIO.sitter),
  ...unit(2, ...STUDIO.lights[1], ...STUDIO.sitter),
  ...unit(3, ...STUDIO.lights[2], ...STUDIO.sitter),
  ...egg(...STUDIO.pools),
  sitA: P({ x: STUDIO.sitter[0], y: STUDIO.sitter[1], r: 180, o: 1 }),
  cam: P({ x: STUDIO.camera[0], y: STUDIO.camera[1], o: 1 }),
  tripod: P({ x: STUDIO.camera[0], y: STUDIO.camera[1], o: 1 }),
  lensP: P({ ...onCamera(...STUDIO.camera), o: 1 }),
  pk1: STUDIO.pools[0], pk2: STUDIO.pools[1], pk3: STUDIO.pools[2],
  litA: STUDIO.pools[0],
  spill: 0.07,
  grid: { s: 1, o: 0.06 },
  wedge: { focal: 85, o: 1 },
  lblK: 1, lblF: 1, lblR: 1,
  lblKo: { dx: -5, dy: -5 }, lblFo: { dx: 5, dy: -4 }, lblRo: { dx: 6, dy: -3 },
};

/* K0 — the dark room before any light is on. A designed state, not just a starting pose
   (dark-and-type.md §3.5 row 2.2): the same geometry as K1 with every actor at the 0.40
   opacity floor, the grid off, no pool, no spill, and the egg holding only its base and
   its shadow side. A dim K0 is the design and will be reported as a failed render
   (trap 1, twice already); the answer is that the text beside it is never dimmed. */
const K0 = (() => {
  const k = { ...K1, ...egg(0, 0, 0, { base: 0.4 }) };
  for (const [lane, kind] of Object.entries(LANES)) {
    if (kind !== "actor") continue;
    const v = k[lane];
    if (v && v.o > 0) k[lane] = { ...v, o: 0.4 };
  }
  return {
    ...k,
    c1: { ...k.c1, o: 0.4, po: 0.4 }, c2: { ...k.c2, o: 0.4, po: 0.4 },
    c3: { ...k.c3, o: 0.4, po: 0.4 },
    pk1: 0, pk2: 0, pk3: 0, litA: 0, spill: 0,
    grid: { s: 1, o: 0 },
    lblK: 0, lblF: 0, lblR: 0,
  };
})();

/* K2 — two people, so the lights move. Key and fill stand side by side and work as one
   wide light; the third turns to the wall. Plan, not a photograph. */
const PAIR = [60, 42];
const K2 = {
  ...K1,
  ...unit(1, 44, 54, ...PAIR),
  ...unit(2, 49.5, 58, ...PAIR),
  ...unit(3, 60, 29, 60, ROOM.back),
  ...egg(0.8, 0.8, 0.5, { wall: 0.45, two: 1 }),
  sitA: P({ x: 56, y: 42, r: 180, o: 1 }),
  sitB: P({ x: 64, y: 42, r: 180, o: 1 }),
  cam: P({ x: 60, y: 82, o: 1 }),
  tripod: P({ x: 60, y: 82, o: 1 }),
  /* the lenses have swapped: the zoom is on the camera and the 85 is back on the bench */
  lensZ: P({ ...onCamera(60, 82), o: 1 }),
  lensP: P({ x: BENCH.lens, y: BENCH.y, o: 0.4 }),
  con1: { ...aim0([36, 23], PAIR), o: 1 },
  con2: { ...aim0([84, 23], PAIR), o: 1 },
  pk1: 0.8, pk2: 0.8, pk3: 0.5,
  /* A fixed level, on as soon as they stop (§4.5 T1). A drawing value like the strobe
     pools: it is not a ratio and it is never printed. */
  qc1: 0.3, qc2: 0.3,
  litA: 0.8,
  wedge: { focal: 50, o: 1 },
  /* Rim's label goes: light 3 is on the wall now and is not a rim any more. Key and Fill
     stand side by side here, so their offsets separate them (§10.4 item 8 — the fix is
     the pose table's own per-keyframe offset, not a general de-collision pass). */
  lblK: 1, lblF: 1, lblR: 0,
  lblKo: { dx: -6, dy: -5 }, lblFo: { dx: -3, dy: 6 }, lblRo: { dx: 6, dy: -3 },
};

/* K3 — a wedding. From the file: a ceremony on a lawn above the sea at 24mm. The room has
   opened, the studio has receded, and the bag is shut: no sentence here says "no flash",
   because the EXIF extract has no Flash tag and cannot show it (§5.3). */
const K3_BAG = [26, 88];
const K3 = {
  ...REST,
  /* what stayed in the studio, where the receding floor left it, at zero */
  l1: recede(K2.l1, [60, 82], 0.3), l2: recede(K2.l2, [60, 82], 0.3),
  l3: recede(K2.l3, [60, 82], 0.3),
  l1b: recede(K2.l1b, [60, 82], 0.3), l2b: recede(K2.l2b, [60, 82], 0.3),
  l3b: recede(K2.l3b, [60, 82], 0.3),
  tripod: recede(K2.tripod, [60, 82], 0.3),
  /* what went into the bag */
  ...stow(...K3_BAG, ["lensP", "cam2", "con1", "con2", "l1f", "l2f", "l3f"]),
  cam: P({ x: 30, y: 78, r: head(30, 78, 60, 30), o: 1 }),
  lensZ: P({ ...onCamera(30, 78, head(30, 78, 60, 30)), o: 1 }),
  sitA: P({ x: 58, y: 33, r: 180, o: 1 }),
  sitB: P({ x: 62, y: 33, r: 180, o: 1 }),
  arch: P({ x: 60, y: 30, o: 1 }),
  guests: P({ x: 58, y: 58, o: 1 }),
  /* six units lower than §4.4's (26, 82), which put a 10 × 6.4 bag through the camera
     body — the kind of unit-or-two tune §4.4 says to expect once the glyphs are drawn */
  bag: P({ x: K3_BAG[0], y: K3_BAG[1], o: 1 }),
  flap: P({ x: K3_BAG[0], y: K3_BAG[1], o: 1 }),
  /* the walls swung outward 90° about their far ends, at half of --rule-strong */
  wallL: { ...REST.wallL, r: 90, o: 0.5 },
  wallR: { ...REST.wallR, r: -90, o: 0.5 },
  horizon: { y: 12, sx: 1, o: 1 },
  grid: { s: 0.3, o: 0.06 },
  ambient: 0.06,
  wedge: { focal: 24, o: 1 },
  band: { dist: 12, o: 1 },
};

/* K3b — the second camera. One view becomes two: a needle-thin 118mm wedge from a second
   body beside the first. The two photographs are consistent with that and do not prove
   it (§5.3), which is why nothing on the page says more than "same ceremony". */
const K3b = {
  ...K3,
  /* §4.4 puts the second camera at (33, 79); at that mark its 5 × 10 box sits across
     43% of the main camera's and the two read as one object. Eight units right, which is
     still "beside the first" and is the unit-or-two tune §4.4 says to expect. */
  cam2: P({ x: 41, y: 84, r: head(41, 84, 60, 33), o: 1 }),
  wedge: { focal: 24, o: 0.45 },
  wedge2: { focal: 118, o: 1 },
  lblCam2: 1,
};

/* K4a — a family. Five people in a row, a street behind them with parked trucks that the
   40mm view takes in. */
const ROW = [51, 55.5, 60, 64.5, 69];
const K4_BAG = [72, 84];
const K4a = {
  ...REST,
  /* Everything not in hand is in the bag now, the tripod included. §4.5 leaves the tripod
     behind in the studio at T2 and takes it out of the bag at T7; both are true of the
     page a visitor sees, because pin A ends before pin B begins and nothing tweens across
     the gap. It is in the bag from here so that T7 reads as written. */
  ...stow(...K4_BAG, ["lensP", "cam2", "con1", "con2", "l1f", "l2f", "l3f", "tripod",
    "l1", "l2", "l3", "l1b", "l2b", "l3b"]),
  cam: P({ x: 60, y: 80, o: 1 }),
  lensZ: P({ ...onCamera(60, 80), o: 1 }),
  fam1: P({ x: ROW[0], y: 40, r: 180, o: 1 }),
  fam2: P({ x: ROW[1], y: 40, r: 180, o: 1 }),
  sitA: P({ x: ROW[2], y: 40, r: 180, o: 1 }),
  sitB: P({ x: ROW[3], y: 40, r: 180, o: 1 }),
  fam3: P({ x: ROW[4], y: 40, r: 180, o: 1 }),
  street: P({ x: 60, y: 18, o: 1 }),
  bag: P({ x: K4_BAG[0], y: K4_BAG[1], o: 1 }),
  flap: P({ x: K4_BAG[0], y: K4_BAG[1], o: 1 }),
  grid: { s: 0.45, o: 0.06 },
  sun: { x: 112, y: 30, o: 0.8 },
  ambient: 0.1,
  sweep: 0.22,
  wedge: { focal: 40, o: 1 },
  band: { dist: 6, o: 1 },
};

/* K4b — the same lawn, the same light, 34 seconds later. The camera does not move; only
   the focal length changes, and the trucks fall outside the frame. */
const K4b = { ...K4a, wedge: { focal: 64, o: 1 } };

/* K5 — a graduation. The 85 goes on, the hedges close in to make a path, and the band of
   sharpness collapses to a sliver at the sitter. */
const K5 = {
  ...REST,
  ...stow(...K4_BAG, ["lensZ", "cam2", "con1", "con2", "l1f", "l2f", "l3f", "tripod",
    "l1", "l2", "l3", "l1b", "l2b", "l3b"]),
  cam: P({ x: 60, y: 80, o: 1 }),
  lensP: P({ ...onCamera(60, 80), o: 1 }),
  sitA: P({ x: 60, y: 40, r: 180, o: 1 }),
  /* the family steps out sideways and fades; sitter A stays (§4.5 T5) */
  fam1: P({ x: 44, y: 40, r: 180, o: 0 }), fam2: P({ x: 49, y: 40, r: 180, o: 0 }),
  sitB: P({ x: 71, y: 40, r: 180, o: 0 }), fam3: P({ x: 76, y: 40, r: 180, o: 0 }),
  arch: P({ x: 60, y: 22, o: 0.4 }),
  bag: P({ x: K4_BAG[0], y: K4_BAG[1], o: 1 }),
  flap: P({ x: K4_BAG[0], y: K4_BAG[1], o: 1 }),
  wallL: { ...REST.wallL, x: 50, o: 1 },
  wallR: { ...REST.wallR, x: 70, o: 1 },
  grid: { s: 0.6, o: 0.06 },
  sun: { x: 114, y: 44, o: 0.5 },
  ambient: 0.07,
  sweep: 0.14,
  wedge: { focal: 85, o: 1 },
  band: { dist: 5, o: 1 },
};

/* K6 — as the light goes. The hedges turn into the walls of a room, the sun leaves, and
   the ISO climbs while the f-number beside it does not move. */
const K6_BAG = [46, 70];
const K6 = {
  ...REST,
  ...stow(...K6_BAG, ["lensP", "cam2", "con1", "con2", "l1f", "l2f", "l3f", "tripod",
    "l1", "l2", "l3", "l1b", "l2b", "l3b"]),
  cam: P({ x: 60, y: 62, o: 1 }),
  lensZ: P({ ...onCamera(60, 62), o: 1 }),
  sitA: P({ x: 60, y: 40, r: 180, o: 1 }),
  bag: P({ x: K6_BAG[0], y: K6_BAG[1], o: 1 }),
  flap: P({ x: K6_BAG[0], y: K6_BAG[1], o: 1 }),
  wallL: { x: 38, y: 22, r: 0, len: 78, o: 1 },
  wallR: { x: 82, y: 22, r: 0, len: 78, o: 1 },
  wallB: { x: 38, y: 22, len: 44, o: 1 },
  grid: { s: 0.9, o: 0.06 },
  ambient: 0.02,
  wedge: { focal: 50, o: 1 },
  band: { dist: 2.5, o: 1 },
};

/* K7 — the bag opens, and three battery flashes take the three places the studio strobes
   stood in. Everything K1 and K7 have in common is written once, in K1: the sitter, the
   camera, the tripod, the three light positions, the three pool strengths and the eight
   egg layers are the SAME NUMBERS, not a second copy of them. The only differences are
   the heads on the stands, the absence of cables and where the continuous lights are.
   That is "positions are the constant, equipment is the variable", shown. */
const K7_BAG = [40, 84];
const K7 = {
  ...K1,
  ...unit(1, ...STUDIO.lights[0], ...STUDIO.sitter, { head: "flash", cable: 0 }),
  ...unit(2, ...STUDIO.lights[1], ...STUDIO.sitter, { head: "flash", cable: 0 }),
  ...unit(3, ...STUDIO.lights[2], ...STUDIO.sitter, { head: "flash", cable: 0 }),
  con1: { ...aim0([44, 26]), o: 1 },
  con2: { ...aim0([76, 26]), o: 1 },
  qc1: 0.3, qc2: 0.3,
  /* The bag is open, its flap swung back about its own hinge. The flap's hinge is its
     straight back edge, 0.6 units behind the anchor the pose places it by, so a 180°
     turn about that anchor moves the hinge 1.2 units and the host has to be translated
     back by the same amount or the lid detaches from the bag. */
  bag: P({ x: K7_BAG[0], y: K7_BAG[1], o: 1 }),
  flap: P({ x: K7_BAG[0], y: K7_BAG[1] - 1.2, r: 180, o: 1 }),
  ...stow(...K7_BAG, ["lensZ", "cam2"]),
  lblPlaces: 1,
};

/* The ten keyframes. Pin A runs K0 → K3b; pin B runs K4a → K7. */
export const POSES = { K0, K1, K2, K3, K3b, K4a, K4b, K5, K6, K7 };

/* Plates-only depictions (§6.2). The plates edition is not "animations off": it says in
   one still what the motion says over time, and three keyframes show one thing the scrub
   pose cannot. Merged over the keyframe pose for the STATIC plan only, never for the
   runtime, so the two renderers still agree on everything the scrub actually draws. */
export const PLATES = {
  /* "The 85mm on the camera; the zoom drawn beside the bag." In the scrub the zoom is
     inside the bag by now, which on a still plan looks like a lens that was lost. */
  K5: { lensZ: P({ x: 62, y: 90, o: 0.4 }) },
  /* "The three rings drawn under the three flashes." In the scrub they have faded,
     because the flashes have covered them. */
  K7: { rings: { o: 0.4 } },
};

/* ---- the segment tables (§4.3) -----------------------------------------------
   Pin A is 210svh of travel, pin B is 260svh. A segment is a hold (from === to, nothing
   moves) or a move between two keyframes. Every hold is at least 4% of its pin, and the
   first and last segment of each pin is a hold or a slow build, so the stage is never
   mid-move as it pins or releases. */
const seg = (a, b, from, to, id) => ({ a, b, from, to: to || from, id: id || null });

export const SEGMENTS = {
  A: [
    seg(0.00, 0.14, "K0", "K1", "L"),
    seg(0.14, 0.22, "K1"),
    seg(0.22, 0.40, "K1", "K2", "T1"),
    seg(0.40, 0.48, "K2"),
    seg(0.48, 0.80, "K2", "K3", "T2"),
    seg(0.80, 0.84, "K3"),
    seg(0.84, 0.93, "K3", "K3b", "T3"),
    seg(0.93, 1.00, "K3b"),
  ],
  B: [
    seg(0.00, 0.06, "K4a"),
    seg(0.06, 0.22, "K4a", "K4b", "T4"),
    seg(0.22, 0.30, "K4b"),
    seg(0.30, 0.44, "K4b", "K5", "T5"),
    seg(0.44, 0.52, "K5"),
    seg(0.52, 0.70, "K5", "K6", "T6"),
    seg(0.70, 0.77, "K6"),
    seg(0.77, 0.92, "K6", "K7", "T7"),
    seg(0.92, 1.00, "K7"),
  ],
};

/* The two pins (§2.2, §2.4). A pin is a track of `travel` svh holding one sticky stage,
   so its scroll travel is `travel` minus the 100svh the stage occupies. The scenes listed
   are the plates that live inside that track in reading order, which is how the scrub
   edition knows which photographs and which sentences belong to which pin — the plates
   edition is the same DOM and does not care.

   `kfs` is the pin's keyframes in order. It is not a second copy of the segment table: the
   check at the foot of this file refuses a list that does not match the keyframes the
   segments actually name, in the order they first appear. */
export const PINS = {
  A: { scenes: [1, 2], travel: 310, kfs: ["K0", "K1", "K2", "K3", "K3b"] },
  B: { scenes: [3, 4, 5], travel: 360, kfs: ["K4a", "K4b", "K5", "K6", "K7"] },
};

/* ---- the windows (§4.5) ------------------------------------------------------
   Fractions of a transition during which a lane moves. Outside its window a lane rests at
   the nearer keyframe's pose, which is what makes "one group moves at a time, in a fixed
   order — light off, then equipment, then camera, then light on, then the photograph
   answers" a property of the table rather than of the code.

   ONE EXTENSION TO §4.1, AND WHY. The model as written gives a lane one window per
   transition, which can only express a monotonic move. Three things in §4.5 are not
   monotonic, and all three are load-bearing:

     • the key and fill pools drop to their modelling level in T1 and come back up;
     • a battery flash GROWS out of a folding softbox in T2 and then travels into the bag,
       so its opacity goes 0 → 1 → 0 inside one transition;
     • the strobe heads drop to the 0.40 footprint and only then recede with the floor.

   A window may therefore be `[a, b]` or `[a, b, via]`, where `via` is a complete pose of
   the lane's own shape that the lane passes through at the window's midpoint: from → via
   over the first half, via → to over the second. It is six lines in poseAt, it keeps
   every beat in the table rather than in code, and it still reproduces both keyframes
   exactly. A `via` that does not carry every key of its lane would interpolate against
   undefined and write NaN into a transform, so the check at the foot of this file refuses
   one (trap 15). */
const W = (o) => o;

/* The waypoints. Each is a complete pose of its lane's shape.
   MODEL: the modelling lamp — a strobe's pool at the level where the light can be seen
   before it is fired, which is what §4.5's "15%" names.
   ON_STAND(i): the battery flash full size on its stand, before it travels to the bag.
   FOOT(lane): a strobe head or the tripod at the 0.40 footprint, still in place, before
   the floor carries it away. */
const MODEL = 0.15;
const ON_STAND = (i) => P({ x: K2[`l${i}`].x, y: K2[`l${i}`].y, r: K2[`l${i}`].r, o: 1 });
const FOOT = (pose) => P({ ...pose, o: 0.4 });

export const WINDOWS = {
  /* K0 → K1: the only transition that is opacity alone, and it is first on purpose — the
     visitor learns what a pool means before anything moves. The actors rise off the 0.40
     floor across the modelling-lamp window, so the lamp is what lets the room be seen. */
  L: W({
    cam: [0, 0.12], tripod: [0, 0.12], lensP: [0, 0.12], lensZ: [0, 0.12], cam2: [0, 0.12],
    l1: [0, 0.12], l2: [0, 0.12], l3: [0, 0.12],
    l1b: [0, 0.12], l2b: [0, 0.12], l3b: [0, 0.12],
    c1: [0, 0.12], c2: [0, 0.12], c3: [0, 0.12],
    con1: [0, 0.12], con2: [0, 0.12], bag: [0, 0.12], flap: [0, 0.12], sitA: [0, 0.12],
    wallL: [0, 0.12], wallR: [0, 0.12], wallB: [0, 0.12], grid: [0, 0.12],
    eB: [0, 0.12], eS: [0, 0.12],
    pk1: [0.12, 0.30], lblK: [0.12, 0.30], litA: [0.12, 0.30], spill: [0.12, 0.30],
    eT: [0.20, 0.36], eC: [0.20, 0.36], eK: [0.20, 0.36],
    pk2: [0.44, 0.60], lblF: [0.44, 0.60], eF: [0.52, 0.66],
    pk3: [0.74, 0.90], lblR: [0.74, 0.90], eR: [0.80, 0.95],
  }),
  /* T1: the same three lights, a different job. The lens exchange is two translates along
     one axis and no cross-fade — it is a physical swap. Light 3's 135° turn is a real
     continuous rotation, and it is why the scene is drawn from above. */
  T1: W({
    sitA: [0.10, 0.55], sitB: [0.10, 0.55], cam: [0.10, 0.55], tripod: [0.10, 0.55],
    lensP: [0.15, 0.50], lensZ: [0.15, 0.50], wedge: [0.15, 0.50],
    l1: [0.25, 0.75], l1b: [0.25, 0.75], c1: [0.25, 0.75],
    l2: [0.25, 0.75], l2b: [0.25, 0.75], c2: [0.25, 0.75],
    l3: [0.30, 0.75], l3b: [0.30, 0.75], c3: [0.30, 0.75],
    con1: [0.45, 0.80], con2: [0.45, 0.80], qc1: [0.45, 0.80], qc2: [0.45, 0.80],
    /* every pool drops to the modelling level while the lights travel, and comes back up
       once they have stopped: the room is never bright while something is crossing it */
    pk1: [0.00, 1, MODEL], pk2: [0.00, 1, MODEL], pk3: [0.00, 1, 0],
    litA: [0.00, 1, MODEL],
    lblR: [0.78, 0.90], lblK: [0.78, 1], lblF: [0.78, 1],
    lblKo: [0.78, 1], lblFo: [0.78, 1],
    eW: [0.82, 1], eT: [0.82, 1], eC: [0.82, 1], eK: [0.82, 1], eF: [0.82, 1],
    eR: [0.82, 1], egg2: [0.82, 1],
  }),
  /* T2: pack and leave. The hero — 32% of pin A, about 67svh of scroll. A softbox becomes
     a flash. A room becomes a lawn. A cable becomes nothing. */
  T2: W({
    pk1: [0, 0.12], pk2: [0, 0.12], pk3: [0, 0.12], qc1: [0.04, 0.12], qc2: [0.04, 0.12],
    litA: [0, 0.12], spill: [0, 0.12],
    lblK: [0, 0.12], lblF: [0, 0.12], lblR: [0, 0.12],
    eW: [0, 0.10], eT: [0, 0.10], eC: [0, 0.10], eK: [0, 0.10], eF: [0, 0.10],
    eR: [0, 0.10],
    /* THE EGG LOSES ITS LIGHT HERE AND ITS FORM LATER, AND THAT IS WHAT FILLS THE MAT.
       The light's six layers go in the first tenth, which is right: the pools are out by
       0.12 and a highlight that outlived its pool would be false. But the base, the shadow
       side and the second egg used to go with them, at [0.06, 0.14] — so from 0.14 of T2
       the mat held nothing at all, and with the sentences changing over at 0.12 the whole
       right half of the stage was empty for 355px of the hero transition, the mat alone
       for 484px. That is where a visitor asks what happened.

       An unlit egg on a table IS the designed state this section opens in:
       dark-and-type §3.5's K0 row is "the mat holding only the egg's base and shadow-side
       layers", and K0 is what the first 12% of pin A shows. Pack and leave is the same
       state reached from the other side — the lights are off, and the egg has not been
       moved. So the two form layers hold at full strength while the kit goes into the bag,
       and they leave with the ROOM rather than with the LIGHT: 0.56 is 0.0375 of the pin
       after the walls start to swing at 0.52, which is §4.5's own "cause, then effect"
       interval, and they are gone by 0.70, before the arch and the guests arrive at 0.60
       to 0.90 and well before the first real photograph develops at 0.94. An egg on a
       studio table over a plan of a lawn would be a lie about which scene it is in.

       egg2 travels with them, not with the light: K2 draws two eggs because there are two
       sitters, and the two sitters are still in the room until 0.60. One of a pair
       vanishing while the other stayed would be the only unexplained thing in the
       transition. The mat is now empty from 0.70 to 0.94 — 145px at 1440 × 900, the
       SHORTEST of the three deliberate voids rather than twice the longest. */
    eB: [0.56, 0.70], eS: [0.56, 0.70], egg2: [0.56, 0.70],
    c1: [0.10, 0.20], c2: [0.13, 0.23], c3: [0.16, 0.26],
    /* the softbox folds toward its head while the flash grows from the same anchor, then
       the flash flies to the bag: one anchor, two glyphs, and for the middle of it both
       are on screen, so the big head is seen becoming the small one */
    l1b: [0.20, 0.44], l2b: [0.24, 0.48], l3b: [0.28, 0.52],
    l1f: [0.20, 0.66, ON_STAND(1)], l2f: [0.24, 0.66, ON_STAND(2)],
    l3f: [0.28, 0.66, ON_STAND(3)],
    /* the heads and stands do not leave: they drop to the footprint and only then does
       the floor carry them away */
    l1: [0.34, 0.80, FOOT(K2.l1)], l2: [0.34, 0.80, FOOT(K2.l2)],
    l3: [0.34, 0.80, FOOT(K2.l3)], tripod: [0.34, 0.80, FOOT(K2.tripod)],
    lblStays: [0.34, 0.80, 1],
    bag: [0.40, 0.66], flap: [0.40, 0.66], con1: [0.40, 0.66], con2: [0.40, 0.66],
    lensP: [0.43, 0.69], cam2: [0.43, 0.69],
    wallL: [0.52, 0.86], wallR: [0.52, 0.86], wallB: [0.52, 0.70],
    grid: [0.52, 0.86], ambient: [0.52, 0.86], horizon: [0.56, 0.80],
    arch: [0.60, 0.90], sitA: [0.60, 0.90], sitB: [0.60, 0.90], guests: [0.60, 0.90],
    cam: [0.66, 0.94], lensZ: [0.66, 0.94], wedge: [0.66, 0.94], band: [0.70, 0.94],
  }),
  /* T3: one view becomes two. */
  T3: W({
    flap: [0.10, 0.45], cam2: [0.10, 0.45],
    wedge: [0.40, 0.80], wedge2: [0.40, 0.80],
    lblCam2: [0.70, 1],
  }),
  /* T4: a wide frame becomes its own centre. The camera does not move, and the stillness
     of the f-number, the shutter and the ISO beside the rolling focal length is part of
     what is being shown. */
  T4: W({ wedge: [0.25, 0.90], band: [0.25, 0.90] }),
  /* T5: the zoom becomes the prime. A wide slice of sharpness becomes a thin one, and
     nothing else moves while it does. */
  T5: W({
    sitB: [0.08, 0.40], fam1: [0.08, 0.40], fam2: [0.08, 0.40], fam3: [0.08, 0.40],
    street: [0.08, 0.40], sun: [0.08, 0.40], sweep: [0.08, 0.40],
    lensZ: [0.20, 0.60], lensP: [0.20, 0.60], flap: [0.20, 0.60], bag: [0.20, 0.60],
    wallL: [0.30, 0.75], wallR: [0.30, 0.75], arch: [0.30, 0.75],
    grid: [0.30, 0.75], ambient: [0.30, 0.75],
    wedge: [0.45, 0.90], band: [0.45, 0.90], cam: [0.45, 0.90],
  }),
  /* T6: daylight becomes a room. One number climbs; the one beside it stays. */
  T6: W({
    arch: [0, 0.12], band: [0.40, 0.80],
    lensP: [0.08, 0.40], lensZ: [0.08, 0.40], flap: [0.08, 0.40], wedge: [0.08, 0.40],
    sun: [0.30, 0.75], sweep: [0.30, 0.75], ambient: [0.30, 0.75],
    wallL: [0.30, 0.75], wallR: [0.30, 0.75], wallB: [0.30, 0.75],
    grid: [0.30, 0.75], cam: [0.30, 0.75], bag: [0.30, 0.75],
  }),
  /* T7: the bag opens. The three places come back and small lights take them, in the
     order key, fill, rim. No pool arrives with them — a flash has no modelling lamp, and
     that difference from scene 01 is shown by its absence until the hold fires. */
  T7: W({
    band: [0, 0.12],
    sitA: [0.05, 0.40], cam: [0.05, 0.40], tripod: [0.05, 0.40], wedge: [0.05, 0.40],
    lensZ: [0.05, 0.40], lensP: [0.05, 0.40],
    wallL: [0.05, 0.40], wallR: [0.05, 0.40], wallB: [0.05, 0.40],
    grid: [0.05, 0.40], ambient: [0.05, 0.40],
    rings: [0.20, 0.40], lblPlaces: [0.20, 0.40],
    bag: [0.30, 0.55], flap: [0.30, 0.55], con1: [0.30, 0.55], con2: [0.30, 0.55],
    qc1: [0.35, 0.58], qc2: [0.35, 0.58],
    l1: [0.40, 0.62], l1f: [0.40, 0.62],
    l2: [0.50, 0.72], l2f: [0.50, 0.72],
    l3: [0.60, 0.85], l3f: [0.60, 0.85],
    lblK: [0.85, 1], lblF: [0.85, 1], lblR: [0.85, 1],
    lblKo: [0.85, 1], lblFo: [0.85, 1], lblRo: [0.85, 1],
    /* NO POOLS IN THIS TRANSITION. §4.5 says so in as many words — "a flash has no
       modelling lamp, and that difference from scene 01 is shown by its absence" — and
       then: "the K7 hold fires (4.6): the three pools come up in order and the egg is
       lit, layer by layer". So the light is the hold's, not the scroll's, and these
       windows exist only so the lane still reaches K7's value by the time the hold
       begins; the runtime's fire overrides them with a staggered rise in time, which is
       what dark-and-type.md §3.5 asks for in place of three pulses.

       THEY ARE STEPS, NOT RAMPS, AND THAT IS THE WHOLE POINT. `[1, 1]` is a window of
       no width: poseAt's own `w[1] > w[0]` branch holds the lane at K6's value for every
       u < 1 and the lane takes K7's value only on the hold itself, where the fire is
       already scaling it. An earlier attempt at the same thing used `[0.99, 1]` — the
       last hundredth of T7, 0.0015 of pin B, about 3.5px of scroll — and that is not
       "never the thing the visitor watches", it is a second rise. Measured on a trackpad
       step: pk1 reached 0.889 inside that hundredth and the fire, which multiplies these
       lanes by ease2(t) from t = 0 on entering the hold, knocked it back to 0.078 before
       raising it again. dark-and-type §4.6 forbids exactly that dip ("no overshoot and
       no dip"). With the step the scrub never draws the rise at all, so there is one
       rise and it is the fire's — §4.5's "the light is the hold's, not the scroll's",
       made true rather than nearly true. See trap 21.

       Scrub backwards out of the hold and the pools go out in the frame that leaves it,
       which is what §4.6 means by "never on the way back". */
    pk1: [1, 1], pk2: [1, 1], pk3: [1, 1], litA: [1, 1], spill: [1, 1],
    eT: [1, 1], eC: [1, 1], eK: [1, 1], eF: [1, 1], eR: [1, 1],
    eB: [0.88, 1], eS: [0.88, 1],
  }),
};

/* ---- poseAt ------------------------------------------------------------------
   The whole model, in one function, and the one function that exists twice.

   §8.1: "poseAt exists twice: once in run.mjs for the static plans and once in app.js for
   the runtime. They must agree. Keep the function under 60 lines, keep it free of DOM and
   of imports, and have the build fail if the text of the function in app.js (between two
   marker comments) is not byte-identical to the one in run.mjs." The gate that enforces
   that is in src/build.mjs and it reads the two marker comments below. Today there is one
   copy; the gate fails the build the moment app.js grows a second one that is not marked
   or not identical. DO NOT EDIT BELOW WITHOUT COPYING THE RESULT INTO app.js.

   It takes the table as its first argument rather than closing over it, because the
   app.js copy has to be import-free: there the table arrives as JSON parsed out of the
   page. It returns a lane map and never mutates the one it was given; on a hold the lane
   values are the keyframe's own objects, so a caller must not write to them.

   Scrolling backwards runs the same function with a smaller p. Nothing has to be undone. */
/* POSEAT:BEGIN — byte-identical with the copy in src/app.js. */
export function poseAt(T, pin, p) {
  var segs = T.segments[pin];
  if (!segs || !segs.length) throw new Error("poseAt: no pin " + pin);
  var q = p < 0 ? 0 : p > 1 ? 1 : p;
  var seg = segs[segs.length - 1];
  for (var i = 0; i < segs.length; i++) if (q < segs[i].b) { seg = segs[i]; break; }
  var from = T.poses[seg.from], to = T.poses[seg.to];
  if (!from || !to) throw new Error("poseAt: " + (seg.id || seg.from) + " names a missing keyframe");
  var out = {}, lane, key;
  if (seg.from === seg.to) { for (lane in from) out[lane] = from[lane]; return out; }
  var u = (q - seg.a) / (seg.b - seg.a);
  var win = T.windows[seg.id] || {};
  for (lane in from) {
    var w = win[lane] || [0, 1];
    var t = w[1] > w[0] ? (u - w[0]) / (w[1] - w[0]) : (u < w[0] ? 0 : 1);
    t = t < 0 ? 0 : t > 1 ? 1 : t;
    var a = from[lane], b = to[lane];
    if (b === undefined) throw new Error("poseAt: lane " + lane + " is missing from " + seg.to);
    if (w[2] !== undefined) {
      if (t < 0.5) { b = w[2]; t = t * 2; } else { a = w[2]; t = t * 2 - 1; }
    }
    var e = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
    if (typeof a === "number") { out[lane] = a + (b - a) * e; continue; }
    var o = {};
    for (key in a) {
      var x = a[key], y = b[key], d;
      if (key === "r") { d = y - x; o[key] = x + (d - Math.ceil(d / 360 - 0.5) * 360) * e; }
      else if (key === "focal") o[key] = Math.exp(Math.log(x) + (Math.log(y) - Math.log(x)) * e);
      else o[key] = x + (y - x) * e;
    }
    out[lane] = o;
  }
  return out;
}
/* POSEAT:END */

/* The table poseAt is called with. Emitted as one <script type="application/json"> by the
   runtime step; nothing reads it yet (see the head of this file). */
export const TABLE = { poses: POSES, windows: WINDOWS, segments: SEGMENTS };
export const poseJson = () => JSON.stringify(TABLE);

/* The state at a named keyframe, with the plates-only depictions merged in. */
export function plate(kf, extra) {
  const base = POSES[kf];
  if (!base) throw new Error(`run.mjs: no keyframe "${kf}"`);
  return { ...base, ...(PLATES[kf] || {}), ...(extra || {}) };
}

/* ---- the table checks itself -------------------------------------------------
   Four things that are true of this table by construction, asserted at module load so
   that a later edit which breaks one fails `node src/build.mjs` with the lane named
   instead of writing NaN into a transform. CLAUDE.md trap 15: a lookup that returns
   empty when its input is missing will ship. */
(function check() {
  const shape = (v) => (typeof v === "number" ? "n" : Object.keys(v).sort().join(","));
  const names = Object.keys(LANES);

  /* 1. Every lane exists at every keyframe, with one shape. poseAt walks the `from`
        keyframe's keys and reads the same keys off `to`; a lane that gains a key in one
        keyframe interpolates against undefined. */
  for (const lane of names) {
    if (REST[lane] === undefined) throw new Error(`run.mjs: lane "${lane}" has no rest state`);
    const want = shape(REST[lane]);
    for (const [kf, pose] of Object.entries(POSES)) {
      if (pose[lane] === undefined) throw new Error(`run.mjs: ${kf} is missing lane "${lane}"`);
      if (shape(pose[lane]) !== want)
        throw new Error(`run.mjs: ${kf}.${lane} is ${shape(pose[lane])}, rest is ${want}`);
    }
  }
  for (const lane of Object.keys(REST))
    if (!LANES[lane]) throw new Error(`run.mjs: rest state "${lane}" is in no lane table`);

  /* 2. Every window names a real lane, sits inside [0, 1], and any waypoint it carries
        is a complete value of that lane's shape.

        `a === b` is allowed and means a STEP at a: poseAt holds the lane at `from` for
        every u < a and gives it `to` at a, which is how T7 hands its pools to the fire
        instead of racing it (see the note beside those windows). It is `b < a` that is
        meaningless, and a window with a waypoint has to have width for the waypoint to
        be passed through, so both are refused. */
  for (const [tr, win] of Object.entries(WINDOWS))
    for (const [lane, w] of Object.entries(win)) {
      if (!LANES[lane]) throw new Error(`run.mjs: window ${tr}.${lane} names no lane`);
      if (!(w[0] >= 0 && w[1] <= 1 && (w.length > 2 ? w[1] > w[0] : w[1] >= w[0])))
        throw new Error(`run.mjs: window ${tr}.${lane} is [${w[0]}, ${w[1]}]`);
      if (w.length > 2 && shape(w[2]) !== shape(REST[lane]))
        throw new Error(`run.mjs: waypoint ${tr}.${lane} is ${shape(w[2])},`
          + ` lane is ${shape(REST[lane])} — it would interpolate against undefined`);
    }

  /* 3. Both segment tables tile [0, 1] with no gap and no overlap, and name real
        keyframes. A gap would leave poseAt reading the last segment for a p inside it. */
  for (const [pin, segs] of Object.entries(SEGMENTS)) {
    let at = 0;
    for (const s of segs) {
      if (Math.abs(s.a - at) > 1e-9) throw new Error(`run.mjs: pin ${pin} has a gap at ${at}`);
      if (!POSES[s.from] || !POSES[s.to])
        throw new Error(`run.mjs: pin ${pin} segment ${s.id || s.from} names a missing keyframe`);
      if (s.id && !WINDOWS[s.id]) throw new Error(`run.mjs: no windows for ${s.id}`);
      at = s.b;
    }
    if (Math.abs(at - 1) > 1e-9) throw new Error(`run.mjs: pin ${pin} ends at ${at}, not 1`);
  }

  /* 4. The ending. §4.4: the three light positions, the three pool strengths, the camera,
        the sitter, the tripod and the eight egg layers are the SAME NUMBERS at K7 as at
        K1. §8.4 checks this on the rendered page; it is cheaper to refuse to build. */
  for (const lane of ["sitA", "cam", "tripod", "l1", "l2", "l3", "pk1", "pk2", "pk3",
    "litA", "eW", "eT", "eC", "eB", "eS", "eK", "eF", "eR"])
    if (JSON.stringify(POSES.K1[lane]) !== JSON.stringify(POSES.K7[lane]))
      throw new Error(`run.mjs: K7.${lane} is not K1.${lane} — that identity is the ending`);

  /* 5. Each pin's keyframe list is the keyframes its own segments name, in the order they
        first appear, and every scene belongs to exactly one pin. PINS exists so the scrub
        edition can group the plates; a list that drifts from the segment table would put
        a photograph in the pin that never shows it. */
  const scenes = new Set();
  for (const [pin, meta] of Object.entries(PINS)) {
    const want = [];
    for (const s of SEGMENTS[pin]) for (const k of [s.from, s.to])
      if (!want.includes(k)) want.push(k);
    if (want.join(",") !== meta.kfs.join(","))
      throw new Error(`run.mjs: PINS.${pin}.kfs is ${meta.kfs.join(",")},`
        + ` but pin ${pin}'s segments name ${want.join(",")}`);
    for (const i of meta.scenes) {
      if (scenes.has(i)) throw new Error(`run.mjs: scene ${i} is in two pins`);
      scenes.add(i);
    }
  }
  for (const i of [1, 2, 3, 4, 5])
    if (!scenes.has(i)) throw new Error(`run.mjs: scene ${i} is in no pin`);
})();

/* ===============================================================================
   THE RENDERERS

   Both of them call poseAt, which is the point: §8.4's check that the live plan's
   transforms equal the static plan's at every hold is a check that two callers of one
   function agree, not that two drawings agree.

   The static plan is one inline <svg> of <use> elements on a viewBox of 120 × 100 plan
   units, over CSS elements for everything that is a gradient or a hairline rectangle —
   the floor, the pools, the washes, the walls, the wedges, the band, the rings. Plan
   units map to percentages with no pixel maths at all, because the plan is 6:5 and
   120 × 100: one unit is 1/1.2 % of the inline size and 1 % of the block size, which are
   the same number of pixels. That is also why a rotation on any of these is not skewed.

   The live stage will instead give each actor its own absolutely positioned host, because
   transform attributes on <g> inside one large SVG repaint the whole drawing on the main
   thread every tick. Nothing animates here, so one SVG is right here and costs a tenth of
   the markup.
   =============================================================================== */

/* The two sensor widths, by the job the plan gives them rather than by model name: the
   main camera and the second camera. Read from frames.mjs so the angle of view and the
   readout cannot disagree about which body took a frame. */
const SENSOR = { main: SENSOR_MM.r5, second: SENSOR_MM.a6300 };

/* Which glyph draws a lane, for the ghosts in §6.2. Only the lanes a plate ever ghosts
   are here; byId throws on anything else, which is the behaviour wanted. */
const GLYPH_OF = {
  l1: "softbox", l2: "softbox", l3: "softbox",
  cam: "cam", cam2: "cam2", con1: "conlight", con2: "conlight",
  arch: "arch", street: "street", bag: "bag",
};

/* Plan units to percentages. X of a 120-unit inline size, Y of a 100-unit block size. */
const ux = (v) => n(v / 1.2);
const uy = (v) => n(v);
const show = (o) => o > 0.004;

/* One glyph. translate to the plan point, then rotate and scale about it, then bring the
   glyph's own anchor under that point — read off the GLYPHS table, never typed here
   (CONTRACT: nothing the renderer needs in order to place a glyph may be at the call
   site). width and height are required: without them a <use> gives the symbol a viewport
   of 100% × 100% of the plan and its viewBox scales 7 units up to 120. */
function use(id, pose, o = pose.o) {
  if (!show(o)) return "";
  const g = byId(id);
  const sx = pose.sx === undefined ? 1 : pose.sx, sy = pose.sy === undefined ? 1 : pose.sy;
  let tr = `translate(${n(pose.x)} ${n(pose.y)})`;
  if (pose.r) tr += ` rotate(${n(pose.r)})`;
  if (sx !== 1 || sy !== 1) tr += ` scale(${n(sx)} ${n(sy)})`;
  tr += ` translate(${-g.ax} ${-g.ay})`;
  return `<use href="#g-${id}" width="${g.w}" height="${g.h}" transform="${tr}"`
    + (o < 0.999 ? ` opacity="${n(o)}"` : "") + `/>`;
}

/* A light's emitting face, `fo` units in front of its anchor along its heading. The offset
   is read from the glyph table and weighted by which head is actually on, so that a unit
   caught halfway through becoming a flash does not jump its pool 2.5 units forward. */
function faceOf(pose, boxO, flashO) {
  const fb = byId("softbox").fo, ff = byId("flash").fo;
  const w = boxO + flashO;
  const fo = w > 0.001 ? (fb * boxO + ff * flashO) / w : fb;
  return { x: pose.x + fo * Math.sin(pose.r * RAD), y: pose.y - fo * Math.cos(pose.r * RAD), fo };
}

/* A light pool: honey, aimed, under the actors. The element's bottom-centre is both the
   gradient's focus and its rotation origin, so it is placed at the FACE and turned to the
   light's heading. Height 2.65 × the throw puts the light's edge at 1.3 throws — it
   reaches past the subject and stops; width 0.5 × height makes the straight back edge
   about as wide as the face that casts it. Both numbers were fitted on the glyph sheet. */
function pool(face, r, throwU, strength) {
  if (!show(strength) || !(throwU > 0)) return "";
  const H = throwU * 2.65, W = H * 0.5;
  return `<div class="pool" style="inset-inline-start:${ux(face.x - W / 2)}%;`
    + `inset-block-start:${uy(face.y - H)}%;inline-size:${ux(W)}%;block-size:${uy(H)}%;`
    + `opacity:${n(strength)};transform:rotate(${n(r)}deg)"></div>`;
}

/* The angle of view, and the only true angle on the plan: 2·atan(w / 2f), read off the
   focal length in the pose and the sensor width of the body that is holding it. */
const REACH = 150;
function wedge(cam, focal, sensorW, o, extra = "") {
  if (!show(o)) return "";
  const half = aov(focal, sensorW) / 2;
  const spread = REACH * Math.tan(half * RAD);
  const box = `inset-inline-start:${ux(cam.x - spread)}%;inset-block-start:${uy(cam.y - REACH)}%;`
    + `inline-size:${ux(spread * 2)}%;block-size:${uy(REACH)}%;`;
  /* a ghost wedge is its two walnut edges and no fill: the fill at 0.08 of 0.40 is
     nothing, and a div that is never painted is weight for no picture */
  let out = extra ? "" : `<div class="wedge" style="${box}opacity:${n(o * 0.08)};`
    + `transform:rotate(${n(cam.r)}deg)"></div>`;
  for (const s of [-1, 1])
    out += `<div class="wedge-edge${extra}" style="inset-inline-start:calc(${ux(cam.x)}% - 0.5px);`
      + `inset-block-start:${uy(cam.y - REACH)}%;block-size:${uy(REACH)}%;`
      + `opacity:${n(o * 0.7)};transform:rotate(${n(cam.r + s * half)}deg)"></div>`;
  return out;
}

/* The sharp band. Depth of field from the standard formula with a 0.03mm circle of
   confusion and an ASSUMED subject distance held in the pose table; the plan is not to
   scale in distance, so metres are mapped onto the plan by the one distance the drawing
   does fix — camera to subject. Two walnut lines across the wedge and no fill, because
   walnut is always a line. It is labelled "In focus (approximate)" and the number behind
   it is never printed. */
function band(cam, subject, focal, fnumber, distM, sensorW, o) {
  if (!show(o) || !(distM > 0)) return "";
  const half = aov(focal, sensorW) / 2, t = Math.tan(half * RAD);
  const perM = dist(cam.x, cam.y, subject.x, subject.y) / distM;
  const d = dof(focal, fnumber, distM);
  const edge = (m) => {
    const du = Math.min(m * perM, REACH);
    return `<div class="band" style="inset-inline-start:calc(${ux(cam.x)}% - ${ux(du * t)}%);`
      + `inset-block-start:${uy(cam.y - du)}%;inline-size:${ux(du * t * 2)}%;`
      + `block-size:${uy(du)}%;opacity:${n(o)};transform:rotate(${n(cam.r)}deg)"></div>`;
  };
  return edge(d.near) + (Number.isFinite(d.far) ? edge(d.far) : "");
}

/* ---- the plan ----------------------------------------------------------------
   One keyframe's floor, drawn from its pose state. `t` is the locale lookup, used only
   for the words that sit OVER the plan — the three light roles and the three scene
   labels. They are HTML, placed from the pose table, not from the drawing: CONTRACT
   rule 1, no words of any kind inside any SVG.

   `ghost` is another state drawn at the 0.40 floor underneath, with a hairline joining
   each ghosted actor to where it stands now. That is how the plates edition says what the
   motion says: §6.2 draws both ends of a change on one plan. */
export function renderPlan(st, opts = {}) {
  const { t, ghost, ghostLanes = [], ghostWedge, label, sensorW = SENSOR.main, fnumber } = opts;
  /* opts.ghostEnv is read further down, where the walls are drawn. */
  const lights = [1, 2, 3];
  let css = "";
  let svg = "";

  /* ground: grid, the ink wash that stands for daylight, the sun and its sweep */
  if (show(st.grid.o))
    css += `<div class="floor" style="opacity:${n(st.grid.o)};transform:`
      + `translate(${ux(st.cam.x * (1 - st.grid.s))}%,${uy(st.cam.y * (1 - st.grid.s))}%)`
      + ` scale(${n(st.grid.s)})"></div>`;
  if (show(st.ambient))
    css += `<div class="ambient" style="opacity:${n(st.ambient)}"></div>`;
  if (show(st.sweep))
    css += `<div class="sweep" style="inset-inline-start:${ux(st.sun.x - 100)}%;`
      + `inset-block-start:${uy(st.sun.y - 100)}%;inline-size:${ux(200)}%;`
      + `block-size:${uy(200)}%;opacity:${n(st.sweep)}"></div>`;
  if (show(st.sun.o))
    css += `<div class="sundisc" style="inset-inline-start:${ux(st.sun.x - 5)}%;`
      + `inset-block-start:${uy(st.sun.y - 5)}%;opacity:${n(st.sun.o)}"></div>`;

  /* pools, under the actors: in the penumbra the ink hairline carries a glyph and in the
     hot core the tone fill carries it as a silhouette, and one of the two is always
     above 3:1 */
  for (const i of lights) {
    const u = st[`l${i}`], f = faceOf(u, st[`l${i}b`].o, st[`l${i}f`].o);
    css += pool(f, u.r, u.th - f.fo, st[`pk${i}`]);
  }
  for (const [k, c] of [["qc1", "con1"], ["qc2", "con2"]]) {
    const u = st[c], fo = byId("conlight").fo;
    const f = { x: u.x + fo * Math.sin(u.r * RAD), y: u.y - fo * Math.cos(u.r * RAD), fo };
    css += pool(f, u.r, u.th - fo, st[k]);
  }

  /* walls, the back wall, the horizon. With ghostEnv the other state's walls and sun are
     drawn under them at the 0.40 floor — that is how K6's plate shows the hedges it used
     to be and the sun that has gone (§6.2). */
  const wall = (w, cls = "") => (show(w.o)
    ? `<div class="wall${cls}" style="inset-inline-start:calc(${ux(w.x)}% - 0.5px);`
      + `inset-block-start:${uy(w.y)}%;inline-size:1px;block-size:${uy(w.len)}%;`
      + `opacity:${n(w.o)};transform-origin:50% 0;transform:rotate(${n(w.r)}deg)"></div>` : "");
  if (opts.ghostEnv && ghost) {
    /* a ghosted wall is dashed, not dimmer: --rule-strong is already ink at 0.40, which
       IS the opacity floor, so fading it again lands at 0.16 and below anything the
       amendment means to be seen */
    for (const w of [ghost.wallL, ghost.wallR]) css += wall(w, " is-ghost");
    if (show(ghost.sun.o))
      css += `<div class="sundisc is-ghost" style="inset-inline-start:${ux(ghost.sun.x - 5)}%;`
        + `inset-block-start:${uy(ghost.sun.y - 5)}%;opacity:0.4"></div>`;
  }
  for (const w of [st.wallL, st.wallR]) css += wall(w);
  if (show(st.wallB.o))
    css += `<div class="wall" style="inset-inline-start:${ux(st.wallB.x)}%;`
      + `inset-block-start:calc(${uy(st.wallB.y)}% - 0.5px);inline-size:${ux(st.wallB.len)}%;`
      + `block-size:1px;opacity:${n(st.wallB.o)}"></div>`;
  if (show(st.horizon.o))
    css += `<div class="wall" style="inset-inline-start:0;`
      + `inset-block-start:calc(${uy(st.horizon.y)}% - 0.5px);inline-size:100%;block-size:1px;`
      + `opacity:${n(st.horizon.o)};transform:scaleX(${n(st.horizon.sx)})"></div>`;

  /* the three places the studio lights stood in */
  if (show(st.rings.o))
    for (const [x, y] of STUDIO.lights)
      css += `<div class="ring" style="inset-inline-start:${ux(x - 4)}%;`
        + `inset-block-start:${uy(y - 4)}%;opacity:${n(st.rings.o)}"></div>`;

  /* the wedges and the band */
  if (ghostWedge) css += wedge(st.cam, ghostWedge, sensorW, 0.4, " is-ghost");
  css += wedge(st.cam, st.wedge.focal, sensorW, st.wedge.o);
  if (show(st.wedge2.o)) css += wedge(st.cam2, st.wedge2.focal, SENSOR.second, st.wedge2.o);
  if (fnumber)
    css += band(st.cam, st.sitA, st.wedge.focal, fnumber, st.band.dist, sensorW, st.band.o);

  /* the drawing. Ghosts first, then the hairlines that join them to the present, then
     everything in the order one thing stands in front of another. */
  if (ghost) {
    for (const lane of ghostLanes) svg += use(GLYPH_OF[lane], ghost[lane], 0.4);
    for (const lane of ghostLanes) {
      const a = ghost[lane], b = st[lane];
      if (!show(a.o) || !show(b.o) || dist(a.x, a.y, b.x, b.y) < 1) continue;
      svg += `<line class="gh" x1="${n(a.x)}" y1="${n(a.y)}" x2="${n(b.x)}" y2="${n(b.y)}"`
        + ` vector-effect="non-scaling-stroke"/>`;
    }
  }
  svg += use("street", st.street) + use("guests", st.guests) + use("arch", st.arch);
  svg += use("bag", st.bag) + use("bag-flap", st.flap);

  /* cables: angle and length solved from the unit and its own socket, every frame. The
     plug is its own glyph so the cable can scale without the plug being stretched with it,
     and it takes the SAME heading, so the cord runs into the plug's body rather than past
     a dot sitting on the wall. */
  for (const i of lights) {
    const u = st[`l${i}`], c = st[`c${i}`], [sx, sy] = SOCKETS[i - 1];
    const r = n(Math.atan2(sy - u.y, sx - u.x) / RAD);
    if (show(c.o))
      svg += use("cable", { x: u.x, y: u.y, r,
        sx: (c.sx * dist(u.x, u.y, sx, sy)) / 10, sy: 1 }, c.o);
    svg += use("plug", { x: sx, y: sy, r }, c.po);
  }

  /* each light unit: its stand, then whichever head it is wearing, then that head's face
     at the strength the pool is painted at. The head lanes carry only scale and opacity —
     where the unit IS, is the unit's own pose, or a head caught mid-fold would be left
     behind as the stand recedes. */
  for (const i of lights) {
    const u = st[`l${i}`], b = st[`l${i}b`], f = st[`l${i}f`];
    svg += use("stand", u);
    svg += use("softbox", { ...u, sx: b.sx, sy: b.sy }, b.o);
    svg += use("softbox-face", { ...u, sx: b.sx, sy: b.sy }, b.o * st[`pk${i}`]);
    svg += use("flash", { ...u, sx: f.sx, sy: f.sy }, f.o);
    svg += use("flash-face", { ...u, sx: f.sx, sy: f.sy }, f.o * st[`pk${i}`]);
  }
  for (const [c, k] of [["con1", "qc1"], ["con2", "qc2"]]) {
    svg += use("conlight", st[c]);
    svg += use("conlight-face", st[c], st[c].o * st[k]);
  }

  /* people, and the one place the plan shows a consequence on a person rather than on
     the floor: a --sun-hi crescent on whichever side the key light is */
  const key = st.l1;
  for (const lane of ["fam1", "fam2", "sitA", "sitB", "fam3"]) {
    const p = st[lane];
    svg += use("person", p);
    if (show(st.litA) && show(p.o))
      svg += use("person-lit", { x: p.x, y: p.y, r: head(p.x, p.y, key.x, key.y) },
        st.litA * p.o);
  }
  svg += use("tripod", st.tripod) + use("cam", st.cam);
  svg += use("lens-zoom", st.lensZ) + use("lens-prime", st.lensP) + use("cam2", st.cam2);

  /* the words over the plan, in HTML */
  let words = "";
  const word = (text, x, y, cls = "") =>
    `<span class="plan__lbl ${cls}" style="inset-inline-start:${ux(x)}%;`
    + `inset-block-start:${uy(y)}%">${text}</span>`;
  if (t) {
    for (const [i, k] of [[1, "lblK"], [2, "lblF"], [3, "lblR"]]) {
      const o = st[k], off = st[`${k}o`], u = st[`l${i}`];
      if (show(o)) words += word(t(`run.role.${["key", "fill", "rim"][i - 1]}`),
        u.x + off.dx, u.y + off.dy);
    }
    const mid = (ls) => [ls.reduce((s, l) => s + st[l].x, 0) / ls.length,
      ls.reduce((s, l) => s + st[l].y, 0) / ls.length];
    if (show(st.lblStays)) words += word(t("run.label.stays"), ...mid(["l1", "l2", "l3"]));
    if (show(st.lblPlaces))
      words += word(t("run.label.same_places"), STUDIO.lights[1][0] - 4, STUDIO.lights[1][1] + 6);
    if (show(st.lblCam2)) words += word(t("run.label.second_camera"), st.cam2.x - 6, st.cam2.y + 5);
    if (show(st.band.o) && fnumber) words += word(t("run.label.sharp"), 2, 4, "is-quiet");
  }

  return `<div class="plan"${label
    ? ` role="img" aria-label="${label}"` : ' aria-hidden="true"'}>${css}`
    + `<svg class="plan__draw" viewBox="0 0 ${PLAN.w} ${PLAN.h}" aria-hidden="true"`
    + ` focusable="false">${svg}</svg>${words}</div>`;
}

/* ---- the mat -----------------------------------------------------------------
   §3.4. The plan keyframes have no photograph — there is no studio frame in the
   repository — and a drawn face in four flat tones is the likeliest thing in this section
   to look amateur, so the mat shows what photographers actually test light on. Eight
   layers, lit by the same numbers that light the plan. */
function eggSvg(o, scale = 1) {
  const layers = EGG_LAYERS
    .map((id) => use(id, { x: 15, y: 34 }, (o[id] === undefined ? 0 : o[id]) * scale))
    .join("");
  return `<svg class="egg" viewBox="0 0 30 40" aria-hidden="true" focusable="false">`
    + `${layers}</svg>`;
}
const eggOf = (st) => ({
  "egg-wall": st.eW, "egg-table": st.eT, "egg-cast": st.eC, "egg-base": st.eB,
  "egg-shadow": st.eS, "egg-key": st.eK, "egg-fill": st.eF, "egg-rim": st.eR,
});

/* The strip of three small eggs beside K1's: key only; key and fill; key, fill and rim.
   Same symbol, different layer opacities, so it costs almost nothing — and it is how the
   plates edition says the thing the lights coming on one at a time said. */
function eggStrip(st) {
  const base = eggOf(st);
  const steps = [
    { ...base, "egg-fill": 0, "egg-rim": 0 },
    { ...base, "egg-rim": 0 },
    base,
  ];
  return `<div class="eggstrip">${steps.map((o) => eggSvg(o)).join("")}</div>`;
}

/* ---- the readout -------------------------------------------------------------
   Every number in it comes from frames.mjs. The notation around them — mm, f/, ISO, 1/,
   the arrow between a pair — is not translated and is not in the locale files, for the
   same reason "$999" is identical in both: §9's own Chinese copy writes "{f1}mm",
   "f/{n1}" and "ISO {iso1}" verbatim, so these are symbols, not words. */
const ARROW = "→";
const esc = (s) => String(s).replace(/[&<>"]/g,
  (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

/* The lens opening, drawn to one common scale across the whole section: 1mm of entrance
   pupil is 1.03px, so the 85 at f/2 really is nine times the area of the 24 at f/5. A
   walnut outline with walnut at 0.25 inside, so it reads as a decision growing and not
   as a light. */
const disc = (mm, hollow = false) =>
  `<i class="disc${hollow ? " disc--ring" : ""}" style="--d:${n(mm * 1.03)}px"></i>`;

const cell = (v, hold = false) =>
  `<span class="readout__c${hold ? " is-held" : ""}">${esc(v)}</span>`;
const arrow = () => `<span class="readout__a" aria-hidden="true">${ARROW}</span>`;
const focalCell = (f) => `<b class="readout__f">${esc(f)}<i>mm</i></b>`;

/* One frame's line: the disc, the focal length large, then the exposure in label type. */
function readoutOne(fr, { hollow = false, body = "" } = {}) {
  return disc(fr.pupilMm, hollow) + focalCell(fr.f) + cell(`f/${fr.n}`) + cell(fr.shutter)
    + cell(`ISO ${fr.iso}`) + (fr.clock ? cell(fr.clock) : "") + (body ? cell(body) : "");
}

/* A pair's line. A cell the two frames share is printed ONCE and marked held — which is
   the whole of scenes 03 and 05: at 40mm and 64mm the f-number, the shutter and the ISO
   do not move, and between 17:23 and 19:07 the f-number does not move while the ISO goes
   up by a factor of 62.5. The stillness is the point, so the markup has to show it. */
function readoutPair(a, b, chip) {
  const pair = (x, y, fmt) => (x === y ? cell(fmt(x), true) : cell(fmt(x)) + arrow() + cell(fmt(y)));
  let out = disc(a.pupilMm) + disc(b.pupilMm);
  out += a.f === b.f ? focalCell(a.f) : focalCell(a.f) + arrow() + focalCell(b.f);
  out += pair(a.n, b.n, (v) => `f/${v}`);
  out += pair(a.shutter, b.shutter, (v) => v);
  out += pair(a.iso, b.iso, (v) => `ISO ${v}`);
  if (a.clock && b.clock) out += cell(a.clock) + arrow() + cell(b.clock);
  if (chip) out += `<span class="chip">${esc(chip)}</span>`;
  return out;
}

/* ---- placeholders ------------------------------------------------------------
   §9's copy carries {f1}, {n1}, {iso1}, {n}, {h}, {m}, {app}. Every one is filled from
   frames.mjs or from content/shared.json. An unknown name, or a name with nothing behind
   it, throws with the key: a string that reached the page still holding a brace would be
   a build that shipped a template (trap 15), and gate 1 in src/build.mjs checks the
   rendered page for exactly that as a second line of defence. */
export function fill(key, s, vars) {
  return String(s).replace(/\{([a-z][a-z0-9_]*)\}/gi, (_, name) => {
    if (!(name in vars))
      throw new Error(`run.mjs: ${key} wants {${name}}, which this slot does not supply`
        + ` — it has ${Object.keys(vars).join(", ") || "nothing"}`);
    const v = vars[name];
    if (v === undefined || v === null || v === "")
      throw new Error(`run.mjs: ${key} wants {${name}} and it is empty`);
    return esc(v);
  });
}

/* ---- the plates --------------------------------------------------------------
   §6.2. The plates edition is the base HTML: it is what the build writes, what a crawler
   reads, what a visitor without JavaScript gets, what prefers-reduced-motion gets and
   what the motion toggle switches to. It is not "animations off" — it is a proof book,
   and each row below is one of §6.2's changes said by drawing both ends of it at once.

   `kf` is the keyframe whose pose the plan is composed from; `slots` are the frames.mjs
   slots whose photographs and numbers it carries; `ghost` is the keyframe drawn at the
   0.40 floor underneath. Nothing here holds a capture number. */
const PLATES_SPEC = [
  { scene: 1, kf: "K1", tag: "plan", lens: "rf85",
    call: "run.k1.call", why: "run.k1.why", kit: "run.k1.kit", strip: true },
  /* "K2's plan draws each light at its new position at full weight and at its K1 position
     as a ghost, joined by a hairline. Same for the camera." */
  { scene: 1, kf: "K2", tag: "plan", lens: "rf2470",
    call: "run.k2.call", why: "run.k2.why", kit: "run.k2.kit",
    ghost: "K1", ghostLanes: ["l1", "l2", "l3", "cam"] },
  /* Pack and leave, composed by the build from the same pose function at u = 0.5. It
     carries a tag and nothing else: it is a drawing with no photograph in it, and
     "Plan, not a photograph" is the one line true of every inch of this transition. In the
     scrub edition that tag is also what stands in the text cell between t2 and t3 — see
     TEXT_CUES.t2b in stage.mjs for the 351px it answers. */
  { scene: 2, pin: "A", at: 0.5, of: "T2", plan_only: true, cue: "t2b" },
  { scene: 2, kf: "K3b", tag: "file", slots: ["k3", "k3b"], rows: 2,
    call: "run.k3.call", why: "run.k3.why" },
  /* "One plan with the 64mm wedge solid and the 40mm wedge as a ghost outline around it;
     the trucks visibly between the two." */
  { scene: 3, kf: "K4b", tag: "file", slots: ["k4a", "k4b"], pair: "k4", ticks: true,
    ghostFocal: "k4a", calls: ["run.k4a.call", "run.k4b.call"], why: "run.k4.why" },
  { scene: 4, kf: "K5", tag: "file", slots: ["k5"], alsoDisc: "k4b",
    call: "run.k5.call", why: "run.k5.why" },
  { scene: 5, kf: "K6", tag: "file", slots: ["k6a", "k6b"], pair: "k6",
    ghost: "K5", ghostEnv: true, call: "run.k6.call", why: "run.k6.why" },
  /* "K1's plan is repeated beside it at half size, so the two can be compared without
     scrolling back." */
  { scene: 5, kf: "K7", tag: "plan", lens: "rf85", beside: "K1",
    call: "run.k7.call", why: "run.k7.why", kit: "run.k7.kit" },
];

/* ---- the section -------------------------------------------------------------
   `photo` is passed in rather than imported: src/page.mjs owns the picture element and
   importing it here would make the two modules import each other.

   `stage` arrives the same way and for the same reason. src/scenes/stage.mjs reads this
   file's pose table, its lanes and its segments, so it imports run.mjs; if run.mjs
   imported it back, the two would be a cycle whose evaluation order is only safe as long
   as neither touches the other at module scope. src/page.mjs holds both and hands the
   stage down. The scrub edition is therefore optional by construction: without it the
   plates edition is exactly what it was. */
export function renderRun({ t, shared, frames, photo, base, stage }) {
  if (!stage || !stage.renderStage || !stage.compactTable)
    throw new Error("run.mjs: renderRun needs the stage module (src/scenes/stage.mjs)"
      + " — a section rendered without it would ship the plates edition with no engine"
      + " and nothing would say so (trap 15)");
  const sprites = sprite();
  const scenes = [1, 2, 3, 4, 5];
  const no = (i) => String(i).padStart(2, "0");
  const title = (i) => t(`run.index.s${i}`);

  /* the index: the same five in both pins in the scrub edition, one list here */
  const index = `<nav class="grid run__index"><ol class="run__idx">`
    + scenes.map((i) => `<li><a href="#run-s${i}"><i>${no(i)}</i>${title(i)}</a></li>`).join("")
    + `</ol></nav>`;

  const scene = (i) => {
    const plates = PLATES_SPEC.filter((p) => p.scene === i).map((p) => renderPlate(p, {
      t, shared, frames, photo, base, stage, title: title(i),
    })).join("\n");
    const next = i < 5 ? `#run-s${i + 1}` : "#jake";
    return `<li class="scene" id="run-s${i}"><article>
  <div class="grid scene__head">
    <p class="u-label scene__no">${no(i)}</p>
    <h3 class="u-label scene__title">${title(i)}</h3>
    <a class="u-label scene__skip" href="${next}">${t("run.skip")}</a>
  </div>
${plates}
</article></li>`;
  };

  /* The closing line. It is inside pin B's track rather than after it, because §2.4 has
     it rise under a lit stage, and that is what this is: pin B's last segment is a 21svh
     hold at K7 with the three flashes firing, and the kicker is the first thing under the
     stage as the pin releases.

     It is NOT inside the track. Content after a sticky element inside its own track
     scrolls past while that element is still held — at p = 1 a kicker 844px down a 3240px
     track is 1552px above the viewport — and a kicker inside the stage took 269px of row
     from pin B's plan, which made that plan 286px where pin A's was 556px. The three
     flashes at K7 have to land on the three places the strobes stood at K1, and they
     cannot do that at two different sizes. */
  const kicker = `<div class="grid run__kickwrap"><blockquote class="voice run__kicker"`
    + ` style="grid-column:3/span 6" data-run-kicker data-rise>${t("about.kicker")}</blockquote></div>`;

  /* Each pin is a track holding one sticky stage and the plates of its own scenes. In the
     plates edition the track is an ordinary block and the stage is `hidden`; the scrub
     edition gives the track its height, makes the stage sticky and moves the photographs
     and the sentences out of the plates into the stage's own cells. One DOM, two layouts
     (§6.1), so nothing can drift between them. */
  const body = Object.entries(PINS).map(([pin, meta]) => {
    const last = meta.scenes[meta.scenes.length - 1];
    const next = last < 5 ? `#run-s${last + 1}` : "#jake";
    return `<li class="run__pin" data-pin="${pin}" style="--travel:${meta.travel}svh">
${stage.renderStage(pin, { t, shared, frames, scenes, next })}
<ol class="run__plates">
${meta.scenes.map(scene).join("\n")}
</ol>
</li>`;
  }).join("\n");

  return `${sprites}
  <div class="grid">
    <p class="u-label" style="grid-column:1/span 2">${t("run.eyebrow")}</p>
    <h2 style="grid-column:3/span 8" data-rise>${t("run.headline")}</h2>
    <p class="body" style="grid-column:3/span 6;margin-block-start:var(--s-6)">${t("run.body")}</p>
    <p class="caption run__note" style="grid-column:3/span 6">${t("run.plan_note")}</p>
  </div>
${index}
  <ol class="run__scenes">
${body}
  </ol>
${kicker}`;
}

/* One plate: the static plan in columns 1-6, the photograph or the egg in 7-12 at full
   developed opacity, then the tag, the readout as a line of text, the call and the why.
   Under 900px they stack photograph first, then plan, then text (scene.css). */
function renderPlate(p, ctx) {
  const { t, shared, frames, photo, base, stage, title } = ctx;
  const frs = (p.slots || []).map((s) => frames.get(s));
  const first = frs[0];

  /* the state this plate's plan is composed from */
  let st;
  if (p.at !== undefined) {
    const s = SEGMENTS[p.pin].find((x) => x.id === p.of);
    if (!s) throw new Error(`run.mjs: plate names transition ${p.of}, which pin ${p.pin} has not got`);
    st = poseAt(TABLE, p.pin, s.a + (s.b - s.a) * p.at);
  } else st = plate(p.kf);

  const ghost = p.ghost ? POSES[p.ghost] : null;
  const planHtml = renderPlan(st, {
    t, ghost, ghostLanes: p.ghostLanes || [], ghostEnv: p.ghostEnv,
    ghostWedge: p.ghostFocal ? frames.get(p.ghostFocal).focal : 0,
    fnumber: first ? first.fnum : 0,
    label: fill("run.a11y.plan", t("run.a11y.plan"), { title }),
  });
  const beside = p.beside
    ? renderPlan(POSES[p.beside], { fnumber: 0 })
    : "";

  /* NO LEGEND UNDER THE DRAWING. §3.1 asks for "Seen from above. Angles of view are
     true; distances are not to scale." under every plan's bottom-left corner, and that
     put a surveyor's legend under eight plates and both stages — ten printings of one
     disclaimer, which is the register the owner rejected this section for ("this is just
     an anatomy of a camera"). The claim is still made, once, as `run.plan_note` in the
     section's own lead, where it governs every plan below it; each plan keeps its
     `run.a11y.plan` label, which still says "seen from above" to a screen reader. */
  const planCell = `<div class="kf__plan${beside ? " kf__plan--pair" : ""}">${planHtml}${beside}</div>`;
  /* A plan with no photograph and no sentences still says which of the two it is. The tag
     is the whole text block here, and its cue is what puts it in the scrub edition's text
     cell for the stretch between two scenes' sentences. */
  if (p.plan_only)
    return `<div class="kf kf--plan-only"><div class="grid">${planCell}`
      + `<div class="kf__text"${stage.cueAttr(p.cue, stage.TEXT_CUES)}>`
      + `<p class="u-label kf__tag">${t("run.tag.plan")}</p></div></div></div>`;

  /* the sentences. Every brace in them is filled from the slots above. */
  const vars = {};
  frs.forEach((fr, i) => {
    vars[`f${i + 1}`] = fr.f; vars[`n${i + 1}`] = fr.n; vars[`iso${i + 1}`] = fr.iso;
  });
  const say = (key, cls, attr = "") =>
    (key ? `<p class="${cls}"${attr}>${fill(key, t(key), vars)}</p>` : "");

  /* the mat: photographs at full developed opacity, or the egg */
  let mat;
  if (frs.length) {
    mat = frs.map((fr, i) => {
      const ticks = p.ticks && i === 0
        ? tickOverlay(frames.crop(p.pair), stage.cueAttr(p.pair, stage.TICK_CUES)) : "";
      const caption = p.rows === 2
        ? `<figcaption class="caption readout readout--cap">${readoutOne(fr, { hollow: i > 0,
          body: i > 0 ? shared.gear[fr.body].short : "" })}</figcaption>` : "";
      /* A photograph's own call carries its own cue, not the photograph's: the two
         sentences of a pair have to replace one another, and the frames deliberately
         overlap. stage.mjs CALL_CUES says why. The plates edition ignores it. */
      const call = p.calls && p.calls[i]
        ? say(p.calls[i], "lede kf__call", stage.cueAttr(fr.id, stage.CALL_CUES)) : "";
      /* the ticks are a percentage of the PHOTOGRAPH, so they are wrapped with it and
         not with the figure, which also carries the caption and the call under it */
      /* The cue is what the scrub edition moves this figure by: when it develops, when
         it shrinks to the contact corner, when it goes. The plates edition ignores it. */
      return `<figure class="kf__ph"${stage.cueAttr(fr.id, stage.MAT_CUES, frames.crop)}>`
        + `<div class="phwrap">`
        + photo(fr.img, { base, sizes: "(max-width:899px) 100vw, 45vw",
          className: "develop", alt: t(fr.alt) })
        + `${ticks}</div>${caption}${call}</figure>`;
    }).join("");
  } else {
    const o = eggOf(st);
    const two = st.egg2 > 0.004;
    /* AND NO "DIAGRAM" UNDER THE EGG. §3.4 labels it so; the label was a second, worse
       wording of a claim the plate already makes four inches away in `run.tag.plan`
       ("Plan, not a photograph"), and "Diagram" is the exact word of the parts-catalogue
       register the owner threw out. The honesty lives in the tag and in the egg's own
       aria-label, which now says it is drawn rather than photographed. */
    mat = `<div class="eggbox" role="img" aria-label="${t("run.alt.egg")}">`
      + `${eggSvg(o)}${two ? eggSvg(o, st.egg2) : ""}`
      + `${p.strip ? eggStrip(st) : ""}</div>`;
  }

  /* the readout */
  let readout;
  if (!frs.length) {
    /* a plan scene prints the lens's short name and no exposure number at all */
    readout = cell(shared.gear[p.lens].short);
  } else if (p.pair) {
    const iv = frames.interval(p.pair);
    const chip = iv.unit === "seconds"
      ? fill("run.elapsed.seconds", t("run.elapsed.seconds"), { n: iv.n })
      : fill("run.elapsed.hm", t("run.elapsed.hm"), { h: iv.h, m: iv.m });
    readout = readoutPair(frs[0], frs[1], chip);
  } else if (p.rows === 2) {
    /* Two bodies, and nothing to compare: their clocks were set to different time zones,
       so there is no interval and no held cell. Each photograph carries its own line
       above, which is what §6.2 asks for here and only here; a third copy under them
       would be the same six numbers printed twice. */
    readout = null;
  } else {
    readout = (p.alsoDisc ? disc(frames.get(p.alsoDisc).pupilMm) : "") + readoutOne(frs[0]);
  }

  const cue = stage.PLATE_CUES[p.kf];
  const text = `<div class="kf__text"${cue ? stage.cueAttr(cue, stage.TEXT_CUES) : ""}>`
    + `<p class="u-label kf__tag">${t(p.tag === "plan" ? "run.tag.plan" : "run.tag.file")}</p>`
    + (readout ? `<p class="readout">${readout}</p>` : "")
    /* the disc is the one drawn thing in the readout, and it is drawn to a scale that
       holds across the whole section, so it is named once per plate that shows one */
    + (frs.length ? `<p class="u-label kf__opening">${t("run.label.opening")}</p>` : "")
    + say(p.call, "lede kf__call") + say(p.why, "body kf__why")
    + (p.kit ? `<p class="u-label kf__kit">${t(p.kit)}</p>` : "")
    + `</div>`;

  /* data-kf is what step mode's observer reads: one card per keyframe, and crossing it
     names the keyframe the runtime tweens to (§4.8). */
  return `<div class="kf" data-kf="${p.kf}"><div class="grid">${planCell}`
    + `<div class="kf__mat">${mat}</div>${text}</div></div>`;
}

/* The four walnut corner ticks on the first frame of the K4 pair, marking the region the
   second frame covers. The rectangle is in frames.mjs, fitted against the photographs
   themselves rather than against the ratio of the focal lengths; walnut, and lines. */
function tickOverlay(c, cue = "") {
  const corners = [[c.x, c.y, 0], [c.x + c.w, c.y, 90], [c.x + c.w, c.y + c.h, 180],
    [c.x, c.y + c.h, 270]];
  return `<div class="ticks" aria-hidden="true"${cue}>`
    + corners.map(([x, y, r]) => `<i style="inset-inline-start:${n(x * 100)}%;`
      + `inset-block-start:${n(y * 100)}%;transform:rotate(${r}deg)"></i>`).join("")
    + `</div>`;
}
