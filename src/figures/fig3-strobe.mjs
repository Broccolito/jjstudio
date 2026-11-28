// Fig. 3 — Studio strobe and softbox, exploding along the light's axis.
//
// A mains monolight of the Godox QS/SK kind: a body about 300 mm long and
// 150 mm across, a Bowens-style bayonet about 92 mm across on the front, a
// ring flash tube around a central modelling lamp, and a square softbox —
// 500 mm on a side, 350 mm deep — on a 192 mm speed ring. Only the square
// case is drawn: the owner stated three softbox sets but never their shapes.
//
// The whole point of the drawing is one proportion. The tube ring is 68 mm
// across; the front diffusion panel is 500 mm on a side. A hard source the
// size of a wristwatch becomes a soft one the size of a window, and nothing
// in between does anything except carry the light that far out.
//
// World units are millimetres. The light axis runs along world +Y, exactly as
// the camera's optical axis does in Fig. 1, which at azimuth 45 reads as a
// diagonal: the strobe body sits upper right, the softbox runs down to the
// lower left, so the explode fans across the frame and we look into the front
// of the light rather than at the back of it.
//
//   s     millimetres forward of the bayonet face (s = 0), positive = throw
//   +u    world -X   screen up-and-left      box left in the panel plane
//   +v    world +Z   screen up               box up in the panel plane
//
// See src/figures/CONTRACT.md. No text, no colour literals; fills are t0-t3
// with the flash tube as the single lit part, strokes are ln and cr.

import { fitProjection, iso, pathOf } from "../../vendor/anatomy/kit/iso-kit.mjs";

import {
  arcOf,
  bandOf,
  circleOf,
  cross3,
  disc,
  dot3,
  frameAlong,
  frameOf,
  lathe,
  lightOf,
  mul3,
  pointOf,
  prismOf,
  radialOf,
  ribsOf,
  scaleOf,
  silhouetteOf,
  sub3,
  unit3,
  viewOf,
} from "../../vendor/anatomy/kit/lathe.mjs";

const TAU = Math.PI * 2;
const WIDTH = 600;
const HEIGHT = 380;
const AZIMUTH = 45;
const ELEVATION = 30;
const AXIS = [0, 1, 0];
const R2 = Math.SQRT2;

/* ------------------------------------------------------------------ geometry */

// Body shell, as a meridian in (s, r). The rear tapers inward so the back of
// the head is a cone we can actually see into this view: the mains inlet sits
// on it. The front bell steps down to the bayonet at r = 46.
const SHELL = [
  [-292, 0], [-292, 26], [-288, 38], [-276, 48],
  [-250, 56], [-244, 60],
  [-128, 60], [-120, 66],
  [-46, 66], [-36, 72],
  [-12, 74], [-6, 70],
  [-6, 46], [10, 46], [10, 0],
];
const VENT = { s0: -230, s1: -150, r: 60, count: 20, half: 0.1 }; // closed cooling slots
const PANEL = { s0: -242, s1: -142, u: 30, v0: 50, v1: 68 }; // control plate on top
const INLET = { s0: -286, s1: -256, angle: 2.72, half: 0.3 };
const BORE = { s: 10, r: 42, floor: -10 };                  // the bayonet throat
const YOKE = { s: -168, v: 6, drop: -63, cheek: [68, 78], boss: 17, knob: [78, 100] };
// The bar spans the full width between the cheeks, so each cheek lands on it,
// but it is a bridge and not a shelf: thirty-eight millimetres fore and aft.
const FOOT = { u: 72, v0: -78, v1: -63, reach: 19, spigot: 9, drop: 44 };

// The reflector dish is small: it has to pass out through a throat 84 mm
// across, and the tube ring it surrounds is only 66 mm across.
const DISH = [[-42, 0], [-42, 13], [-37, 19], [-29, 27], [-20, 34], [-13, 38], [-10, 40]];
const HUB = { s: -42, r: 15, bore: 9 };
const TUBE = { s: -16, R: 28, r: 5 };
const LAMP = { s0: -40, s1: -12, r: 10 };

const RING = { s0: 10, s1: 28, rIn: 74, rOut: 96, socket: 92, count: 8, hole: 6.5 };
const BOX = { s0: 28, s1: 374, back: 66, front: 250, wall: 5, bow: 7 };
const ROD = { r: 5.5, bow: 32 };
// The baffle sits in the forward third of the box, not halfway down it. A box
// this oblique throws a panel's outline sideways by about a millimetre for
// every millimetre of depth behind it, so a baffle set deeper would hang out
// past the edge of the closed box at rest, which is the state the page opens
// in. At this station the front panel covers it with eight millimetres to
// spare, and the explode still separates the two.
const BAFFLE = { s0: 290, s1: 297, half: 150, bow: 6 };
const SHEET = { s0: 370, s1: 378, half: 250, bow: 9 };

// Explode travel in world millimetres along the light axis, outermost first.
// Spacing is set by what has to stay legible, not by even steps. An axial
// explode hides a small part behind any larger part in front of it, so the
// tube is left standing where it sits while the head retreats up the axis and
// the dish runs down it: each clears the tube by more than their radii
// together, which is the condition for the tube to read at all. The body
// travelling backwards also keeps the whole train inside its own frame.
const TRAVEL = {
  frontDiffusion: 620,
  innerDiffusion: 480,
  rods: 350,
  speedRing: 248,
  reflector: 132,
  flashTube: 22,
  strobeBody: -150,
};

