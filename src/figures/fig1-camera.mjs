// Fig. 1 — Camera and standard zoom, exploding along the optical axis.
//
// Canon EOS R5 body (138.5 x 97.5 x 88 mm) carrying the RF 24-70mm f/2.8 L IS
// USM (125.7 mm long, 88.5 mm maximum diameter, 82 mm filter thread).
//
// World units are millimetres. The optical axis runs along world +Y, which at
// azimuth 45 reads as a diagonal: the body sits upper right, the lens train
// runs down to the lower left, so the explode fans across the frame.
//
//   +X  screen right-and-down   the grip side of the body
//   +Y  screen left-and-down    forward along the optical axis, toward the viewer
//   +Z  screen up               up from the baseplate
//
// See src/figures/CONTRACT.md. No text, no colour literals; fills are t0-t3
// with the sensor as the single lit part, strokes are ln and cr.

import {
  circleRing,
  corners,
  cylinder,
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

// Height of the optical axis above the baseplate. s = millimetres forward of
// the mount flange, so s = 0 is where the lens meets the body.
const AXIS_Z = 43;

// Body shell.
const BODY = { x: -69, y: -66, w: 137, d: 66, r: 7 };
const BODY_H = 80;
// The grip is a forward bulge of the same shell: its outer cheek is flush with
// the body side, so only its front swell and its rear edge draw.
const GRIP = { x: 31, y: -66, w: 37, d: 84 };
const GRIP_R = [0, 17, 17, 0];
const GRIP_H = BODY_H;
const PANEL = { x: 33.2, y: -26, w: 32.8, d: 41.5 };
const PANEL_R = [2, 15, 15, 2];
const PANEL_Z = [6, 64];
const HUMP = { x: -20, y: -70, w: 40, d: 50, r: 7 };
const HUMP_Z = 78;
const HUMP_H = 17.5;
const SHOE = { x: -7, y: -52, w: 16, d: 22, r: 1.5 };
const SHOULDER = { x: 20, y: -54, w: 36, d: 26, r: 3 };

// Sensor stack: stabiliser frame, mount plate, the sensor itself, cover glass
// in its frame. The sensor plane sits 20 mm behind the mount flange.
const IS_FRAME = { x: -32, y: -27.4, w: 64, d: 3.2, r: 2.5 };
const IS_Z = [22, 64];
const PLATE = { x: -27, y: -24.2, w: 54, d: 2.6, r: 1.5 };
const PLATE_Z = [28, 58];
const DIE = { x: -18, y: -21.6, w: 36, d: 1.6, r: 0 };
const DIE_Z = [31, 55];
const COVER_Y = -20;
const COVER = [
  { x: -20, w: 40, z: [54.5, 56.5] },
  { x: -20, w: 40, z: [29.5, 31.5] },
  { x: -20, w: 2.5, z: [31.5, 54.5] },
  { x: 17.5, w: 2.5, z: [31.5, 54.5] },
];

// Card bay behind the grip: door panel flush with the body side, the two
// slots stacked so both cards stay visible when the door swings clear.
const DOOR = { x: 65.4, y: -62, w: 2.6, d: 30, r: 2 };
const DOOR_Z = [4, 64];
const CFE = { x: 29, y: -58, w: 38.5, d: 3.8, r: 0.8 };
const CFE_Z = [34, 60.8];
const SDC = { x: 34, y: -57.2, w: 32, d: 2.1, r: 0.5 };
const SDC_Z = [6, 26];

// Battery, standing in the grip.
const BATT = { x: 32, y: -26, w: 33, d: 21, r: 2.5 };
const BATT_Z = [2, 58];

// Lens stations along s.
const MOUNT = { s0: 0, s1: 6, rOut: 34, rBore: 27.5, rStep: 21 };
const REAR = { s0: 6, s1: 26, rOut: 33, rBore: 29 };
const BARREL = { s0: 26, s1: 86, rCollar: 43.4, rFocus: 43.9, rInner: 38.2 };
const ZOOM = { s0: 56, s1: 84, rIn: 38.2, rOut: 44.25 };
const FRONT = { s0: 86, s1: 126, rOut: 43.2, rThread: 41, rBore: 38.6, step: 119.4 };
const HOOD = { s0: 122, sFlare: 132, rCollar: 46.6, rBore: 43.6, lip: 156, petal: 14, taper: 0.26, wall: 1.8 };

const hoodRadius = (s) => HOOD.rCollar + (s - HOOD.sFlare) * HOOD.taper;
// Two long petals top and bottom, two short at the sides: the petal cut.
const hoodLip = (angle) => HOOD.lip - HOOD.petal * Math.cos(2 * angle);
const HOOD_MAX_S = HOOD.lip + HOOD.petal;
const HOOD_MAX_R = hoodRadius(HOOD_MAX_S);

// Explode travel in world millimetres, outermost first. The lens train runs
// forward on +Y with widening gaps; the body side fans into three directions
// that match how the parts actually come out — the sensor back out of the
// chassis, the card door sideways off the grip, the battery down out of it.
const TRAVEL = {
  hood: [0, 224, 0],
  frontGroup: [0, 184, 0],
  zoomRing: [0, 152, 0],
  barrel: [0, 82, 0],
  rearGroup: [0, 46, 0],
  mountRing: [0, 18, 0],
  bodyShell: [0, -14, 0],
  sensor: [0, -118, 14],
  cardDoor: [86, -10, 0],
  battery: [20, -28, -64],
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

// Rest-state bounding boxes, used only to size the projection so the fully
// exploded figure still fits the viewBox.
const BOXES = {
  hood: [-HOOD_MAX_R, HOOD_MAX_R, HOOD.s0, HOOD_MAX_S, AXIS_Z - HOOD_MAX_R, AXIS_Z + HOOD_MAX_R],
  frontGroup: [-FRONT.rOut, FRONT.rOut, FRONT.s0, FRONT.s1, AXIS_Z - FRONT.rOut, AXIS_Z + FRONT.rOut],
  zoomRing: [-ZOOM.rOut, ZOOM.rOut, ZOOM.s0, ZOOM.s1, AXIS_Z - ZOOM.rOut, AXIS_Z + ZOOM.rOut],
  barrel: [-BARREL.rFocus, BARREL.rFocus, BARREL.s0, BARREL.s1, AXIS_Z - BARREL.rFocus, AXIS_Z + BARREL.rFocus],
  rearGroup: [-REAR.rOut, REAR.rOut, REAR.s0, REAR.s1, AXIS_Z - REAR.rOut, AXIS_Z + REAR.rOut],
  mountRing: [-MOUNT.rOut, MOUNT.rOut, MOUNT.s0, MOUNT.s1, AXIS_Z - MOUNT.rOut, AXIS_Z + MOUNT.rOut],
  bodyShell: [BODY.x, GRIP.x + GRIP.w, HUMP.y, GRIP.y + GRIP.d, 0, HUMP_Z + HUMP_H + 2],
  sensor: [IS_FRAME.x, IS_FRAME.x + IS_FRAME.w, IS_FRAME.y, COVER_Y + 1.2, IS_Z[0], IS_Z[1]],
  cardDoor: [CFE.x, DOOR.x + DOOR.w, CFE.y, DOOR.y + DOOR.d, DOOR_Z[0], DOOR_Z[1]],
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

// Push a solid one band darker, keeping its brightest highlight. Cavities and
// glass read wrong at the tone their own normals ask for.
const darken = (paths, by = 1) => {
  const shades = ["", "", "", ""];
  [...paths.shades, paths.top].forEach((d, index) => {
    if (!d) return;
    shades[Math.max(0, Math.min(3, index - by))] += d;
  });
  return { ...paths, shades, top: "" };
};

const dots = (points, { radius = 0.85, cls = "t0" } = {}) =>
  points.length
    ? `<g class="${cls}">${points.map(([x, y]) => `<circle cx="${num(x)}" cy="${num(y)}" r="${radius}"/>`).join("")}</g>`
    : "";

// ribsOf with a fade returns {d, alpha} rows: bucket them so knurling softens
// toward the silhouette instead of piling up into a solid band.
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

// A quad-strip surface built from matched rings. Used for the petal hood,
// whose lip is a wave cut across a cone and so is not a body of revolution.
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
      if (dot3(normal, refOf(i, j)) < 0) normal = mul3(normal, -1);
      keys.push(dot3(normal, V) > 1e-6 ? Math.min(3, bandOf(dot3(normal, L))) : null);
    }
    for (const { key, run } of runsByKey(keys)) {
      const points = [...run.map((j) => flatA[j]), ...run.map((j) => flatB[j]).reverse()];
      buckets[key].push(pathOf(oriented(points), true));
    }
    for (let j = 0; j < count; j++) {
      if ((keys[(j + count - 1) % count] !== null) !== (keys[j] !== null)) edges.push(pathOf([flatA[j], flatB[j]]));
    }
  }
  const shades = buckets.map((list) => list.join(""));
  return { fill: shades.join(""), shades, top: "", crease: "", outline: edges.join("") };
}

