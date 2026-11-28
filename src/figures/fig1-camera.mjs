// Fig. 1 — Camera and standard zoom, exploding along the optical axis.
//
// Canon EOS R5 body (138.5 x 97.5 x 88 mm) with the RF 24-70mm f/2.8 L IS USM
// (125.7 mm long, 88.5 mm max diameter, 82 mm filter thread).
//
// World units are millimetres. The optical axis runs along world +Y, which at
// azimuth 45 reads as a diagonal from upper right (body) to lower left (hood),
// so the explode fans across the frame rather than up or sideways.
//
//   +X  screen right-and-down  — the grip side of the body
//   +Y  screen left-and-down    — forward along the optical axis, toward the viewer
//   +Z  screen up               — up from the baseplate
//
// See src/figures/CONTRACT.md. No text, no colour literals, tones t0-t3 only,
// with the sensor as the single lit part.

import {
  circleRing,
  corners,
  cylinder,
  dotGrid,
  extrude,
  fitProjection,
  insetPlan,
  iso,
  lineOnTop,
  onTop,
  pathOf,
  planOutline,
  ringOf,
  segment,
  sideSeam,
  slabOf,
  towardViewer,
} from "../../vendor/anatomy/kit/iso-kit.mjs";

import {
  arcOf,
  bandOf,
  circleOf,
  cross3,
  disc,
  dot3,
  dotsOf,
  frameAlong,
  lathe,
  lightOf,
  mul3,
  pointOf,
  radialOf,
  ribsOf,
  silhouetteOf,
  spokesOf,
  sub3,
  unit3,
  viewOf,
} from "../../vendor/anatomy/kit/lathe.mjs";

const TAU = Math.PI * 2;
const WIDTH = 600;
const HEIGHT = 380;
const AZIMUTH = 45;
const ELEVATION = 30;

/* ------------------------------------------------------------------ geometry */

// Optical axis height above the baseplate, and the lathe frame that every
// round part of the lens is turned on. s = millimetres forward of the mount
// flange face, so s = 0 is where lens meets body.
const AXIS_Z = 43;

// Body shell.
const BODY = { x: -69, y: -66, w: 137, d: 66, r: 7 };
const BODY_H = 80;
const GRIP = { x: 35, y: -32, w: 34.25, d: 42, r: 11 };
const GRIP_H = 74;
const HUMP = { x: -20, y: -70, w: 40, d: 50, r: 7 };
const HUMP_Z = 78;
const HUMP_H = 17.5;
const SHOE = { x: -7, y: -52, w: 16, d: 22, r: 1.5 };
const SHOULDER = { x: 22, y: -52, w: 36, d: 26, r: 3 };

// Sensor stack. The sensor plane sits 20 mm behind the mount flange.
const SENSOR_Y = -20;
const IS_FRAME = { x: -32, y: -27.4, w: 64, d: 3.2, r: 2.5 };
const IS_Z = [22, 64];
const PLATE = { x: -27, y: -24.2, w: 54, d: 2.6, r: 1.5 };
const PLATE_Z = [28, 58];
const DIE = { x: -18, y: -21.6, w: 36, d: 1.6, r: 0 };
const DIE_Z = [31, 55];
const GLASS_Y = [-20, -18.8];

// Card bay.
const DOOR = { x: 66.8, y: -58, w: 2.6, d: 36, r: 2 };
const DOOR_Z = [12, 58];
const CFE = { x: 30, y: -32, w: 38.5, d: 3.8, r: 0.8 };
const CFE_Z = [22, 51.8];
const SDC = { x: 36, y: -52, w: 32, d: 2.1, r: 0.5 };
const SDC_Z = [17, 41];

// Battery.
const BATT = { x: 33, y: -28, w: 33, d: 21, r: 2.5 };
const BATT_Z = [2, 58];

// Lens stations along s.
const MOUNT = { s0: 0, s1: 6, rOut: 34, rBore: 27.5, rStep: 21 };
const REAR = { s0: 6, s1: 26, rOut: 33, rBore: 29 };
const BARREL = { s0: 26, s1: 102, rCollar: 43.4, rFocus: 43.9, rInner: 38.2, rFront: 43.2 };
const ZOOM = { s0: 56, s1: 84, rIn: 38.2, rOut: 44.25 };
const FRONT = { s0: 102, s1: 126, rOut: 42.6, rThread: 41, rBore: 38.6 };
const HOOD = { s0: 118, sFlare: 134, rCollar: 46.6, rBore: 43.4, lip: 160, petal: 12, taper: 0.2, wall: 1.6 };

const hoodRadius = (s) => HOOD.rCollar + (s - HOOD.sFlare) * HOOD.taper;
// Two long petals top and bottom, two short at the sides: the classic petal cut.
const hoodLip = (angle) => HOOD.lip - HOOD.petal * Math.cos(2 * angle);