export const PARTS = [
  "frontDiffusion",
  "innerDiffusion",
  "rods",
  "speedRing",
  "reflector",
  "flashTube",
  "strobeBody",
];

// Rest-state [s0, s1, rMax] per part, used only to size the projection so the
// fully exploded figure still fits the viewBox.
const SPAN = {
  frontDiffusion: [SHEET.s0, SHEET.s1, SHEET.half * R2],
  innerDiffusion: [BAFFLE.s0, BAFFLE.s1, BAFFLE.half * R2],
  rods: [RING.s0, SHEET.s1, BOX.front * R2 + ROD.r],
  speedRing: [RING.s0, RING.s1, RING.rOut],
  reflector: [DISH[0][0], DISH[DISH.length - 1][0], 64],
  flashTube: [LAMP.s0, LAMP.s1, TUBE.R + TUBE.r],
  strobeBody: [-292, FOOT.reach, 100],
};

/* ------------------------------------------------------------- svg plumbing */

const num = (value) => {
  const text = (Math.round(value * 10) / 10).toFixed(1).replace(/\.0$/, "");
  return text === "-0" ? "0" : text;
};

const STROKE = ' fill="none" vector-effect="non-scaling-stroke"';
const ln = (d) => (d ? `<path class="ln" d="${d}"${STROKE}/>` : "");
const cr = (d) => (d ? `<path class="cr" d="${d}"${STROKE}/>` : "");
const area = (cls, d) => (d ? `<path class="${cls}" d="${d}"/>` : "");

const TONES = { mask: "t1", shades: ["t0", "t1", "t2", "t3"], top: "t3" };
const ACCENT = { mask: "lit-side", shades: ["lit-side", "lit-side", "lit", "lit"], top: "lit-top" };

// One solid: an opaque mask, the four tone bands, the top face, creases, then
// the outline last so the hairline sits over its own fill.
function solid(paths, { lit = false, mask = true, outline = true, crease = true, inner = "", extra = "" } = {}) {
  const map = lit ? ACCENT : TONES;
  const out = [];
  if (mask) out.push(area(map.mask, paths.fill));
  (paths.shades || []).forEach((d, index) => out.push(area(map.shades[index], d)));
  out.push(area(map.top, paths.top));
  if (crease) {
    out.push(cr(paths.crease));
    out.push(cr(paths.bevel));
  }
  if (inner) out.push(inner);
  if (outline) out.push(ln(paths.outline));
  if (extra) out.push(extra);
  return out.join("");
}

// Shift a solid's bands by whole tones. A cavity reads wrong at the tone its
// own normals ask for; a reflector dish and a silver lining read wrong darker.
const shift = (paths, by) => {
  const shades = ["", "", "", ""];
  [...(paths.shades || []), paths.top].forEach((d, index) => {
    if (!d) return;
    shades[Math.max(0, Math.min(3, index + by))] += d;
  });
  return { ...paths, shades, top: "" };
};
const darken = (paths, by = 1) => shift(paths, -by);
const brighten = (paths, by = 1) => shift(paths, by);

const dots = (points, { radius = 0.9, cls = "t0" } = {}) =>
  points.length
    ? `<g class="${cls}">${points.map(([x, y]) => `<circle cx="${num(x)}" cy="${num(y)}" r="${radius}"/>`).join("")}</g>`
    : "";

const signedArea = (points) =>
  points.reduce((sum, [x, y], index) => {
    const [nx, ny] = points[(index + 1) % points.length];
    return sum + x * ny - nx * y;
  }, 0);
const oriented = (points) => (signedArea(points) < 0 ? [...points].reverse() : points);

const faceOf = (points, P) => pathOf(oriented(points.map((p) => iso(p, P))), true);
const edgeOf = (points, P) => pathOf(points.map((p) => iso(p, P)));
const toneOf = (normal, P) => Math.min(3, bandOf(dot3(unit3(normal), lightOf(P))));


/* ----------------------------------------------------------------- stations */

// A point in the axis frame: s along the light axis, (u, v) across it.
const atUV = (F, s, u, v) => [
  F.o[0] + F.a[0] * s + F.u[0] * u + F.v[0] * v,
  F.o[1] + F.a[1] * s + F.u[1] * u + F.v[1] * v,
  F.o[2] + F.a[2] * s + F.u[2] * u + F.v[2] * v,
];

// A square cross-section with its edges bowed inward, so stretched fabric and
// a stretched diffusion panel do not read as sheet metal. Corner order starts
// at (+u, +v) and runs the same way as the rod angles.
function bowedSquare(half, bow, perEdge = 5) {
  const corner = [[1, 1], [-1, 1], [-1, -1], [1, -1]];
  const out = [];
  for (let index = 0; index < 4; index++) {
    const [au, av] = corner[index];
    const [bu, bv] = corner[(index + 1) % 4];
    for (let step = 0; step < perEdge; step++) {
      const t = step / perEdge;
      const u = (au + (bu - au) * t) * half;
      const v = (av + (bv - av) * t) * half;
      const sag = Math.sin(t * Math.PI) * bow;
      const len = Math.hypot(u, v) || 1;
      out.push([u - (u / len) * sag, v - (v / len) * sag]);
    }
  }
  return out;
}

const CORNERS = [Math.PI / 4, (3 * Math.PI) / 4, (5 * Math.PI) / 4, (7 * Math.PI) / 4];