// roundedPlan with a radius per corner, in its corner order: +x-y, +x+y, -x+y,
// -x-y. The grip needs a swelling front and square shoulders where it runs
// into the body.
function cornerRing({ x, y, w, d }, radii, steps = 8) {
  const out = [];
  const spots = [
    [x + w, y, -90, radii[0]],
    [x + w, y + d, 0, radii[1]],
    [x, y + d, 90, radii[2]],
    [x, y, 180, radii[3]],
  ];
  for (const [cx, cy, start, asked] of spots) {
    const r = Math.max(0, Math.min(asked, w / 2, d / 2));
    if (r <= 0) {
      out.push([cx, cy]);
      continue;
    }
    const sx = cx === x ? x + r : x + w - r;
    const sy = cy === y ? y + r : y + d - r;
    for (let step = 0; step <= steps; step++) {
      const angle = ((start + (90 * step) / steps) * Math.PI) / 180;
      out.push([sx + r * Math.cos(angle), sy + r * Math.sin(angle)]);
    }
  }
  return out;
}

// An annular sector drawn flat on a radial face: bayonet lugs.
function sector(F, s, rIn, rOut, from, to, P, steps = 14) {
  const outer = Array.from({ length: steps + 1 }, (_, i) => iso(pointOf(F, s, rOut, from + ((to - from) * i) / steps), P));
  const inner = Array.from({ length: steps + 1 }, (_, i) => iso(pointOf(F, s, rIn, to + ((from - to) * i) / steps), P));
  return pathOf([...outer, ...inner], true);
}