// Explode travel, world millimetres, outermost first. Lens parts run forward
// along +Y; body parts run back along -Y, the card door swinging out on +X and
// the battery dropping on -Z so the two halves fan apart.
const TRAVEL = {
  hood: [0, 118, 0],
  frontGroup: [0, 96, 0],
  zoomRing: [0, 90, 0],
  barrel: [0, 32, 0],
  rearGroup: [0, 16, 0],
  mountRing: [0, 5, 0],
  bodyShell: [0, -9, 0],
  sensor: [0, -82, 0],
  cardDoor: [38, -90, 0],
  battery: [0, -104, -24],
};

export const PARTS = [
  "hood",
  "frontGroup",
  "zoomRing",
  "barrel",
  "rearGroup",
  "mountRing",
  "bodyShell",
  "sensor",
  "cardDoor",
  "battery",
];

// Rest-state bounding boxes, used only to size the projection so that the
// fully exploded figure still fits the viewBox.
const BOXES = {
  hood: [-55, 55, HOOD.s0, hoodLip(Math.PI / 2), AXIS_Z - 55, AXIS_Z + 55],
  frontGroup: [-FRONT.rOut, FRONT.rOut, FRONT.s0, FRONT.s1, AXIS_Z - FRONT.rOut, AXIS_Z + FRONT.rOut],
  zoomRing: [-ZOOM.rOut, ZOOM.rOut, ZOOM.s0, ZOOM.s1, AXIS_Z - ZOOM.rOut, AXIS_Z + ZOOM.rOut],
  barrel: [-BARREL.rFocus, BARREL.rFocus, BARREL.s0, BARREL.s1, AXIS_Z - BARREL.rFocus, AXIS_Z + BARREL.rFocus],
  rearGroup: [-REAR.rOut, REAR.rOut, REAR.s0, REAR.s1, AXIS_Z - REAR.rOut, AXIS_Z + REAR.rOut],
  mountRing: [-MOUNT.rOut, MOUNT.rOut, MOUNT.s0, MOUNT.s1, AXIS_Z - MOUNT.rOut, AXIS_Z + MOUNT.rOut],
  bodyShell: [BODY.x, GRIP.x + GRIP.w, HUMP.y, GRIP.y + GRIP.d, 0, HUMP_Z + HUMP_H],
  sensor: [IS_FRAME.x, IS_FRAME.x + IS_FRAME.w, IS_FRAME.y, GLASS_Y[1], IS_Z[0], IS_Z[1]],
  cardDoor: [CFE.x, DOOR.x + DOOR.w, SDC.y, DOOR.y + DOOR.d, DOOR_Z[0], DOOR_Z[1]],
  battery: [BATT.x, BATT.x + BATT.w, BATT.y, BATT.y + BATT.d, BATT_Z[0], BATT_Z[1]],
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

// One solid: an opaque mask, the four tone bands, its top face, creases, then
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

const dots = (points, { radius = 0.85, cls = "t0" } = {}) =>
  points.length
    ? `<g class="${cls}">${points.map(([x, y]) => `<circle cx="${num(x)}" cy="${num(y)}" r="${radius}"/>`).join("")}</g>`
    : "";

// ribsOf with a fade returns {d, alpha} rows; bucket them so knurling softens
// toward the silhouette instead of stopping dead.
function faded(list, cls = "cr") {
  const groups = new Map();
  for (const entry of list) {
    const d = Array.isArray(entry) ? entry[0] : entry.d;
    const alpha = Array.isArray(entry) ? entry[1] : entry.alpha;
    if (!d || !(alpha > 0.05)) continue;
    const level = Math.min(1, Math.round(alpha * 8) / 8);
    groups.set(level, (groups.get(level) ?? "") + d);
  }
  const paint = cls === "ln" ? ln : cr;
  return [...groups]
    .sort((a, b) => a[0] - b[0])
    .map(([alpha, d]) => (alpha >= 1 ? paint(d) : `<g opacity="${alpha.toFixed(2)}">${paint(d)}</g>`))
    .join("");
}

const signedArea = (points) =>
  points.reduce((sum, [x, y], index) => {
    const [nx, ny] = points[(index + 1) % points.length];
    return sum + x * ny - nx * y;
  }, 0);
const oriented = (points) => (signedArea(points) < 0 ? [...points].reverse() : points);

// Merge a ring of per-quad keys into runs, so a band of equal tone becomes one
// polygon and leaves no antialiased seams between neighbouring quads.
function runsByKey(keys) {
  const count = keys.length;
  const out = [];
  const start = keys.findIndex((key, index) => key !== keys[(index + count - 1) % count]);
  if (start < 0) {
    if (keys[0] !== null) out.push({ key: keys[0], run: Array.from({ length: count + 1 }, (_, i) => i % count) });
    return out;
  }
  let current = null;
  for (let step = 0; step < count; step++) {
    const index = (start + step) % count;
    const key = keys[index];
    if (current && current.key === key) {
      current.run.push((index + 1) % count);
      continue;
    }
    if (current && current.key !== null) out.push(current);
    current = { key, run: [index, (index + 1) % count] };
  }
  if (current && current.key !== null) out.push(current);
  return out;
}

// A quad-strip surface from rows of matched 3D rings. Used for the petal hood,
// whose lip is a wave on a cone and so is not a body of revolution.
function shellBands(rows, P, refOf) {
  const V = viewOf(P);
  const L = lightOf(P);
  const buckets = [[], [], [], []];
  const edges = [];
  for (let i = 0; i < rows.length - 1; i++) {
    const A = rows[i];
    const B = rows[i + 1];
    const count = A.length;
    const flatA = A.map((point) => iso(point, P));
    const flatB = B.map((point) => iso(point, P));
    const keys = [];
    for (let j = 0; j < count; j++) {
      const next = (j + 1) % count;
      let normal = unit3(cross3(sub3(B[j], A[j]), sub3(A[next], A[j])));
      const reference = refOf(i, j);
      if (dot3(normal, reference) < 0) normal = mul3(normal, -1);
      keys.push(dot3(normal, V) > 1e-6 ? Math.min(3, bandOf(dot3(normal, L))) : null);
    }
    for (const { key, run } of runsByKey(keys)) {
      const points = [...run.map((j) => flatA[j]), ...run.map((j) => flatB[j]).reverse()];
      buckets[key].push(pathOf(oriented(points), true));
    }
    for (let j = 0; j < count; j++) {
      const previous = keys[(j + count - 1) % count] !== null;
      if (previous !== (keys[j] !== null)) edges.push(pathOf([flatA[j], flatB[j]]));
    }
  }
  const shades = buckets.map((list) => list.join(""));
  return { fill: shades.join(""), shades, top: "", crease: "", outline: edges.join("") };
}

// An annular sector drawn flat on a radial face: bayonet lugs, contact blocks.
function sector(F, s, rIn, rOut, from, to, P, steps = 12) {
  const outer = Array.from({ length: steps + 1 }, (_, i) => iso(pointOf(F, s, rOut, from + ((to - from) * i) / steps), P));
  const inner = Array.from({ length: steps + 1 }, (_, i) => iso(pointOf(F, s, rIn, to + ((from - to) * i) / steps), P));
  return pathOf([...outer, ...inner], true);
}

const closedRing = (points, P) => pathOf(points.map((point) => iso(point, P)), true);

// A dot on an upright face of a box, offset a hair clear of the surface.
const faceDot = (x, y, z, P) => iso([x, y, z], P);

/* ------------------------------------------------------------------- figure */

export function build(opts = {}) {
  const pad = opts.pad ?? 13;

  // Size the projection on the fully exploded figure so nothing leaves the
  // frame when the scroll runs the explode to 1.
  const extent = [];
  for (const id of PARTS) {
    const [x0, x1, y0, y1, z0, z1] = BOXES[id];
    const [mx, my, mz] = TRAVEL[id];
    for (const [dx, dy, dz] of [[0, 0, 0], [mx, my, mz]]) {
      for (const x of [x0, x1]) for (const y of [y0, y1]) for (const z of [z0, z1]) extent.push([x + dx, y + dy, z + dz]);
    }
  }
  const P = fitProjection(extent, WIDTH, HEIGHT, { pad, azimuth: AZIMUTH, elevation: ELEVATION });

  const F = frameAlong([0, 0, AXIS_Z], [0, 1, 0]);
  const at = (point) => iso(point, P);
  const [vx, vy] = towardViewer(P);

  const piece = (id, body, anchor) => {
    const [mx, my, mz] = TRAVEL[id];
    const tag = anchor ? ` data-x="${num(anchor[0])}" data-y="${num(anchor[1])}"` : "";
    return `<g class="pc" data-piece="${id}" data-m="${num(mx)},${num(my)},${num(mz)}"${tag}>${body}</g>`;
  };

  /* ---------------------------------------------------------------- battery */

  const batteryBody = extrude(ringOf(BATT, 6), BATT_Z[0], BATT_Z[1] - BATT_Z[0], P, { convex: true, bevel: 1.2 });
  const battTop = BATT_Z[1];
  const contactPads = [0, 1, 2].map((index) => {
    const x = BATT.x + 7 + index * 8;
    return onTop(
      [
        [x, BATT.y + 5],
        [x + 4.5, BATT.y + 5],
        [x + 4.5, BATT.y + 14],
        [x, BATT.y + 14],
      ],
      battTop,
      P,
      true,
    );
  });
  const battery = piece(
    "battery",
    solid(batteryBody, {
      inner: [
        // Terminal pads on the crown, a latch slot and the case seam.
        contactPads.map((d) => area("t0", d)).join(""),
        contactPads.map((d) => cr(d)).join(""),
        cr(lineOnTop([BATT.x + 1.5, BATT.y + 17.5], [BATT.x + BATT.w - 1.5, BATT.y + 17.5], battTop, P)),
        cr(sideSeam(BATT, BATT_Z[0] + 8, P, 6)),
        cr(sideSeam(BATT, BATT_Z[1] - 13, P, 6)),
      ].join(""),
    }),
  );

  /* -------------------------------------------------------------- card door */

  const sdCard = extrude(ringOf(SDC, 4), SDC_Z[0], SDC_Z[1] - SDC_Z[0], P, { convex: true });
  const cfCard = extrude(ringOf(CFE, 4), CFE_Z[0], CFE_Z[1] - CFE_Z[0], P, { convex: true });
  const doorPanel = extrude(ringOf(DOOR, 6), DOOR_Z[0], DOOR_Z[1] - DOOR_Z[0], P, { convex: true, bevel: 0.9 });
  const knuckles = [DOOR_Z[0] + 5, DOOR_Z[1] - 11].map((z) =>
    solid(cylinder(DOOR.x + 1.3, DOOR.y + 2.6, 2.6, z, 6, P, 20), { crease: false }),
  );
  // Contact fingers at the inner end of each card, and the pull seam on the door.
  const cardFace = (plan, zs, bands, from) =>
    bands
      .map((offset) => segment([plan.x + offset, plan.y + plan.d, zs[0] + 3], [plan.x + offset, plan.y + plan.d, zs[1] - 3], P))
      .join("") + (from ? "" : "");
  const cardDoor = piece(
    "cardDoor",
    [
      solid(sdCard, {
        inner: [
          cr(cardFace(SDC, SDC_Z, [2.2, 4.2, 6.2, 8.2, 10.2, 12.2, 14.2, 16.2])),
          cr(
            pathOf([
              at([SDC.x + 20, SDC.y + SDC.d, SDC_Z[0] + 3]),
              at([SDC.x + SDC.w - 2, SDC.y + SDC.d, SDC_Z[0] + 3]),
              at([SDC.x + SDC.w - 2, SDC.y + SDC.d, SDC_Z[1] - 3]),
              at([SDC.x + 20, SDC.y + SDC.d, SDC_Z[1] - 3]),
            ], true),
          ),
        ].join(""),
      }),
      solid(cfCard, {
        inner: [
          cr(cardFace(CFE, CFE_Z, [2.4, 4.4, 6.4, 8.4, 10.4, 12.4, 14.4, 16.4, 18.4])),
          cr(
            pathOf([
              at([CFE.x + 23, CFE.y + CFE.d, CFE_Z[0] + 4]),
              at([CFE.x + CFE.w - 2.5, CFE.y + CFE.d, CFE_Z[0] + 4]),
              at([CFE.x + CFE.w - 2.5, CFE.y + CFE.d, CFE_Z[1] - 4]),
              at([CFE.x + 23, CFE.y + CFE.d, CFE_Z[1] - 4]),
            ], true),
          ),
        ].join(""),
      }),
      solid(doorPanel, {
        inner: [
          cr(planOutline(insetPlan(DOOR, 0.9), DOOR_Z[1], P, 6)),
          cr(sideSeam(insetPlan(DOOR, -0.05), DOOR_Z[0] + 23, P, 6)),
        ].join(""),
      }),
      knuckles.join(""),
    ].join(""),
    at([CFE.x + 8 + TRAVEL.cardDoor[0], CFE.y + CFE.d + TRAVEL.cardDoor[1], CFE_Z[1] - 2]),
  );

  /* ----------------------------------------------------------------- sensor */

  const isFrame = extrude(ringOf(IS_FRAME, 6), IS_Z[0], IS_Z[1] - IS_Z[0], P, { convex: true, bevel: 1 });
  const actuators = [-26, 26].map((x) => {
    const A = frameAlong([x, IS_FRAME.y, AXIS_Z], [0, 1, 0]);
    return solid(disc(-3.4, 0, 6.4, A, P, { steps: 28 }), { crease: false });
  });
  const mountPlate = extrude(ringOf(PLATE, 6), PLATE_Z[0], PLATE_Z[1] - PLATE_Z[0], P, { convex: true, bevel: 0.8 });
  const die = extrude(ringOf(DIE, 2), DIE_Z[0], DIE_Z[1] - DIE_Z[0], P, { convex: true });
  // Cover glass carried in a frame, so the lit sensor face reads through it.
  const coverBars = [
    { x: -20, y: GLASS_Y[0], w: 40, d: 1.2, r: 0, z: [54.5, 56.5] },
    { x: -20, y: GLASS_Y[0], w: 40, d: 1.2, r: 0, z: [29.5, 31.5] },
    { x: -20, y: GLASS_Y[0], w: 2.5, d: 1.2, r: 0, z: [31.5, 54.5] },
    { x: 17.5, y: GLASS_Y[0], w: 2.5, d: 1.2, r: 0, z: [31.5, 54.5] },
  ].map((bar) => solid(extrude(ringOf(bar, 2), bar.z[0], bar.z[1] - bar.z[0], P, { convex: true }), { crease: false }));
  const sensor = piece(
    "sensor",
    [
      solid(isFrame, {
        inner: [
          cr(planOutline(insetPlan(IS_FRAME, 4.5), IS_Z[1], P, 6)),
          dots(corners(insetPlan(IS_FRAME, 2.6)).map(([x, y]) => at([x, y, IS_Z[1]])), { radius: 0.8 }),
        ].join(""),
      }),
      actuators.join(""),
      solid(mountPlate, {
        inner: dots(corners(insetPlan(PLATE, 3)).map(([x, y]) => at([x, y, PLATE_Z[1]])), { radius: 0.8 }),
      }),
      solid(die, {
        lit: true,
        inner: cr(
          pathOf(
            [
              at([DIE.x + 1.6, DIE.y + DIE.d, DIE_Z[0] + 1.6]),
              at([DIE.x + DIE.w - 1.6, DIE.y + DIE.d, DIE_Z[0] + 1.6]),
              at([DIE.x + DIE.w - 1.6, DIE.y + DIE.d, DIE_Z[1] - 1.6]),
              at([DIE.x + 1.6, DIE.y + DIE.d, DIE_Z[1] - 1.6]),
            ],
            true,
          ),
        ),
      }),
      coverBars.join(""),
    ].join(""),
    at([DIE.x + DIE.w, DIE.y + DIE.d + TRAVEL.sensor[1], DIE_Z[1]]),
  );

  /* ------------------------------------------------------------- body shell */

  const mainShell = slabOf(BODY, 0, BODY_H, P, 8, 1.4);
  const gripShell = slabOf(GRIP, 0, GRIP_H, P, 8, 1.2);
  const gripPanelPlan = insetPlan(GRIP, 2.6);
  const gripPanel = slabOf(gripPanelPlan, 5, 58, P, 8, 0.8);
  const hump = slabOf(HUMP, HUMP_Z, HUMP_H, P, 8, 1.2);
  const shoe = slabOf(SHOE, HUMP_Z + HUMP_H, 2, P, 6);
  const shoulder = slabOf(SHOULDER, BODY_H, 1.4, P, 6);

  // Fine stipple on the inset rubber panel: one dot column per visible facet.
  const panelRing = ringOf(gripPanelPlan, 8);
  const stipple = [];
  for (let index = 0; index < panelRing.length; index += 2) {
    const [ax, ay] = panelRing[index];
    const [bx, by] = panelRing[(index + 1) % panelRing.length];
    const dx = bx - ax;
    const dy = by - ay;
    const length = Math.hypot(dx, dy) || 1;
    if ((dy / length) * vx + (-dx / length) * vy <= 0.2) continue;
    for (let z = 11; z <= 55; z += 7.5) stipple.push(at([ax + dx * 0.5, ay + dy * 0.5, z]));
  }

  const shutter = cylinder(52, -8, 7, GRIP_H, 3.2, P, 24, 0.7);
  const frontDial = cylinder(50, -6, 9.5, GRIP_H - 3.4, 3.4, P, 24);
  const topDial = cylinder(14, -30, 9, BODY_H, 3.4, P, 24, 0.6);
  const buttons = [
    [31, -26, 3.2],
    [40, -26, 3.2],
    [49, -26, 3.2],
  ].map(([cx, cy, r]) => solid(cylinder(cx, cy, r, BODY_H, 1.6, P, 16), { crease: false }));

  const bodyShell = piece(
    "bodyShell",
    [
      solid(mainShell, {
        inner: [
          // Top-plate seam, baseplate seam, and the card-door seam with its lip.
          cr(sideSeam(BODY, BODY_H - 8, P, 8)),
          cr(sideSeam(BODY, 4.5, P, 8)),
          cr(
            pathOf(
              [
                at([BODY.x + BODY.w + 0.15, -60, 12]),
                at([BODY.x + BODY.w + 0.15, -24, 12]),
                at([BODY.x + BODY.w + 0.15, -24, 58]),
                at([BODY.x + BODY.w + 0.15, -60, 58]),
              ],
              true,
            ),
          ),
          cr(segment([BODY.x + BODY.w + 0.15, -27, 20], [BODY.x + BODY.w + 0.15, -27, 50], P)),
          dots(
            [
              [-62, 0.25, 7],
              [-62, 0.25, 73],
              [-43, 0.25, 76],
              [-43, 0.25, 4],
            ].map(([x, y, z]) => at([x, y, z])),
            { radius: 0.85 },
          ),
          // Port-cluster door on the far shoulder reads as one shallow panel.
          cr(
            pathOf(
              [
                at([-66, -10, 18]),
                at([-66, -10, 62]),
                at([-66, -52, 62]),
                at([-66, -52, 18]),
              ],
              true,
            ),
          ),
        ].join(""),
      }),
      solid(shoulder, { inner: dots(corners(insetPlan(SHOULDER, 3.4)).map(([x, y]) => at([x, y, BODY_H + 1.5])), { radius: 0.8 }) }),
      buttons.join(""),
      solid(topDial, { inner: cr(onTop(circleRing(14, -30, 5.5, 28), BODY_H + 3.4, P, true)) }),
      solid(hump, {
        inner: [
          cr(sideSeam(HUMP, HUMP_Z + 2.5, P, 8)),
          dots([[-16, -22, HUMP_Z + 12], [16, -22, HUMP_Z + 12]].map(([x, y, z]) => at([x, y, z])), { radius: 0.8 }),
        ].join(""),
      }),
      solid(shoe, { inner: cr(onTop(ringOf(insetPlan(SHOE, 2.2), 4), HUMP_Z + HUMP_H + 2, P, true)) }),
      solid(gripShell, {
        inner: cr(sideSeam(GRIP, GRIP_H - 6, P, 8)),
      }),
      solid(gripPanel, {
        inner: [cr(planOutline(gripPanelPlan, 63, P, 8)), dots(stipple, { radius: 0.55, cls: "t0" })].join(""),
      }),
      solid(frontDial, { crease: false }),
      solid(shutter, { inner: cr(onTop(circleRing(52, -8, 3.4, 24), GRIP_H + 3.2, P, true)) }),
    ].join(""),
  );

  /* -------------------------------------------------------------- mount ring */

  const mountPaths = lathe(
    [
      [MOUNT.s0, MOUNT.rStep],
      [MOUNT.s0, MOUNT.rOut],
      [MOUNT.s1, MOUNT.rOut],
      [MOUNT.s1, MOUNT.rBore],
      [1.6, MOUNT.rBore],
      [1.6, MOUNT.rStep],
    ],
    F,
    P,
    { fill: "mask", steps: 96 },
  );
  const lugs = [0, 1, 2]
    .map((index) => {
      const from = index * (TAU / 3) + 0.3;
      return sector(F, MOUNT.s1 + 0.02, 23.2, MOUNT.rBore, from, from + 1.28, P, 14);
    })
    .join("");
  const contacts = spokesOf(F, MOUNT.s1 + 0.03, 24.4, 26.6, 12, P, { phase: 0.42, from: 0.42, to: 0.42 + 1.1 });
  const mountRing = piece(
    "mountRing",
    solid(mountPaths, {
      outline: false,
      inner: [
        area("t0", lugs),
        cr(lugs),
        cr(contacts),
        dots(dotsOf(F, MOUNT.s1 + 0.05, 31, 8, P, { all: true, phase: 0.2 }).map(([x, y]) => [x, y]), { radius: 0.9 }),
      ].join(""),
      extra: [
        ln(circleOf(F, MOUNT.s1, MOUNT.rOut, P)),
        ln(circleOf(F, MOUNT.s1, MOUNT.rBore, P)),
        ln(silhouetteOf([[MOUNT.s0, MOUNT.rOut], [MOUNT.s1, MOUNT.rOut]], F, P)),
        cr(circleOf(F, 1.6, MOUNT.rBore, P)),
      ].join(""),
    }),
    at(pointOf(F, MOUNT.s1 + TRAVEL.mountRing[1], MOUNT.rOut, 1.95)),
  );

  /* --------------------------------------------------------------- rear group */

  // Rear glass: two dished annuli stepping back to a small forward dome.
  const rearGlass = [
    { meridian: [[16, 19], [18.6, 23.6, 1], [21, 27, 1], [22, REAR.rBore - 0.5]], rim: [22, REAR.rBore - 0.5] },
    { meridian: [[13, 8], [14.6, 13, 1], [16, 19]], rim: [16, 19] },
  ]
    .map(({ meridian, rim }) =>
      solid(lathe(meridian, F, P, { fill: "mask", rims: "none" }), {
        outline: false,
        extra: cr(circleOf(F, rim[0], rim[1], P)),
      }),
    )
    .join("");
  const rearDome = solid(lathe([[13, 8], [14.1, 5.6, 1], [14.9, 0, 1]], F, P, { rims: "none" }), {
    outline: false,
    extra: cr(circleOf(F, 13, 8, P)),
  });
  const rearSleeve = lathe(
    [
      [REAR.s0, REAR.rBore - 0.5],
      [REAR.s0, REAR.rOut],
      [REAR.s1, REAR.rOut],
      [REAR.s1, REAR.rBore],
      [21.5, REAR.rBore],
    ],
    F,
    P,
    { fill: "mask", steps: 96 },
  );
  const rearGroup = piece(
    "rearGroup",
    [
      rearDome,
      rearGlass,
      solid(rearSleeve, {
        outline: false,
        extra: [
          ln(circleOf(F, REAR.s1, REAR.rOut, P)),
          ln(circleOf(F, REAR.s1, REAR.rBore, P)),
          ln(silhouetteOf([[REAR.s0, REAR.rOut], [REAR.s1, REAR.rOut]], F, P)),
        ].join(""),
      }),
    ].join(""),
  );

  /* -------------------------------------------------------------------- barrel */

  const barrelPaths = lathe(
    [
      [BARREL.s0, 0],
      [BARREL.s0, 41.5],
      [27.6, BARREL.rCollar],
      [40, BARREL.rCollar],
      [40, BARREL.rFocus],
      [ZOOM.s0, BARREL.rFocus],
      [ZOOM.s0, BARREL.rInner],
      [ZOOM.s1 + 2, BARREL.rInner],
      [86, BARREL.rInner],
      [86, BARREL.rFront],
      [BARREL.s1, BARREL.rFront],
      [BARREL.s1, 0],
    ],
    F,
    P,
    { steps: 128, bevel: 0 },
  );
  // Knurling: broad rubber ribs on the focus ring, fine ribs on the control ring.
  const focusKnurl = faded(ribsOf(F, 41.6, 54.4, BARREL.rFocus, 76, P, { fade: [0.1, 0.55] }));
  const controlKnurl = faded(ribsOf(F, 92.4, 100.6, BARREL.rFront, 104, P, { fade: [0.12, 0.6] }));
  const barrelRings = [
    arcOf(F, 41.6, BARREL.rFocus, P, { slope: 0 }),
    arcOf(F, 54.4, BARREL.rFocus, P, { slope: 0 }),
    arcOf(F, 88.6, BARREL.rFront, P, { slope: 0 }),
    arcOf(F, 91, BARREL.rFront, P, { slope: 0 }),
    arcOf(F, 92.4, BARREL.rFront, P, { slope: 0 }),
    arcOf(F, 100.6, BARREL.rFront, P, { slope: 0 }),
  ].join("");
  // Switch plate on the fixed collar, raised off the barrel wall.
  const plateAngle = Math.atan2(dot3(F.v, [0, 0, 1]), dot3(F.u, [0, 0, 1])) + 1.15;
  const switchPlate = (() => {
    const steps = 12;
    const spread = 0.3;
    const rows = [0, 1].map((layer) =>
      Array.from({ length: steps + 1 }, (_, i) => {
        const angle = plateAngle - spread + ((2 * spread) * i) / steps;
        return pointOf(F, 29.5 + layer * 9, BARREL.rCollar + 1.5, angle);
      }),
    );
    const ribs = [0, 1, 2].map((index) => {
      const a0 = plateAngle - spread + 0.09 + index * 0.17;
      return pathOf([
        iso(pointOf(F, 30.6, BARREL.rCollar + 1.6, a0), P),
        iso(pointOf(F, 37.4, BARREL.rCollar + 1.6, a0), P),
      ]);
    });
    const outline = pathOf([...rows[0].map((p) => iso(p, P)), ...[...rows[1]].reverse().map((p) => iso(p, P))], true);
    return area("t2", outline) + cr(ribs.join("")) + ln(outline);
  })();

  const barrel = piece(
    "barrel",
    solid(barrelPaths, {
      inner: [cr(barrelRings), focusKnurl, controlKnurl, switchPlate].join(""),
    }),
  );

  /* ------------------------------------------------------------------ zoom ring */

  const zoomPaths = lathe(
    [
      [ZOOM.s0, ZOOM.rIn],
      [ZOOM.s0, 42.4],
      [ZOOM.s0 + 2.2, ZOOM.rOut],
      [ZOOM.s1 - 2.2, ZOOM.rOut],
      [ZOOM.s1, 42.4],
      [ZOOM.s1, ZOOM.rIn],
    ],
    F,
    P,
    { fill: "mask", steps: 128 },
  );
  const zoomKnurl = faded(ribsOf(F, ZOOM.s0 + 3.4, ZOOM.s1 - 3.4, ZOOM.rOut, 96, P, { fade: [0.08, 0.5] }));
  const zoomRing = piece(
    "zoomRing",
    solid(zoomPaths, {
      outline: false,
      inner: [
        zoomKnurl,
        cr(arcOf(F, ZOOM.s0 + 3.4, ZOOM.rOut, P, { slope: 0 })),
        cr(arcOf(F, ZOOM.s1 - 3.4, ZOOM.rOut, P, { slope: 0 })),
      ].join(""),
      extra: [
        ln(silhouetteOf([[ZOOM.s0, 42.4], [ZOOM.s0 + 2.2, ZOOM.rOut], [ZOOM.s1 - 2.2, ZOOM.rOut], [ZOOM.s1, 42.4]], F, P)),
        ln(circleOf(F, ZOOM.s1, 42.4, P)),
        ln(circleOf(F, ZOOM.s1, ZOOM.rIn, P)),
        cr(arcOf(F, ZOOM.s0, 42.4, P, { slope: 0 })),
      ].join(""),
    }),
  );

  /* ----------------------------------------------------------------- front group */

  const frontGlass = [
    { meridian: [[113.5, 24], [116, 31, 1], [118, 36, 1], [119, FRONT.rBore]], rim: [119, FRONT.rBore] },
    { meridian: [[110, 11], [111.6, 17.4, 1], [113.5, 24]], rim: [113.5, 24] },
  ]
    .map(({ meridian, rim }) =>
      solid(lathe(meridian, F, P, { fill: "mask", rims: "none" }), {
        outline: false,
        extra: cr(circleOf(F, rim[0], rim[1], P)),
      }),
    )
    .join("");
  const frontDome = solid(lathe([[110, 11], [111.4, 7.6, 1], [112.6, 0, 1]], F, P, { rims: "none" }), {
    outline: false,
    extra: cr(circleOf(F, 110, 11, P)),
  });
  const threadBarrel = lathe(
    [
      [FRONT.s0, FRONT.rBore],
      [FRONT.s0, FRONT.rOut],
      [119.4, FRONT.rOut],
      [119.4, FRONT.rThread],
      [FRONT.s1, FRONT.rThread],
      [FRONT.s1, FRONT.rBore],
      [118.6, FRONT.rBore],
    ],
    F,
    P,
    { fill: "mask", steps: 128 },
  );
  const threads = [121, 122.4, 123.8, 125.2]
    .map((s) => arcOf(F, s, FRONT.rThread, P, { slope: 0 }))
    .join("");
  const frontGroup = piece(
    "frontGroup",
    [
      frontDome,
      frontGlass,
      solid(threadBarrel, {
        outline: false,
        inner: cr(threads),
        extra: [
          ln(circleOf(F, FRONT.s1, FRONT.rThread, P)),
          ln(circleOf(F, FRONT.s1, FRONT.rBore, P)),
          ln(silhouetteOf([[FRONT.s0, FRONT.rOut], [119.4, FRONT.rOut]], F, P)),
          ln(silhouetteOf([[119.4, FRONT.rThread], [FRONT.s1, FRONT.rThread]], F, P)),
          cr(arcOf(F, 119.4, FRONT.rOut, P, { slope: 0 })),
        ].join(""),
      }),
    ].join(""),
    at(pointOf(F, 119 + TRAVEL.frontGroup[1], FRONT.rBore, 1.7)),
  );

  /* ------------------------------------------------------------------------ hood */

  const hoodSteps = 108;
  const angles = Array.from({ length: hoodSteps }, (_, index) => (index / hoodSteps) * TAU);
  const lipRing = (inset) =>
    angles.map((angle) => {
      const s = hoodLip(angle);
      return pointOf(F, s, hoodRadius(s) - inset, angle);
    });
  const baseRing = (inset) => angles.map((angle) => pointOf(F, HOOD.sFlare, HOOD.rCollar - inset, angle));
  const radialRef = (_, j) => radialOf(F, angles[j]);
  const inwardRef = (_, j) => mul3(radialOf(F, angles[j]), -1);
  const outerFlare = shellBands([baseRing(0), lipRing(0)], P, radialRef);
  const innerFlare = shellBands([lipRing(HOOD.wall), baseRing(HOOD.wall)], P, inwardRef);
  const lipFace = shellBands([lipRing(0), lipRing(HOOD.wall)], P, () => F.a);
  const hoodCollar = lathe(
    [
      [HOOD.s0, HOOD.rBore],
      [HOOD.s0, 45.4],
      [HOOD.sFlare, HOOD.rCollar],
      [HOOD.sFlare, HOOD.rCollar - HOOD.wall],
      [HOOD.s0 + 1.5, HOOD.rBore],
    ],
    F,
    P,
    { fill: "mask", steps: 128 },
  );
  const hood = piece(
    "hood",
    [
      solid(hoodCollar, {
        outline: false,
        inner: cr(arcOf(F, HOOD.s0 + 4, 45.6, P, { slope: 0 })),
        extra: [
          ln(silhouetteOf([[HOOD.s0, 45.4], [HOOD.sFlare, HOOD.rCollar]], F, P)),
          ln(circleOf(F, HOOD.s0, HOOD.rBore, P)),
          cr(arcOf(F, HOOD.s0, 45.4, P, { slope: 0 })),
        ].join(""),
      }),
      solid(outerFlare, { outline: false }),
      solid(innerFlare, { outline: false }),
      solid(lipFace, { outline: false }),
      ln(outerFlare.outline),
      ln(closedRing(lipRing(0), P)),
      cr(closedRing(lipRing(HOOD.wall), P)),
      cr(closedRing(baseRing(0), P)),
    ].join(""),
  );

  /* ------------------------------------------------------------------ assembly */

  // Painter's order: farthest first. Depth rises with x + y, so the body-side
  // parts (which travel on -Y) go down before the shell, and the lens train
  // follows from the mount outward.
  const svg = [
    battery,
    cardDoor,
    sensor,
    bodyShell,
    mountRing,
    rearGroup,
    barrel,
    zoomRing,
    frontGroup,
    hood,
  ].join("");

  const anchor = (point) => {
    const [x, y] = at(point);
    return { x: Math.round(x * 10) / 10, y: Math.round(y * 10) / 10 };
  };

  const legend = [
    { id: "sensor", labelKey: "kit.fig1.legend.sensor", ...anchor([DIE.x + DIE.w, DIE.y + DIE.d + TRAVEL.sensor[1], DIE_Z[1] + 1]) },
    { id: "ibis", labelKey: "kit.fig1.legend.ibis", ...anchor([IS_FRAME.x + 4, IS_FRAME.y + TRAVEL.sensor[1], IS_Z[0] + 2]) },
    { id: "cards", labelKey: "kit.fig1.legend.cards", ...anchor([CFE.x + 6 + TRAVEL.cardDoor[0], CFE.y + CFE.d + TRAVEL.cardDoor[1], CFE_Z[1]]) },
    { id: "mount", labelKey: "kit.fig1.legend.mount", ...anchor(pointOf(F, MOUNT.s1 + TRAVEL.mountRing[1], MOUNT.rOut, 1.95)) },
    { id: "glass", labelKey: "kit.fig1.legend.glass", ...anchor(pointOf(F, 116 + TRAVEL.frontGroup[1], 30, 1.55)) },
  ];

  // `projection` is additive to the contract: the runtime needs it to turn a
  // part's world-unit `data-m` into the screen translation it animates.
  return { viewBox: `0 0 ${WIDTH} ${HEIGHT}`, svg, legend, parts: [...PARTS], projection: P };
}

export default build;