// Radius of the body shell at s, so a socket or a recess can be laid on the
// surface the shell actually has rather than on a guessed cylinder.
function shellR(s) {
  let best = 0;
  for (let index = 1; index < SHELL.length; index++) {
    const [sa, ra] = SHELL[index - 1];
    const [sb, rb] = SHELL[index];
    if (s < Math.min(sa, sb) - 1e-9 || s > Math.max(sa, sb) + 1e-9) continue;
    const t = Math.abs(sb - sa) < 1e-9 ? 0 : (s - sa) / (sb - sa);
    best = Math.max(best, ra + (rb - ra) * t);
  }
  return best;
}

// A rectangular patch lying on the shell between two angles: a mains inlet, a
// sync socket, anything let into the skin.
function patchOn(F, s0, s1, a0, a1, steps = 4) {
  const walk = (angle, back) =>
    Array.from({ length: steps + 1 }, (_, i) => {
      const s = back ? s1 - ((s1 - s0) * i) / steps : s0 + ((s1 - s0) * i) / steps;
      return pointOf(F, s, shellR(s), angle);
    });
  return [...walk(a0, false), ...walk(a1, true)];
}

// One cooling slot on the barrel: closed at both ends, as a moulded vent is.
function slotOn(F, s0, s1, r, angle, half) {
  const cap = Math.min(9, (s1 - s0) / 3);
  const nose = half * 0.45;
  return [
    pointOf(F, s0 + cap, r, angle - half), pointOf(F, s1 - cap, r, angle - half),
    pointOf(F, s1, r, angle - nose), pointOf(F, s1, r, angle + nose),
    pointOf(F, s1 - cap, r, angle + half), pointOf(F, s0 + cap, r, angle + half),
    pointOf(F, s0, r, angle + nose), pointOf(F, s0, r, angle - nose),
  ];
}

// A circle about the axis, wound either way, so two of them make an annulus
// with a real hole in it under the default fill rule.
const ringPath = (F, P, s, r, back = false, steps = 48) =>
  pathOf(Array.from({ length: steps }, (_, i) => iso(pointOf(F, s, r, ((back ? -i : i) / steps) * TAU), P)), true);

// A hollow cylinder: bands outside, the bore wall inside, and a mask with the
// bore punched out of it so the parts behind stay visible through the hole.
function pipeOf(F, P, s0, s1, rIn, rOut, { bump = 0 } = {}) {
  const skin = lathe([[s0, rIn], [s0, rOut], [s1, rOut], [s1, rIn]], F, P, { fill: "mask", rims: "none" });
  const bore = darken(lathe([[s1, rIn], [s0, rIn]], F, P, { fill: "mask", rims: "none" }), 1);
  const hull = lathe([[s0, rOut], [s1, rOut]], F, P, { fill: "hull", rims: "all" });
  const shades = skin.shades.map((d, index) => d + (bore.shades[index] || ""));
  const paths = bump ? shift({ ...skin, shades, top: "" }, bump) : { ...skin, shades, top: "" };
  return {
    ...paths,
    fill: hull.fill + ringPath(F, P, s1, rIn, true),
    outline: hull.outline + ringPath(F, P, s1, rIn) + ringPath(F, P, s0, rIn),
    crease: skin.crease,
  };
}

// An annular sector on a radial face: the bayonet slots.
function sector(F, s, rIn, rOut, from, to, steps = 10) {
  return [
    ...Array.from({ length: steps + 1 }, (_, i) => pointOf(F, s, rOut, from + ((to - from) * i) / steps)),
    ...Array.from({ length: steps + 1 }, (_, i) => pointOf(F, s, rIn, to + ((from - to) * i) / steps)),
  ];
}

/* --------------------------------------------------------------- assemblies */

// The head: shell, cooling vents, bayonet throat, control plate, mains inlet,
// and the yoke it hangs on. Everything here travels back up the axis together.
function bodyOf(F, P) {
  const out = [];

  /* shell ------------------------------------------------------------------ */
  out.push(solid(lathe(SHELL, F, P, { rims: "all" })));
  // turned seams where the barrel steps: the shell is moulded in sections
  out.push(cr(arcOf(F, -244, 60, P, { slope: 0 })));
  out.push(cr(arcOf(F, -120, 66, P, { slope: 0 })));
  out.push(cr(arcOf(F, -46, 66, P, { slope: 0 })));

  /* cooling vents ---------------------------------------------------------- */
  const V = viewOf(P);
  for (let index = 0; index < VENT.count; index++) {
    const angle = (index / VENT.count) * TAU + 0.16;
    if (dot3(radialOf(F, angle), V) < 0.22) continue;
    const d = faceOf(slotOn(F, VENT.s0, VENT.s1, VENT.r, angle, VENT.half), P);
    out.push(area("t0", d), cr(d));
  }

  /* bayonet throat --------------------------------------------------------- */
  // The mount is a ring about 92 mm across with three slots cut in its face;
  // the throat behind it is where the reflector and the tube live.
  out.push(solid(darken(disc(BORE.floor - 3, BORE.floor, 41, F, P, { steps: 44 }), 2), { outline: false }));
  out.push(solid(darken(lathe([[BORE.s, BORE.r], [BORE.floor, 41]], F, P, { fill: "mask", rims: "none" }), 1), { mask: false, outline: false }));
  for (let index = 0; index < 3; index++) {
    const from = index * (TAU / 3) + 0.42;
    const d = faceOf(sector(F, BORE.s, 37.5, 45, from, from + 0.62), P);
    out.push(area("t0", d), cr(d));
  }
  out.push(ln(circleOf(F, BORE.s, BORE.r, P)));
  out.push(cr(arcOf(F, 2, 46, P, { slope: 0 })));

  out.push(plateOf(F, P), inletOf(F, P), yokeOf(F, P, "near"));
  return yokeOf(F, P, "far") + out.join("");
}