const closedRing = (points, P) => pathOf(points.map((point) => iso(point, P)), true);

/* ------------------------------------------------------------------- figure */

export function build(opts = {}) {
  const pad = opts.pad ?? 12;

  // Size the projection on the fully exploded figure so nothing leaves the
  // frame when the scroll drives the explode to 1.
  const extent = [];
  for (const id of PARTS) {
    const [x0, x1, y0, y1, z0, z1] = BOXES[id];
    const [mx, my, mz] = TRAVEL[id];
    for (const [dx, dy, dz] of [[0, 0, 0], [mx, my, mz]])
      for (const x of [x0, x1]) for (const y of [y0, y1]) for (const z of [z0, z1]) extent.push([x + dx, y + dy, z + dz]);
  }
  const P = fitProjection(extent, WIDTH, HEIGHT, { pad, azimuth: AZIMUTH, elevation: ELEVATION });
  // The explode is lopsided: the lens train travels twice as far down-left as
  // the body parts travel up-right. Nudge the origin into the slack so the
  // camera is not parked in a corner before the scroll opens it.
  P.origin = [P.origin[0] - 20, P.origin[1] + 14];

  const F = frameAlong([0, 0, AXIS_Z], [0, 1, 0]);
  const at = (point) => iso(point, P);
  const [vx, vy] = towardViewer(P);

  const piece = (id, body, anchor) => {
    const [mx, my, mz] = TRAVEL[id];
    const tag = anchor ? ` data-x="${num(anchor[0])}" data-y="${num(anchor[1])}"` : "";
    return `<g class="pc" data-piece="${id}" data-m="${num(mx)},${num(my)},${num(mz)}"${tag}>${body}</g>`;
  };

  // A pane standing upright in the x/z plane, thin along y: sensor layers,
  // cards, the card door. extrude builds the prism, this names the faces.
  const pane = ({ x, y, w, d, r = 0, z }, options = {}) =>
    solid(extrude(ringOf({ x, y, w, d, r }, r > 0 ? 5 : 1), z[0], z[1] - z[0], P, { convex: true, bevel: options.bevel ?? 0 }), options);

  /* ---------------------------------------------------------------- battery */

  const battTop = BATT_Z[1];
  const contactPads = [0, 1, 2].map((index) => {
    const x = BATT.x + 6.5 + index * 8;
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
    solid(extrude(ringOf(BATT, 6), BATT_Z[0], BATT_Z[1] - BATT_Z[0], P, { convex: true, bevel: 1.2 }), {
      inner: [
        contactPads.map((d) => area("t0", d)).join(""),
        contactPads.map((d) => cr(d)).join(""),
        cr(lineOnTop([BATT.x + 1.5, BATT.y + 17.5], [BATT.x + BATT.w - 1.5, BATT.y + 17.5], battTop, P)),
        cr(sideSeam(BATT, BATT_Z[0] + 9, P, 6)),
        cr(sideSeam(BATT, BATT_Z[1] - 14, P, 6)),
      ].join(""),
    }),
  );

  /* -------------------------------------------------------------- card door */

  // Contact comb on the buried end of a card, drawn on its forward face.
  const fingers = (plan, zs, count, reach) => {
    const span = zs[1] - zs[0] - 5;
    return Array.from({ length: count }, (_, index) => {
      const z = zs[0] + 2.5 + (span * index) / (count - 1);
      return segment([plan.x + 1.4, plan.y + plan.d, z], [plan.x + 1.4 + reach, plan.y + plan.d, z], P);
    }).join("");
  };
  const faceRect = (plan, zs, from, inset) =>
    pathOf(
      [
        at([plan.x + from, plan.y + plan.d, zs[0] + inset]),
        at([plan.x + plan.w - 2.4, plan.y + plan.d, zs[0] + inset]),
        at([plan.x + plan.w - 2.4, plan.y + plan.d, zs[1] - inset]),
        at([plan.x + from, plan.y + plan.d, zs[1] - inset]),
      ],
      true,
    );
  const cardDoor = piece(
    "cardDoor",
    [
      pane({ ...SDC, z: SDC_Z }, { inner: cr(fingers(SDC, SDC_Z, 9, 7)) + cr(faceRect(SDC, SDC_Z, 13, 3)) }),
      pane({ ...CFE, z: CFE_Z }, { inner: cr(fingers(CFE, CFE_Z, 13, 9)) + cr(faceRect(CFE, CFE_Z, 16, 4)) }),
      pane({ ...DOOR, z: DOOR_Z }, {
        bevel: 0.9,
        inner: cr(planOutline(insetPlan(DOOR, 0.9), DOOR_Z[1], P, 5)) + cr(sideSeam(DOOR, DOOR_Z[0] + 23, P, 5)),
      }),
      [DOOR_Z[0] + 5, DOOR_Z[1] - 11]
        .map((z) => solid(cylinder(DOOR.x + 1.3, DOOR.y + 2.6, 2.6, z, 6, P, 20), { crease: false }))
        .join(""),
    ].join(""),
    at([CFE.x + 4 + TRAVEL.cardDoor[0], CFE.y + CFE.d + TRAVEL.cardDoor[1], CFE_Z[0] - 1]),
  );

  /* ----------------------------------------------------------------- sensor */

  const actuators = [-22, 22].map((x) => {
    const A = frameAlong([x, IS_FRAME.y, AXIS_Z], [0, 1, 0]);
    return solid(disc(-3.4, 0, 6.4, A, P, { steps: 28 }), { crease: false });
  });
  const sensor = piece(
    "sensor",
    [
      pane({ ...IS_FRAME, z: IS_Z }, {
        bevel: 1,
        inner:
          cr(planOutline(insetPlan(IS_FRAME, 4.5), IS_Z[1], P, 5)) +
          dots(corners(insetPlan(IS_FRAME, 2.6)).map(([x, y]) => at([x, y, IS_Z[1]])), { radius: 0.8 }),
      }),
      actuators.join(""),
      pane({ ...PLATE, z: PLATE_Z }, {
        bevel: 0.8,
        inner: dots(corners(insetPlan(PLATE, 3)).map(([x, y]) => at([x, y, PLATE_Z[1]])), { radius: 0.8 }),
      }),
      pane({ ...DIE, z: DIE_Z }, {
        lit: true,
        inner: cr(
          pathOf(
            [
              at([DIE.x + 1.8, DIE.y + DIE.d, DIE_Z[0] + 1.8]),
              at([DIE.x + DIE.w - 1.8, DIE.y + DIE.d, DIE_Z[0] + 1.8]),
              at([DIE.x + DIE.w - 1.8, DIE.y + DIE.d, DIE_Z[1] - 1.8]),
              at([DIE.x + 1.8, DIE.y + DIE.d, DIE_Z[1] - 1.8]),
            ],
            true,
          ),
        ),
      }),
      COVER.map((bar) => pane({ x: bar.x, y: COVER_Y, w: bar.w, d: 1.2, z: bar.z }, { crease: false })).join(""),
    ].join(""),
    at([DIE.x + DIE.w, DIE.y + DIE.d + TRAVEL.sensor[1], DIE_Z[1] + TRAVEL.sensor[2]]),
  );

  /* ------------------------------------------------------------- body shell */

  const gripRing = cornerRing(GRIP, GRIP_R, 9);
  const panelRing = cornerRing(PANEL, PANEL_R, 9);
  // Fine stipple on the inset rubber panel: one dot column per visible facet.
  const stipple = [];
  for (let index = 0; index < panelRing.length; index += 2) {
    const [ax, ay] = panelRing[index];
    const [bx, by] = panelRing[(index + 1) % panelRing.length];
    const dx = bx - ax;
    const dy = by - ay;
    const length = Math.hypot(dx, dy) || 1;
    if ((dy / length) * vx + (-dx / length) * vy <= 0.3) continue;
    for (let z = PANEL_Z[0] + 6; z <= PANEL_Z[1] - 6; z += 9) stipple.push(at([ax + dx * 0.5, ay + dy * 0.5, z]));
  }

  const releaseFrame = frameAlong([-43, 0, 54], [0, 1, 0]);
  const bodyShell = piece(
    "bodyShell",
    [
      solid(slabOf(BODY, 0, BODY_H, P, 8, 1.4), {
        inner: [
          cr(sideSeam(BODY, BODY_H - 8, P, 8)),
          cr(sideSeam(BODY, 4.5, P, 8)),
          dots(
            [
              [-62, 0.25, 7],
              [-62, 0.25, 73],
              [-43, 0.25, 76],
              [-24, 0.25, 7],
            ].map(([x, y, z]) => at([x, y, z])),
            { radius: 0.85 },
          ),
        ].join(""),
      }),
      solid(disc(0, 3.2, 5.6, releaseFrame, P, { steps: 24 }), { crease: false }),
      solid(disc(0, 2.2, 3.4, frameAlong([-45, 0, 30], [0, 1, 0]), P, { steps: 20 }), { crease: false }),
      solid(disc(0, 1.6, 4.6, frameAlong([-58, 0, 66], [0, 1, 0]), P, { steps: 20 }), { crease: false }),
      // The grip is the same shell swelling forward: drawn over the body side,
      // so its cheek and the body plate are one plane.
      solid(extrude(gripRing, 0, GRIP_H, P, { convex: true, bevel: 1.2 }), { crease: false }),
      solid(extrude(panelRing, PANEL_Z[0], PANEL_Z[1] - PANEL_Z[0], P, { convex: true, bevel: 0.8 }), {
        inner: cr(onTop(panelRing, PANEL_Z[1], P, true)) + dots(stipple, { radius: 0.5 }),
      }),
      // Card-door seam and its thumb lip, on the cheek the grip just laid down.
      cr(
        pathOf(
          [
            at([BODY.x + BODY.w + 0.2, DOOR.y, DOOR_Z[0]]),
            at([BODY.x + BODY.w + 0.2, DOOR.y + DOOR.d, DOOR_Z[0]]),
            at([BODY.x + BODY.w + 0.2, DOOR.y + DOOR.d, DOOR_Z[1]]),
            at([BODY.x + BODY.w + 0.2, DOOR.y, DOOR_Z[1]]),
          ],
          true,
        ),
      ) +
        cr(segment([BODY.x + BODY.w + 0.2, DOOR.y + DOOR.d - 4, 22], [BODY.x + BODY.w + 0.2, DOOR.y + DOOR.d - 4, 48], P)),
      solid(slabOf(SHOULDER, BODY_H, 1.4, P, 6), {
        inner: dots(corners(insetPlan(SHOULDER, 3.4)).map(([x, y]) => at([x, y, BODY_H + 1.5])), { radius: 0.8 }),
      }),
      [
        [26, -24, 3.2],
        [35, -24, 3.2],
        [44, -24, 3.2],
      ]
        .map(([cx, cy, r]) => solid(cylinder(cx, cy, r, BODY_H, 1.6, P, 16), { crease: false }))
        .join(""),
      solid(cylinder(48, 2, 9.5, GRIP_H - 3.6, 3.6, P, 24), { crease: false }),
      solid(cylinder(50, 0, 7, GRIP_H, 3.2, P, 24, 0.7), {
        inner: cr(onTop(circleRing(50, 0, 3.4, 24), GRIP_H + 3.2, P, true)),
      }),
      solid(slabOf(HUMP, HUMP_Z, HUMP_H, P, 8, 1.2), {
        inner: [
          cr(sideSeam(HUMP, HUMP_Z + 2.5, P, 8)),
          dots([[-16, -22, HUMP_Z + 12], [16, -22, HUMP_Z + 12]].map((point) => at(point)), { radius: 0.8 }),
        ].join(""),
      }),
      solid(slabOf(SHOE, HUMP_Z + HUMP_H, 2, P, 6), {
        inner: cr(onTop(ringOf(insetPlan(SHOE, 2.2), 4), HUMP_Z + HUMP_H + 2, P, true)),
      }),
    ].join(""),
  );

  /* ------------------------------------------------------------- mount ring */

  const lugs = [0, 1, 2]
    .map((index) => sector(F, MOUNT.s1 + 0.02, 24, MOUNT.rBore - 0.2, index * (TAU / 3) + 0.34, index * (TAU / 3) + 1.52, P))
    .join("");
  const mountRing = piece(
    "mountRing",
    solid(
      lathe(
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
      ),
      {
        outline: false,
        inner: [
          area("t0", lugs),
          cr(lugs),
          cr(spokesOf(F, MOUNT.s1 + 0.03, 24.4, 26.6, 12, P, { phase: 2.4, from: 2.4, to: 3.5 })),
          dots(dotsOf(F, MOUNT.s1 + 0.05, 31, 8, P, { all: true, phase: 0.2 }), { radius: 0.9 }),
        ].join(""),
        extra: [
          ln(circleOf(F, MOUNT.s1, MOUNT.rOut, P)),
          ln(circleOf(F, MOUNT.s1, MOUNT.rBore, P)),
          ln(silhouetteOf([[MOUNT.s0, MOUNT.rOut], [MOUNT.s1, MOUNT.rOut]], F, P)),
          cr(circleOf(F, 1.6, MOUNT.rBore, P)),
        ].join(""),
      },
    ),
    at(pointOf(F, MOUNT.s1 + TRAVEL.mountRing[1], MOUNT.rOut, 1.95)),
  );

  /* -------------------------------------------------------------- rear group */

  // Glass meridians run from the rim back toward the axis, so the lathe takes
  // the concave face — the side turned toward the viewer.
  const glassStack = (dishes, dome) =>
    [
      solid(darken(lathe(dome.meridian, F, P, { rims: "none" }), 2), {
        outline: false,
        extra: cr(circleOf(F, dome.rim[0], dome.rim[1], P)),
      }),
      ...dishes.map(({ meridian, rim }, index) =>
        solid(darken(lathe(meridian, F, P, { fill: "mask", rims: "none" }), index ? 1 : 2), {
          outline: false,
          extra: cr(circleOf(F, rim[0], rim[1], P)),
        }),
      ),
    ].join("");

  const rearGroup = piece(
    "rearGroup",
    [
      glassStack(
        [
          { meridian: [[16, 19], [14.6, 13, 1], [13, 8]], rim: [16, 19] },
          { meridian: [[22, REAR.rBore - 0.5], [21, 27, 1], [18.6, 23.6, 1], [16, 19]], rim: [22, REAR.rBore - 0.5] },
        ],
        { meridian: [[13, 8], [14.1, 5.6, 1], [14.9, 0, 1]], rim: [13, 8] },
      ),
      solid(
        lathe(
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
        ),
        {
          outline: false,
          extra: [
            ln(circleOf(F, REAR.s1, REAR.rOut, P)),
            ln(circleOf(F, REAR.s1, REAR.rBore, P)),
            ln(silhouetteOf([[REAR.s0, REAR.rOut], [REAR.s1, REAR.rOut]], F, P)),
          ].join(""),
        },
      ),
    ].join(""),
  );

  /* ------------------------------------------------------------------ barrel */

  // Switch plate on the fixed collar, a curved tab raised off the barrel wall.
  const plateAngle = Math.atan2(dot3(F.v, [0, 0, 1]), dot3(F.u, [0, 0, 1])) + 1.2;
  const switchPlate = (() => {
    const steps = 12;
    const spread = 0.32;
    const rows = [0, 1].map((layer) =>
      Array.from({ length: steps + 1 }, (_, i) =>
        pointOf(F, 29.5 + layer * 9.5, BARREL.rCollar + 1.5, plateAngle - spread + ((2 * spread) * i) / steps),
      ),
    );
    const outline = pathOf([...rows[0].map((p) => iso(p, P)), ...[...rows[1]].reverse().map((p) => iso(p, P))], true);
    const ribs = [0, 1, 2]
      .map((index) => {
        const angle = plateAngle - spread + 0.1 + index * 0.18;
        return pathOf([iso(pointOf(F, 30.8, BARREL.rCollar + 1.6, angle), P), iso(pointOf(F, 37.8, BARREL.rCollar + 1.6, angle), P)]);
      })
      .join("");
    return area("t2", outline) + cr(ribs) + ln(outline);
  })();

  const barrel = piece(
    "barrel",
    solid(
      lathe(
        [
          [BARREL.s0, 0],
          [BARREL.s0, 41.5],
          [27.6, BARREL.rCollar],
          [40, BARREL.rCollar],
          [40, BARREL.rFocus],
          [ZOOM.s0, BARREL.rFocus],
          [ZOOM.s0, BARREL.rInner],
          [BARREL.s1, BARREL.rInner],
          [BARREL.s1, 0],
        ],
        F,
        P,
        { steps: 128 },
      ),
      {
        inner: [
          cr(arcOf(F, 41.6, BARREL.rFocus, P, { slope: 0 }) + arcOf(F, 54.4, BARREL.rFocus, P, { slope: 0 })),
          faded(ribsOf(F, 41.6, 54.4, BARREL.rFocus, 60, P, { fade: [0.1, 0.55] })),
          switchPlate,
        ].join(""),
      },
    ),
  );

  /* --------------------------------------------------------------- zoom ring */

  const zoomRing = piece(
    "zoomRing",
    solid(
      lathe(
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
      ),
      {
        outline: false,
        inner: [
          faded(ribsOf(F, ZOOM.s0 + 3.4, ZOOM.s1 - 3.4, ZOOM.rOut, 104, P, { fade: [0.08, 0.5] })),
          cr(arcOf(F, ZOOM.s0 + 3.4, ZOOM.rOut, P, { slope: 0 }) + arcOf(F, ZOOM.s1 - 3.4, ZOOM.rOut, P, { slope: 0 })),
        ].join(""),
        extra: [
          ln(silhouetteOf([[ZOOM.s0, 42.4], [ZOOM.s0 + 2.2, ZOOM.rOut], [ZOOM.s1 - 2.2, ZOOM.rOut], [ZOOM.s1, 42.4]], F, P)),
          ln(circleOf(F, ZOOM.s1, 42.4, P)),
          ln(circleOf(F, ZOOM.s1, ZOOM.rIn, P)),
          cr(arcOf(F, ZOOM.s0, 42.4, P, { slope: 0 })),
        ].join(""),
      },
    ),
  );

  /* ------------------------------------------------------------- front group */

  const frontGroup = piece(
    "frontGroup",
    [
      glassStack(
        [
          { meridian: [[113.5, 24], [111.6, 17.4, 1], [110, 11]], rim: [113.5, 24] },
          { meridian: [[119, FRONT.rBore], [118, 36, 1], [116, 31, 1], [113.5, 24]], rim: [119, FRONT.rBore] },
        ],
        { meridian: [[110, 11], [111.4, 7.6, 1], [112.6, 0, 1]], rim: [110, 11] },
      ),
      solid(
        lathe(
          [
            [FRONT.s0, FRONT.rBore],
            [FRONT.s0, FRONT.rOut],
            [FRONT.step, FRONT.rOut],
            [FRONT.step, FRONT.rThread],
            [FRONT.s1, FRONT.rThread],
            [FRONT.s1, FRONT.rBore],
            [118.4, FRONT.rBore],
          ],
          F,
          P,
          { fill: "mask", steps: 128 },
        ),
        {
          outline: false,
          inner: [
            // Control ring knurl, its end grooves, and the filter thread.
            faded(ribsOf(F, 92.4, 100.6, FRONT.rOut, 132, P, { fade: [0.12, 0.6] })),
            cr(
              [88.6, 91, 92.4, 100.6]
                .map((s) => arcOf(F, s, FRONT.rOut, P, { slope: 0 }))
                .join("") + [121.4, 123.2, 125].map((s) => arcOf(F, s, FRONT.rThread, P, { slope: 0 })).join(""),
            ),
          ].join(""),
          extra: [
            ln(circleOf(F, FRONT.s1, FRONT.rThread, P)),
            ln(circleOf(F, FRONT.s1, FRONT.rBore, P)),
            ln(silhouetteOf([[FRONT.s0, FRONT.rOut], [FRONT.step, FRONT.rOut]], F, P)),
            ln(silhouetteOf([[FRONT.step, FRONT.rThread], [FRONT.s1, FRONT.rThread]], F, P)),
            cr(arcOf(F, FRONT.step, FRONT.rOut, P, { slope: 0 })),
          ].join(""),
        },
      ),
    ].join(""),
    at(pointOf(F, 119 + TRAVEL.frontGroup[1], FRONT.rBore, 1.7)),
  );

  /* -------------------------------------------------------------------- hood */

  const hoodSteps = 120;
  const angles = Array.from({ length: hoodSteps }, (_, index) => (index / hoodSteps) * TAU);
  const lipRing = (inset) =>
    angles.map((angle) => {
      const s = hoodLip(angle);
      return pointOf(F, s, hoodRadius(s) - inset, angle);
    });
  const baseRing = (inset) => angles.map((angle) => pointOf(F, HOOD.sFlare, HOOD.rCollar - inset, angle));
  const outerFlare = shellBands([baseRing(0), lipRing(0)], P, (_, j) => radialOf(F, angles[j]));
  const innerFlare = shellBands([lipRing(HOOD.wall), baseRing(HOOD.wall)], P, (_, j) => mul3(radialOf(F, angles[j]), -1));
  const lipFace = shellBands([lipRing(0), lipRing(HOOD.wall)], P, () => F.a);
  const hood = piece(
    "hood",
    [
      solid(
        lathe(
          [
            [HOOD.s0, HOOD.rBore],
            [HOOD.s0, 45.2],
            [HOOD.sFlare, HOOD.rCollar],
            [HOOD.sFlare, HOOD.rCollar - HOOD.wall],
            [HOOD.s0 + 1.6, HOOD.rBore],
          ],
          F,
          P,
          { fill: "mask", steps: 128 },
        ),
        {
          outline: false,
          inner: cr(arcOf(F, HOOD.s0 + 4.5, 45.5, P, { slope: 0 })),
          extra: [
            ln(silhouetteOf([[HOOD.s0, 45.2], [HOOD.sFlare, HOOD.rCollar]], F, P)),
            ln(circleOf(F, HOOD.s0, HOOD.rBore, P)),
            cr(arcOf(F, HOOD.s0, 45.2, P, { slope: 0 })),
          ].join(""),
        },
      ),
      solid(outerFlare, { outline: false }),
      solid(darken(innerFlare), { outline: false }),
      solid(lipFace, { outline: false }),
      ln(outerFlare.outline),
      ln(closedRing(lipRing(0), P)),
      cr(closedRing(lipRing(HOOD.wall), P)),
      cr(closedRing(baseRing(0), P)),
    ].join(""),
  );

  /* ---------------------------------------------------------------- assembly */

  // Painter's order, farthest first. Depth rises with x + y, so the body-side
  // internals (which travel back on -Y) are laid down before the shell, and
  // the lens train follows from the mount outward.
  const svg = [battery, cardDoor, sensor, bodyShell, mountRing, rearGroup, barrel, zoomRing, frontGroup, hood].join("");

  const anchor = (point) => {
    const [x, y] = at(point);
    return { x: Math.round(x * 10) / 10, y: Math.round(y * 10) / 10 };
  };
  const shift = (point, id) => point.map((value, index) => value + TRAVEL[id][index]);

  const legend = [
    { id: "sensor", labelKey: "kit.fig1.legend.sensor", ...anchor(shift([DIE.x + DIE.w + 1, DIE.y + DIE.d, DIE_Z[1] + 1], "sensor")) },
    { id: "ibis", labelKey: "kit.fig1.legend.ibis", ...anchor(shift([IS_FRAME.x - 1, IS_FRAME.y, IS_Z[0] - 1], "sensor")) },
    { id: "cards", labelKey: "kit.fig1.legend.cards", ...anchor(shift([CFE.x + 4, CFE.y + CFE.d, CFE_Z[0] - 1], "cardDoor")) },
    { id: "mount", labelKey: "kit.fig1.legend.mount", ...anchor(pointOf(F, MOUNT.s1 + TRAVEL.mountRing[1], MOUNT.rOut, 1.95)) },
    { id: "glass", labelKey: "kit.fig1.legend.glass", ...anchor(pointOf(F, 116 + TRAVEL.frontGroup[1], 30, 1.5)) },
  ];

  // `projection` is additive to the contract: the runtime needs it to turn a
  // part's world-unit `data-m` into the screen translation it animates.
  return { viewBox: `0 0 ${WIDTH} ${HEIGHT}`, svg, legend, parts: [...PARTS], projection: P };
}

export default build;