// Stand yoke: a cheek either side on a tilt boss, the knob that tightens it,
// and the bar under the head with the spigot socket for the stand.
function yokeOf(F, P, side) {
  const FB = frameOf(atUV(F, YOKE.s, 0, YOKE.v), mul3(F.u, -1), F.a, F.v);
  const FD = frameOf(atUV(F, YOKE.s, 0, FOOT.v0), mul3(F.v, -1), F.u, F.a);
  const sign = side === "near" ? 1 : -1;
  const [near, far] = YOKE.cheek;

  // the cheek, in the plane across the axis: a strap from the boss to the bar
  // polygon coordinates are offsets from the pivot, which is where FB sits
  const poly = [];
  for (let step = 0; step <= 9; step++) {
    const angle = (step / 9) * Math.PI;
    poly.push([YOKE.boss * 1.6 * Math.cos(angle), YOKE.boss * 1.6 * Math.sin(angle)]);
  }
  poly.push([-15, YOKE.drop - YOKE.v], [15, YOKE.drop - YOKE.v]);
  const out = [solid(prismOf(FB, poly, sign * near, sign * far, P), { mask: true })];
  out.push(solid(disc(sign * near, sign * far, YOKE.boss, FB, P, { steps: 30 }), { crease: false }));

  // The bar under the head runs right across the body, so its far half has to
  // be laid down before the shell and its near half after it. Split at the
  // axis, where the seam is buried in the housing either way.
  const bar = (from, to) => {
    const poly = [[from, FOOT.v1], [from, FOOT.v0 + 4]];
    if (Math.abs(from) === FOOT.u) poly[1] = [from, FOOT.v0 + 4], poly.push([from - Math.sign(from) * 4, FOOT.v0]);
    else poly.push([from, FOOT.v0]);
    if (Math.abs(to) === FOOT.u) poly.push([to - Math.sign(to) * 4, FOOT.v0], [to, FOOT.v0 + 4]);
    else poly.push([to, FOOT.v0]);
    poly.push([to, FOOT.v1]);
    return solid(prismOf(F, poly, YOKE.s - FOOT.reach, YOKE.s + FOOT.reach, P));
  };
  if (side === "far") {
    out.push(bar(FOOT.u, 0));
    return out.join("");
  }
  out.push(bar(0, -FOOT.u));

  // the knob: a knurled thumbwheel on the outside of the near cheek
  out.push(solid(lathe(
    [[YOKE.knob[0], 0], [YOKE.knob[0], 9], [YOKE.knob[0] + 2, 22], [YOKE.knob[0] + 4, 24],
      [YOKE.knob[1] - 4, 24], [YOKE.knob[1] - 1, 21], [YOKE.knob[1], 13], [YOKE.knob[1], 0]],
    FB, P, { rims: "all" },
  )));
  out.push(cr(ribsOf(FB, YOKE.knob[0] + 5, YOKE.knob[1] - 5, 24, 22, P, { least: 0.18 })));

  // the spigot socket the light stand takes
  out.push(solid(lathe(
    [[0, 0], [0, 15], [6, 15], [6, FOOT.spigot], [FOOT.drop, FOOT.spigot], [FOOT.drop, 0]],
    FD, P, { rims: "all" },
  )));
  out.push(cr(arcOf(FD, 6, FOOT.spigot, P, { slope: 0 })));
  return out.join("");
}

// The rear control plate: a raised face on top of the barrel carrying the power
// dial, a sunken display and a row of buttons.
function plateOf(F, P) {
  const poly = [];
  const { u, v0, v1 } = PANEL;
  const round = 7;
  for (const [cu, cv, from] of [[u - round, v1 - round, 0], [-(u - round), v1 - round, 90], [-u, v0, 180], [u, v0, 180]]) {
    if (from === 180) { poly.push([cu, cv]); continue; }
    for (let step = 0; step <= 5; step++) {
      const angle = ((from + (90 * step) / 5) * Math.PI) / 180;
      poly.push([cu + round * Math.cos(angle), cv + round * Math.sin(angle)]);
    }
  }
  const out = [solid(prismOf(F, poly, PANEL.s0, PANEL.s1, P))];

  const top = (s, u) => atUV(F, s, u, PANEL.v1);
  const ring = (s, u, r, steps = 22) =>
    faceOf(Array.from({ length: steps }, (_, i) => {
      const angle = (i / steps) * TAU;
      return top(s + r * Math.sin(angle), u + r * Math.cos(angle));
    }), P);
  // power dial: a recess with the knob standing in it, and its index mark
  const dial = ring(-222, 0, 15);
  out.push(area("t0", dial), cr(dial));
  const knob = ring(-222, 0, 10);
  out.push(area("t2", knob), cr(knob));
  out.push(cr(edgeOf([top(-222, 0), top(-215, -7)], P)));
  // display recess, then the button row
  const display = faceOf([top(-202, -26), top(-202, 26), top(-172, 26), top(-172, -26)], P);
  out.push(area("t0", display), cr(display));
  out.push(cr(faceOf([top(-199, -22), top(-199, 22), top(-175, 22), top(-175, -22)], P)));
  out.push(dots([-24, -8, 8, 24].map((u) => iso(top(-154, u), P)), { radius: 1.6, cls: "t0" }));
  out.push(cr(edgeOf([top(PANEL.s0 + 4, -PANEL.u + 5), top(PANEL.s1 - 4, -PANEL.u + 5)], P)));
  return out.join("");
}

// Mains inlet on the rear cone, three pins in a recessed shroud.
function inletOf(F, P) {
  const { s0, s1, angle, half } = INLET;
  const d = faceOf(patchOn(F, s0, s1, angle - half, angle + half), P);
  const inner = faceOf(patchOn(F, s0 + 4, s1 - 4, angle - half * 0.72, angle + half * 0.72), P);
  const pin = (at) => iso(pointOf(F, (s0 + s1) / 2, shellR((s0 + s1) / 2) + 1, angle + at), P);
  return [
    area("t0", d), cr(d), area("t1", inner), cr(inner),
    dots([-0.13, 0, 0.13].map(pin), { radius: 1.5, cls: "t0" }),
  ].join("");
}

// The reflector: a lathe-turned dish behind the tube, mouth forward. Its
// inside is polished, so it is drawn a band brighter than its normals ask.
function dishOf(F, P) {
  const rim = DISH[DISH.length - 1];
  const wall = 2.6;
  const inside = [...DISH].slice(1).reverse().map(([s, r]) => [s + 1.9, Math.max(0, r - wall)]);
  const shell = lathe(DISH, F, P, { rims: "all" });
  const out = [
    // the mask is the whole silhouette; the two surfaces then cover it, the
    // outside where it turns away and the polished inside through the mouth
    area("t1", shell.fill),
    solid(shell, { mask: false, outline: false }),
    solid(brighten(lathe(inside, F, P, { fill: "mask", rims: "none" })), { mask: false, outline: false }),
    // the hub the tube and the lamp bolt to, with the bore the lamp stands in
    solid(lathe([[HUB.s, HUB.bore], [HUB.s, HUB.r], [HUB.s + 8, HUB.r], [HUB.s + 8, HUB.bore]], F, P, { rims: "all" })),
    solid(darken(disc(HUB.s, HUB.s + 2, HUB.bore, F, P, { steps: 20 }), 2), { outline: false }),
  ];
  // a pressed reflector is faceted: the creases run up the inside only, and
  // only on the outer half of it, so the hub stays legible at this size
  const V = viewOf(P);
  for (let index = 0; index < 6; index++) {
    const angle = (index / 6) * TAU + 0.3;
    if (dot3(radialOf(F, angle), V) > 0.42) continue;
    out.push(cr(edgeOf([pointOf(F, -30, 25, angle), pointOf(F, -12, 36, angle)], P)));
  }
  out.push(ln(circleOf(F, rim[0], rim[1], P)));
  out.push(cr(circleOf(F, rim[0] + 1.9, rim[1] - wall, P)));
  out.push(ln(silhouetteOf(DISH.slice(1), F, P)));
  return out.join("");
}

// The flash tube: a xenon ring about 66 mm across on two electrode posts, with
// the modelling lamp standing inside it. The ring is the one lit part here —
// everything else in the figure exists to spread what comes out of it.
function tubeOf(F, P) {
  const steps = 18;
  const profile = Array.from({ length: steps + 1 }, (_, i) => {
    const angle = (i / steps) * TAU;
    return [TUBE.s + TUBE.r * Math.cos(angle), TUBE.R + TUBE.r * Math.sin(angle)];
  });
  const circle = (r, back) => {
    const n = 48;
    const pts = Array.from({ length: n }, (_, i) => iso(pointOf(F, TUBE.s, r, ((back ? -i : i) / n) * TAU), P));
    return pathOf(pts, true);
  };
  const torus = lathe(profile, F, P, { fill: "mask", rims: "none", steps: 56 });
  const out = [];

  // The tube carries its own mounting plate, so the two electrode posts end on
  // something that travels with them rather than on the dish they came out of.
  out.push(solid(lathe(
    [[LAMP.s0 - 2, 0], [LAMP.s0 - 2, 16], [LAMP.s0 + 4, 16], [LAMP.s0 + 4, 0]],
    F, P, { rims: "all" },
  )));
  for (const angle of [Math.PI * 0.76, Math.PI * 1.74]) {
    const a = pointOf(F, LAMP.s0 + 3, 12, angle);
    const b = pointOf(F, TUBE.s, TUBE.R, angle);
    const axis = sub3(b, a);
    out.push(solid(disc(0, Math.hypot(...axis), 3.4, frameAlong(a, axis), P, { steps: 16 }), { crease: false }));
  }
  out.push(solid(
    { ...torus, fill: circle(TUBE.R + TUBE.r) + circle(TUBE.R - TUBE.r, true), outline: "", crease: "" },
    { lit: true },
  ));
  out.push(ln(circleOf(F, TUBE.s, TUBE.R + TUBE.r, P)), ln(circleOf(F, TUBE.s, TUBE.R - TUBE.r, P)));

  // modelling lamp: a ceramic base in the hub bore and the envelope above it,
  // standing inside the ring the way it does in a real head
  out.push(solid(lathe(
    [[LAMP.s0, 0], [LAMP.s0, 8], [LAMP.s0 + 9, 8], [LAMP.s0 + 11, 6.5], [LAMP.s0 + 13, 6.5], [LAMP.s0 + 13, 0]],
    F, P, { rims: "all" },
  )));
  out.push(solid(brighten(lathe(
    [[LAMP.s0 + 12, 0], [LAMP.s0 + 12, 6], [LAMP.s0 + 16, LAMP.r], [LAMP.s1 - 5, LAMP.r],
      [LAMP.s1 - 1, LAMP.r - 4], [LAMP.s1, 0]],
    F, P, { rims: "all" },
  ))));
  return out.join("");
}

// The speed ring: a machined flange about 192 mm across that bayonets onto the
// head and carries the rod sockets the whole box hangs from.
function speedRingOf(F, P) {
  const { s0, s1, rIn, rOut, socket, count, hole } = RING;
  const out = [solid(pipeOf(F, P, s0, s1, rIn, rOut))];

  // turned relief on the front face, then the drilled sockets around it
  out.push(cr(ringPath(F, P, s1, rOut - 7)));
  out.push(cr(ringPath(F, P, s1, rIn + 8)));
  for (let index = 0; index < count; index++) {
    const angle = (index / count) * TAU + Math.PI / 4;
    const centre = frameOf(pointOf(F, 0, socket, angle), F.a, F.u, F.v);
    const d = ringPath(centre, P, s1, hole, false, 16);
    out.push(area("t0", d), cr(d));
    out.push(cr(ringPath(centre, P, s1, hole + 3.5, false, 16)));
  }
  // three spring catches inside the bore: this is what grips the bayonet
  for (let index = 0; index < 3; index++) {
    const from = index * (TAU / 3) + 0.6;
    const d = faceOf(sector(F, s1, rIn, rIn + 7, from, from + 0.5), P);
    out.push(area("t0", d), cr(d));
  }
  return out.join("");
}

// Screen direction of the light, for shading things drawn as ribbons rather
// than as surfaces: the rods.
function lightScreen(P) {
  const o = iso([0, 0, 0], P);
  const [x, y] = iso(lightOf(P), P);
  const len = Math.hypot(x - o[0], y - o[1]) || 1;
  return [(x - o[0]) / len, (y - o[1]) / len];
}

// A bent rod, drawn as three tone bands along its own length. A swept solid
// would be truer, but at 11 mm on a 500 mm box this is what survives.
function rodOf(points, P, radius) {
  const flat = points.map((p) => iso(p, P));
  const [lx, ly] = lightScreen(P);
  const r = radius * scaleOf(P);
  const offset = (by) =>
    flat.map((point, index) => {
      const a = flat[Math.max(0, index - 1)];
      const b = flat[Math.min(flat.length - 1, index + 1)];
      const dx = b[0] - a[0];
      const dy = b[1] - a[1];
      const len = Math.hypot(dx, dy) || 1;
      return [point[0] - (dy / len) * by, point[1] + (dx / len) * by];
    });
  const mid = Math.floor(flat.length / 2);
  const a = flat[mid - 1];
  const b = flat[mid + 1];
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
  const lit = (-(b[1] - a[1]) / len) * lx + ((b[0] - a[0]) / len) * ly > 0 ? 1 : -1;
  const edges = [r, r / 3, -r / 3, -r].map(offset);
  const tones = lit > 0 ? [3, 2, 1] : [1, 2, 3];
  const out = [];
  for (let index = 0; index < 3; index++) {
    out.push(area(`t${tones[index]}`, pathOf([...edges[index], ...[...edges[index + 1]].reverse()], true)));
  }
  out.push(ln(pathOf(edges[0])), ln(pathOf(edges[3])));
  return out.join("");
}

// The cage: four rods bowed by their own tension, and the black shell they
// hold out. The shell is a shell — four tapered panels with a wall, a silver
// lining showing through the mouth and a seam down every corner.
function cageOf(F, P) {
  const V = viewOf(P);
  const L = lightOf(P);
  const back = bowedSquare(BOX.back, BOX.bow * 0.3, 5);
  const front = bowedSquare(BOX.front, BOX.bow, 5);
  const lift = (list, s) => list.map(([u, v]) => atUV(F, s, u, v));
  const A = lift(back, BOX.s0);
  const B = lift(front, BOX.s1);
  const count = A.length;

  // per quad: the outward normal, and the face we actually see
  const quads = [];
  for (let index = 0; index < count; index++) {
    const next = (index + 1) % count;
    const [u, v] = back[index];
    let n = unit3(cross3(sub3(A[next], A[index]), sub3(B[index], A[index])));
    if (dot3(n, atUV(F, 0, u, v)) < 0) n = mul3(n, -1);
    const outward = dot3(n, V) > 0;
    const corner = [A[index], A[next], B[next], B[index]];
    const face = outward ? corner : corner.map((p) => sub3(p, mul3(n, BOX.wall)));
    quads.push({
      panel: Math.floor(index / 5),
      depth: dot3(mul3(corner.reduce((s, p) => [s[0] + p[0], s[1] + p[1], s[2] + p[2]], [0, 0, 0]), 0.25), V),
      // black outside, silver inside: the lining is a band up, the shell down
      tone: Math.max(0, Math.min(3, bandOf(dot3(outward ? n : mul3(n, -1), L)) + (outward ? -1 : 1))),
      d: faceOf(face, P),
    });
  }

  const out = [];
  for (const panel of [0, 1, 2, 3]
    .map((p) => quads.filter((q) => q.panel === p))
    .sort((a, b) => a[0].depth - b[0].depth)) {
    const buckets = ["", "", "", ""];
    for (const q of panel) buckets[q.tone] += q.d;
    buckets.forEach((d, index) => out.push(area(`t${index}`, d)));
  }

  // the front rim: the wall of the shell, seen end-on all round the mouth,
  // and the Velcro band sewn to it that the diffusion panel pulls onto
  const pull = 1 - 20 / BOX.front;
  const inner = front.map(([u, v]) => atUV(F, BOX.s1 - 2, u * pull, v * pull));
  const rim = [];
  for (let index = 0; index < count; index++) {
    const next = (index + 1) % count;
    rim.push(faceOf([B[index], B[next], inner[next], inner[index]], P));
  }
  out.push(area("t2", rim.join("")), cr(pathOf(inner.map((p) => iso(p, P)), true)));

  // corner seams, then the rims as outlines: every edge ends on another edge
  for (let index = 0; index < 4; index++) out.push(cr(edgeOf([A[index * 5], B[index * 5]], P)));
  out.push(ln(pathOf(B.map((p) => iso(p, P)), true)));
  out.push(cr(pathOf(A.map((p) => iso(p, P)), true)));

  // the rods, bowed outward by the tension that holds the fabric taut
  CORNERS.forEach((angle, which) => {
    const samples = Array.from({ length: 22 }, (_, i) => {
      const t = i / 21;
      const s = RING.s0 + 13 + (BOX.s1 - RING.s0 - 13) * t;
      const r = RING.socket + (BOX.front * R2 - RING.socket) * t + ROD.bow * Math.sin(t * Math.PI);
      return pointOf(F, s, r, angle);
    });
    out.push(rodOf(samples, P, ROD.r));
    // the corner pocket the rod end sits in, a patch sewn over the seam
    const corner = which * 5;
    const along = (to, by) => [
      B[corner][0] + (B[to][0] - B[corner][0]) * by,
      B[corner][1] + (B[to][1] - B[corner][1]) * by,
      B[corner][2] + (B[to][2] - B[corner][2]) * by,
    ];
    const pocket = [
      B[corner], along((corner + 1) % count, 0.3),
      pointOf(F, BOX.s1 - 44, BOX.front * R2 - 46 + ROD.bow * 0.3, angle),
      along((corner + count - 1) % count, 0.3),
    ];
    out.push(area("t1", faceOf(pocket, P)), cr(faceOf(pocket, P)));
  });
  return out.join("");
}

// A diffusion panel: a square of white fabric stretched on its own hem, bowed
// in at the edges by the pull of the Velcro band, with the hem drawn as a
// shell of real thickness so it is a panel and not a painted square.
function sheetOf(F, P, { s0, s1, half, bow, face }) {
  const ring = bowedSquare(half, bow, 6);
  const count = ring.length;
  const front = ring.map(([u, v]) => atUV(F, s1, u, v));
  const back = ring.map(([u, v]) => atUV(F, s0, u, v));
  const flat = pathOf(oriented(front.map((p) => iso(p, P))), true);
  const out = [];

  // the hem, all the way round, each edge shaded by the way it faces
  const buckets = ["", "", "", ""];
  for (let index = 0; index < count; index++) {
    const next = (index + 1) % count;
    const [u, v] = ring[index];
    let n = unit3(cross3(sub3(front[next], front[index]), sub3(back[index], front[index])));
    if (dot3(n, atUV(F, 0, u, v)) < 0) n = mul3(n, -1);
    if (dot3(n, viewOf(P)) <= 0) continue;
    buckets[Math.max(0, toneOf(n, P) - 1)] += faceOf([front[index], front[next], back[next], back[index]], P);
  }
  out.push(area("t1", pathOf(oriented([...front, ...back].map((p) => iso(p, P))), true)));
  buckets.forEach((d, index) => out.push(area(`t${index}`, d)));
  out.push(area(`t${face}`, flat));

  // the Velcro band round the hem, and the stitch line inside it
  const band = (by) => pathOf(bowedSquare(half, bow, 6).map(([u, v]) => {
    const pull = 1 - by / half;
    return iso(atUV(F, s1, u * pull, v * pull), P);
  }), true);
  out.push(cr(band(18)));
  out.push(cr(band(24)));

  // corner reinforcement: the one place a stretched panel shows its making
  for (let index = 0; index < 4; index++) {
    const corner = index * 6;
    const to = (step, by) => {
      const [u, v] = ring[(corner + step + count) % count];
      const [cu, cv] = ring[corner];
      return iso(atUV(F, s1, cu + (u - cu) * by, cv + (v - cv) * by), P);
    };
    out.push(cr(pathOf([to(2, 0.26), to(-2, 0.26)])));
  }
  out.push(ln(flat));
  return out.join("");
}

/* ------------------------------------------------------------------- figure */

const drawAll = (F, P) => ({
  strobeBody: bodyOf(F, P),
  flashTube: tubeOf(F, P),
  reflector: dishOf(F, P),
  speedRing: speedRingOf(F, P),
  rods: cageOf(F, P),
  innerDiffusion: sheetOf(F, P, { ...BAFFLE, face: 2 }),
  frontDiffusion: sheetOf(F, P, { ...SHEET, face: 3 }),
});

// Bounding box of everything a part actually draws. All the path data here is
// M/L pairs, and the only other mark is a circle.
function boxOf(markup) {
  let box = null;
  const grow = (x, y) => {
    box = box ? [Math.min(box[0], x), Math.min(box[1], y), Math.max(box[2], x), Math.max(box[3], y)] : [x, y, x, y];
  };
  for (const match of markup.matchAll(/ d="([^"]*)"/g)) {
    const numbers = match[1].match(/-?\d+(?:\.\d+)?/g);
    if (!numbers) continue;
    for (let at = 0; at + 1 < numbers.length; at += 2) grow(Number(numbers[at]), Number(numbers[at + 1]));
  }
  for (const match of markup.matchAll(/<circle cx="(-?[\d.]+)" cy="(-?[\d.]+)" r="([\d.]+)"/g)) {
    const [, cx, cy, r] = match;
    grow(Number(cx) - Number(r), Number(cy) - Number(r));
    grow(Number(cx) + Number(r), Number(cy) + Number(r));
  }
  return box;
}

export function build(opts = {}) {
  const pad = opts.pad ?? 12;
  const F = frameAlong([0, 0, 0], AXIS);
  const slide = (id) => mul3(unit3(AXIS), TRAVEL[id]);
  const shiftOf = (P, id) => {
    const o = iso([0, 0, 0], P);
    const moved = iso(slide(id), P);
    return [moved[0] - o[0], moved[1] - o[1]];
  };

  // Pass one sizes the projection on the parts' rough extents; pass two fits
  // what was actually drawn, at rest and fully exploded, so the figure fills
  // its frame instead of sitting in the middle of it with the margins the
  // first pass's over-generous bounding cylinders left behind.
  const extent = [];
  for (const id of PARTS) {
    const [s0, s1, r] = SPAN[id];
    for (const s of [s0, s1]) for (let j = 0; j < 16; j++) extent.push(pointOf(F, s + TRAVEL[id], r, (j / 16) * TAU));
  }
  const rough = fitProjection(extent, WIDTH, HEIGHT, { pad, azimuth: AZIMUTH, elevation: ELEVATION });

  let measured = null;
  for (const [id, body] of Object.entries(drawAll(F, rough))) {
    const box = boxOf(body);
    if (!box) continue;
    const [dx, dy] = shiftOf(rough, id);
    for (const [ox, oy] of [[0, 0], [dx, dy]]) {
      const moved = [box[0] + ox, box[1] + oy, box[2] + ox, box[3] + oy];
      measured = measured
        ? [Math.min(measured[0], moved[0]), Math.min(measured[1], moved[1]),
          Math.max(measured[2], moved[2]), Math.max(measured[3], moved[3])]
        : moved;
    }
  }
  const span = Math.min((WIDTH - pad * 2) / (measured[2] - measured[0]), (HEIGHT - pad * 2) / (measured[3] - measured[1]));
  const P = {
    azimuth: AZIMUTH,
    elevation: ELEVATION,
    scale: rough.scale * span,
    origin: [
      WIDTH / 2 - span * ((measured[0] + measured[2]) / 2 - rough.origin[0]),
      HEIGHT / 2 - span * ((measured[1] + measured[3]) / 2 - rough.origin[1]),
    ],
  };

  const piece = (id, body) => {
    const [mx, my, mz] = slide(id);
    return `<g class="pc" data-piece="${id}" data-m="${num(mx)},${num(my)},${num(mz)}">${body}</g>`;
  };
  const drawn = drawAll(F, P);

  // Painter's order, farthest first: the body is up the axis and away from the
  // viewer, the front panel is the nearest thing in the drawing.
  const svg = PARTS.slice().reverse().map((id) => piece(id, drawn[id])).join("");

  const anchor = (point) => {
    const [x, y] = iso(point, P);
    return { x: Math.round(x * 10) / 10, y: Math.round(y * 10) / 10 };
  };
  const at = (id, s, r, angle) => anchor(pointOf(F, s + TRAVEL[id], r, angle));

  const legend = [
    { id: "flashTube", labelKey: "kit.fig3.legend.flashTube", ...at("flashTube", TUBE.s, TUBE.R + 16, 4.62) },
    { id: "modelling", labelKey: "kit.fig3.legend.modelling", ...at("flashTube", LAMP.s1, LAMP.r + 2, 4.3) },
    { id: "speedRing", labelKey: "kit.fig3.legend.speedRing", ...at("speedRing", RING.s1, RING.rOut + 8, 4.62) },
    { id: "innerDiffusion", labelKey: "kit.fig3.legend.innerDiffusion", ...at("innerDiffusion", BAFFLE.s1, BAFFLE.half * 1.38, 0.88) },
    { id: "frontDiffusion", labelKey: "kit.fig3.legend.frontDiffusion", ...at("frontDiffusion", SHEET.s1, SHEET.half * 0.78, 3.2) },
  ];

  // `projection` is additive to the contract: the runtime needs it to turn a
  // part's world-unit `data-m` into the screen translation it animates.
  return { viewBox: `0 0 ${WIDTH} ${HEIGHT}`, svg, legend, parts: [...PARTS], projection: P };
}

export default build;
