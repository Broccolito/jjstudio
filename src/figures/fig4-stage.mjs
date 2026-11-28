// Fig. 4 / Fig. 5 — the stage, studio state and field state. One drawing, two states.
//
// World units: 1 unit = 0.1 m, so 1 m = 10 units and the floor plate is 50 x 60.
// The camera axis runs along the world diagonal (+x,+y) -> subject, which under
// azimuth 45 projects straight up the screen: the camera sits at the bottom of the
// plate, the sitter's mark in the middle, camera-left projects to screen-right.
//
//   KEY   theta   0 deg   (45 deg camera-left)  -> lower right of the mark
//   FILL  theta  90 deg   (45 deg camera-right) -> lower left of the mark
//   RIM   theta 180 deg   (opposite the key)    -> upper left, behind the sitter
//
// Every piece is one `pc` group carrying data-state (studio | field | both) and,
// for the lights, data-role (key | fill | rim). Emitting faces are their own
// sub-groups with class `lit` so the runtime can ink one light at a time.

import { fitProjection, iso, depthOf, pathOf, onTop, lineOnTop, slabOf } from "../../vendor/anatomy/kit/iso-kit.mjs";
import * as G from "../../vendor/anatomy/kit/lathe.mjs";

const M = 10; // units per metre
const PLATE = { x0: -2.5 * M, x1: 2.5 * M, y0: -3 * M, y1: 3 * M };
const UP = [0, 0, 1];

const MARK = [-3, -3];                      // the sitter's mark, on the floor
const AIM = [MARK[0], MARK[1], 1.2 * M];    // every light points at chest height
const CAMERA = [15.6, 16.6];                // on the camera axis, 2.7 m from the mark
const JAKE = [20.0, 13.0];                  // standing at the camera, to its side
const BAG = [22.3, 8.5];                    // open bag on the floor at Jake's feet
const SUN_AT = 160;                         // degrees round the mark: behind camera-right
const FLASH = { top: 1.15 * M, head: 1.15 * M + 3.3 }; // compact stand, speedlight head

const UNITS = [
  { role: "key", at: [19, -3], h: 18.5, slide: [16, 0, 0] },
  { role: "fill", at: [-3, 22], h: 17.5, slide: [0, 16, 0] },
  { role: "rim", at: [-17, -3], h: 16.5, slide: [-14, 0, 0] },
];

/* ------------------------------------------------------------------ geometry */

const signedArea = (points) =>
  points.reduce((sum, [x, y], index) => {
    const [nx, ny] = points[(index + 1) % points.length];
    return sum + x * ny - nx * y;
  }, 0);
const oriented = (points) => (signedArea(points) < 0 ? [...points].reverse() : points);

const flat2 = (p) => [p[0], p[1]];
const lift = (p, z) => [p[0], p[1], z];

// right-handed frame with a horizontal u, so lathe rings sit level
function frameTo(origin, axis) {
  const a = G.unit3(axis);
  let u = G.cross3(UP, a);
  if (G.len3(u) < 1e-6) u = [1, 0, 0];
  u = G.unit3(u);
  return G.frameOf(origin, a, u, G.unit3(G.cross3(a, u)));
}

// forward / right / up basis for an oriented box, forward horizontal
function basisOf(forward) {
  const f = G.unit3([forward[0], forward[1], 0]);
  const r = G.unit3(G.cross3(f, UP));
  return { f, r, u: UP };
}

// box corners, index = (r sign)<<2 | (f sign)<<1 | (u sign)
function boxVerts(centre, { f, r, u }, [hr, hf, hu]) {
  const out = [];
  for (const sr of [-1, 1]) for (const sf of [-1, 1]) for (const su of [-1, 1]) {
    out.push(G.add3(centre, G.add3(G.mul3(r, sr * hr), G.add3(G.mul3(f, sf * hf), G.mul3(u, su * hu)))));
  }
  return out;
}
const BOX_FACES = [
  [0, 1, 3, 2], [4, 6, 7, 5],   // -r, +r
  [0, 4, 5, 1], [2, 3, 7, 6],   // -f, +f
  [0, 2, 6, 4], [1, 5, 7, 3],   // -u, +u
];
const BOX_FRONT = 3;            // the +f face

const centroid = (points) => {
  const sum = points.reduce((a, p) => G.add3(a, p), [0, 0, 0]);
  return G.mul3(sum, 1 / points.length);
};

// convex polyhedron: tone-banded faces, creases between two visible faces,
// silhouette from the 2D hull. `skip` leaves a face to be drawn on its own.
function poly3(verts, faces, P, { inside = null, skip = [] } = {}) {
  const V = G.viewOf(P);
  const L = G.lightOf(P);
  const mid = inside ?? centroid(verts);
  const screen = verts.map((p) => iso(p, P));
  const shades = ["", "", "", ""];
  const seen = faces.map(() => false);
  faces.forEach((face, index) => {
    const pts = face.map((i) => verts[i]);
    let n = G.unit3(G.cross3(G.sub3(pts[1], pts[0]), G.sub3(pts[2], pts[0])));
    if (G.dot3(n, G.sub3(centroid(pts), mid)) < 0) n = G.mul3(n, -1);
    seen[index] = G.dot3(n, V) > 1e-6;
    if (!seen[index] || skip.includes(index)) return;
    shades[Math.min(3, G.bandOf(G.dot3(n, L)))] += pathOf(oriented(face.map((i) => screen[i])), true);
  });
  const edges = new Map();
  faces.forEach((face, index) => {
    face.forEach((a, at) => {
      const b = face[(at + 1) % face.length];
      const key = a < b ? `${a}:${b}` : `${b}:${a}`;
      if (!edges.has(key)) edges.set(key, []);
      edges.get(key).push(index);
    });
  });
  let crease = "";
  for (const [key, owners] of edges) {
    if (owners.length !== 2 || !owners.every((index) => seen[index])) continue;
    const [a, b] = key.split(":").map(Number);
    crease += pathOf([screen[a], screen[b]]);
  }
  const hull = pathOf(G.hullOf(screen), true);
  return { fill: hull, outline: hull, crease, shades, top: "" };
}

// one face on its own, oriented and projected
function faceOf(verts, face, P) {
  return pathOf(oriented(face.map((i) => iso(verts[i], P))), true);
}

/* -------------------------------------------------------------------- output */

const tone = (index, d) => (d ? `<path class="t${index}" d="${d}"/>` : "");
const LN = (d) => (d ? `<path class="ln" vector-effect="non-scaling-stroke" d="${d}"/>` : "");
const CR = (d) => (d ? `<path class="cr" vector-effect="non-scaling-stroke" d="${d}"/>` : "");

// paint a solid: silhouette first so nothing shows through, then the tone bands
function solid(paths, { base = 1 } = {}) {
  const out = [tone(base, paths.fill)];
  paths.shades.forEach((d, index) => out.push(tone(index, d)));
  out.push(tone(3, paths.top));
  out.push(CR(paths.crease), CR(paths.bevel), LN(paths.outline));
  return out.join("");
}

const group = (body, attrs) => {
  const text = Object.entries(attrs)
    .filter(([, value]) => value !== undefined && value !== null && value !== "")
    .map(([key, value]) => ` ${key}="${value}"`)
    .join("");
  return `<g${text}>${body}</g>`;
};

const piece = (id, state, body, extra = {}) =>
  group(body, { class: "pc", "data-piece": id, "data-state": state, ...extra });

const move = (vector) => vector.map((value) => Math.round(value * 10) / 10).join(",");
const round1 = (value) => Math.round(value * 10) / 10;

/* ---------------------------------------------------------------- assemblies */

// a cylinder between two world points
function rod(from, to, radius, P, options = {}) {
  const axis = G.sub3(to, from);
  return G.disc(0, G.len3(axis), radius, frameTo(from, axis), P, options);
}

// three-leg stand: splayed legs, collar, column, spigot
function standParts(at, columnTop, P, { legR = 5.6, legRadius = 0.26, hub = 5.5, column = 0.42, phase = 0 } = {}) {
  const base = [at[0], at[1], 0];
  const out = [];
  const legs = [];
  for (let index = 0; index < 3; index++) {
    const angle = phase + (index / 3) * Math.PI * 2;
    const tip = [at[0] + legR * Math.cos(angle), at[1] + legR * Math.sin(angle), 0];
    legs.push({ tip, depth: depthOf(tip, P) });
  }
  legs.sort((a, b) => a.depth - b.depth);
  for (const { tip } of legs) out.push(solid(rod(lift(flat2(at), hub), tip, legRadius, P), { base: 0 }));
  out.push(solid(rod(base, lift(flat2(at), columnTop), column, P), { base: 1 }));
  return out.join("");
}

// a studio unit: strobe body + speed ring + softbox on a stand
function studioUnit(unit, P) {
  const origin = [unit.at[0], unit.at[1], unit.h];      // speed-ring plane, over the base
  const axis = G.unit3(G.sub3(AIM, origin));            // points down at the sitter
  const F = frameTo(origin, axis);
  const half0 = 1.9;                                    // speed ring half-width
  const half1 = 0.5 * M;                                // 1 m softbox
  const depth = 5.5;

  // softbox: tapered box, front face held back for the lit sub-group
  const corner = (s, half, sr, su) =>
    G.add3(origin, G.add3(G.mul3(axis, s), G.add3(G.mul3(F.u, sr * half), G.mul3(F.v, su * half))));
  const verts = [];
  for (const [s, half] of [[0, half0], [depth, half1]]) {
    for (const [sr, su] of [[-1, -1], [-1, 1], [1, 1], [1, -1]]) verts.push(corner(s, half, sr, su));
  }
  const faces = [
    [0, 1, 2, 3],        // 0 back, at the speed ring
    [4, 5, 6, 7],        // 1 front, the emitting face
    [0, 1, 5, 4], [1, 2, 6, 5], [2, 3, 7, 6], [3, 0, 4, 7],
  ];
  const box = poly3(verts, faces, P, { inside: G.add3(origin, G.mul3(axis, depth * 0.5)), skip: [1] });

  // the emitting face: a frame in lit-side with the diffusion panel inset in lit-top
  const inner = [];
  for (const [sr, su] of [[-1, -1], [-1, 1], [1, 1], [1, -1]]) inner.push(corner(depth, half1 - 0.55, sr, su));
  const faceOuter = faceOf(verts, [4, 5, 6, 7], P);
  const facePanel = pathOf(oriented(inner.map((p) => iso(p, P))), true);
  const lit = group(
    `<path class="lit-side" d="${faceOuter}"/><path class="lit-top" d="${facePanel}"/>` +
      CR(facePanel) + LN(faceOuter),
    { class: "lit", "data-piece": `face-${unit.role}`, "data-role": unit.role },
  );

  // strobe body behind the ring, plus the speed ring itself
  const body = G.lathe(
    [[-7.0, 0], [-7.0, 0.8], [-6.6, 1.3], [-6.2, 1.72], [-1.9, 1.72], [-1.4, 2.35], [-0.2, 2.35], [-0.2, 0]],
    F, P, { rims: "all" },
  );
  const ribs = G.ribsOf(F, -6.0, -2.2, 1.72, 12, P, { least: 0.2 });
  const seam = G.arcOf(F, -3.9, 1.72, P, { slope: 0 });

  const standTop = unit.h - 1.7;
  return (
    standParts(unit.at, standTop, P, { phase: Math.atan2(-axis[1], -axis[0]) }) +
    solid(rod([unit.at[0], unit.at[1], standTop - 0.5], [unit.at[0], unit.at[1], unit.h - 0.2], 0.95, P), { base: 2 }) +
    solid(body, { base: 1 }) + CR(ribs) + CR(seam) +
    solid(box, { base: 1 }) + lit
  );
}

// hairline fan from an emitting face to the mark
function fanOf(unit, P, { spread = 0.5 * M, reach = 5.5, height = null } = {}) {
  const origin = [unit.at[0], unit.at[1], height ?? unit.h];
  const axis = G.unit3(G.sub3(AIM, origin));
  const F = frameTo(origin, axis);
  const target = [MARK[0], MARK[1], 0];
  const lines = [-1, 0, 1].map((side) => {
    const start = G.add3(origin, G.add3(G.mul3(axis, reach), G.mul3(F.u, side * spread)));
    return pathOf([iso(start, P), iso(target, P)]);
  });
  return lines.join("");
}

// cable: one path, floor-hugging, so DrawSVG can retract it
function cableOf(at, route, P) {
  const points = G.fillet([lift(at, 0.2), ...route.map((p) => lift(p, 0.2))], 2.4, 5);
  return pathOf(points.map((p) => iso(p, P)));
}

// where a cable meets the plate edge, a plug: the line ends on something
function plugOf(end, P) {
  const plan = Array.from({ length: 14 }, (_, step) => {
    const angle = (step / 14) * Math.PI * 2;
    return [end[0] + 0.85 * Math.cos(angle), end[1] + 0.85 * Math.sin(angle)];
  });
  return tone(3, onTop(plan, 0.2, P, true)) + LN(onTop(plan, 0.2, P, true));
}

// the plan footprint a studio unit leaves behind
function ghostOf(unit, P) {
  const origin = [unit.at[0], unit.at[1], unit.h];
  const axis = G.unit3(G.sub3(AIM, origin));
  const F = frameTo(origin, axis);
  const half = 0.5 * M;
  const shadow = [[-1, -1], [-1, 1], [1, 1], [1, -1]].map(([sr, su]) =>
    flat2(G.add3(origin, G.add3(G.mul3(axis, 5.5), G.add3(G.mul3(F.u, sr * half), G.mul3(F.v, su * half))))),
  );
  const phase = Math.atan2(-axis[1], -axis[0]);
  let legs = "";
  for (let index = 0; index < 3; index++) {
    const angle = phase + (index / 3) * Math.PI * 2;
    legs += lineOnTop(unit.at, [unit.at[0] + 4.8 * Math.cos(angle), unit.at[1] + 4.8 * Math.sin(angle)], 0, P);
  }
  const collar = onTop(
    Array.from({ length: 18 }, (_, step) => {
      const angle = (step / 18) * Math.PI * 2;
      return [unit.at[0] + 1.1 * Math.cos(angle), unit.at[1] + 1.1 * Math.sin(angle)];
    }),
    0, P, true,
  );
  return LN(onTop(shadow, 0, P, true)) + LN(legs) + LN(collar);
}

// camera on a tripod, aimed at the mark
function cameraRig(P) {
  const apex = lift(CAMERA, 1.2 * M);
  const forward = G.sub3([MARK[0], MARK[1], 0], lift(CAMERA, 0));
  const basis = basisOf(forward);
  const out = [];
  const legs = [];
  const away = Math.atan2(JAKE[1] - CAMERA[1], JAKE[0] - CAMERA[0]) + Math.PI / 3;
  for (let index = 0; index < 3; index++) {
    const angle = away + (index / 3) * Math.PI * 2;
    const tip = [CAMERA[0] + 6 * Math.cos(angle), CAMERA[1] + 6 * Math.sin(angle), 0];
    legs.push({ tip, depth: depthOf(tip, P) });
  }
  legs.sort((a, b) => a.depth - b.depth);
  for (const { tip } of legs) out.push(solid(rod(apex, tip, 0.42, P), { base: 0 }));
  out.push(solid(rod(apex, lift(CAMERA, 1.32 * M), 0.66, P), { base: 2 }));

  // tripod head
  const head = [CAMERA[0], CAMERA[1], 13.9];
  out.push(solid(poly3(boxVerts(head, basis, [0.85, 0.85, 0.7]), BOX_FACES, P), { base: 1 }));

  // body, finder hump, lens
  const bodyCentre = G.add3([CAMERA[0], CAMERA[1], 15.6], G.mul3(basis.f, -0.2));
  const bodyVerts = boxVerts(bodyCentre, basis, [1.55, 1.0, 1.1]);
  out.push(solid(poly3(bodyVerts, BOX_FACES, P), { base: 1 }));
  const hump = G.add3(bodyCentre, G.add3(G.mul3(UP, 1.35), G.mul3(basis.f, -0.1)));
  out.push(solid(poly3(boxVerts(hump, basis, [0.5, 0.5, 0.3]), BOX_FACES, P), { base: 2 }));
  const lensBase = G.add3(bodyCentre, G.mul3(basis.f, 0.95));
  const lensF = frameTo(lensBase, basis.f);
  out.push(solid(G.lathe([[0, 0], [0, 0.95], [1.7, 0.95], [1.9, 0.85], [2.7, 0.85], [2.7, 0]], lensF, P), { base: 1 }));
  out.push(CR(G.arcOf(lensF, 1.0, 0.95, P, { slope: 0 })));
  out.push(CR(pathOf([iso(G.add3(lensBase, G.mul3(basis.f, 2.7)), P), iso([MARK[0], MARK[1], 0], P)])));
  return out.join("");
}

// the sitter's mark: two tape strips crossed, inside a hairline ring
function markOf(P) {
  const strip = (angle) => {
    const c = Math.cos(angle);
    const s = Math.sin(angle);
    const long = 3.4;
    const wide = 0.4;
    return [
      [MARK[0] + c * long - s * wide, MARK[1] + s * long + c * wide],
      [MARK[0] + c * long + s * wide, MARK[1] + s * long - c * wide],
      [MARK[0] - c * long + s * wide, MARK[1] - s * long - c * wide],
      [MARK[0] - c * long - s * wide, MARK[1] - s * long + c * wide],
    ];
  };
  const ring = Array.from({ length: 36 }, (_, step) => {
    const angle = (step / 36) * Math.PI * 2;
    return [MARK[0] + 4.2 * Math.cos(angle), MARK[1] + 4.2 * Math.sin(angle)];
  });
  let out = "";
  for (const angle of [0, Math.PI / 2]) {
    const plan = strip(angle);
    out += tone(2, onTop(plan, 0, P, true)) + LN(onTop(plan, 0, P, true));
  }
  return out + CR(onTop(ring, 0, P, true));
}

// a simple standing figure
function figureOf(at, facing, P) {
  const basis = basisOf(facing);
  const hip = 0.88 * M;
  const out = [];
  const legs = [-1, 1].map((side) => G.add3(lift(at, 0), G.mul3(basis.r, side * 0.95)));
  legs.sort((a, b) => depthOf(a, P) - depthOf(b, P));
  for (const foot of legs) out.push(solid(rod(foot, G.add3(foot, [0, 0, hip]), 0.78, P), { base: 1 }));
  const torso = G.solidOf([[0, 1.55], [1.8, 2.05], [5.2, 1.95], [6.4, 1.5]], frameTo(lift(at, hip), UP), P);
  out.push(solid(torso, { base: 1 }));
  const shoulder = hip + 5.5;
  const arms = [-1, 1].map((side) => G.add3(lift(at, shoulder), G.mul3(basis.r, side * 2.0)));
  arms.sort((a, b) => depthOf(a, P) - depthOf(b, P));
  for (const top of arms) out.push(solid(rod(top, G.add3(top, [0, 0, -5.0]), 0.55, P), { base: 0 }));
  out.push(solid(rod(lift(at, hip + 6.4), lift(at, hip + 7.3), 0.62, P), { base: 2 }));
  out.push(solid(G.sphereOf(lift(at, hip + 8.3), 1.12, P), { base: 1 }));
  return out.join("");
}

// bare speedlight on a compact stand, head tilted at the mark
function speedlightRig(unit, P) {
  const top = FLASH.top;
  const out = [standParts(unit.at, top, P, { legR: 3.4, legRadius: 0.22, hub: 3.4, column: 0.34, phase: 0.6 })];
  const basis = basisOf(G.sub3(AIM, lift(unit.at, top)));
  const bodyCentre = [unit.at[0], unit.at[1], top + 1.3];
  out.push(solid(poly3(boxVerts(bodyCentre, basis, [0.62, 0.48, 1.3]), BOX_FACES, P), { base: 1 }));
  const headCentre = [unit.at[0], unit.at[1], FLASH.head];
  const axis = G.unit3(G.sub3(AIM, headCentre));
  const right = G.unit3(G.cross3(axis, UP));
  const headBasis = { f: axis, r: right, u: G.unit3(G.cross3(right, axis)) };
  const verts = boxVerts(headCentre, headBasis, [0.9, 0.62, 0.78]);
  out.push(solid(poly3(verts, BOX_FACES, P, { skip: [BOX_FRONT] }), { base: 1 }));
  const face = faceOf(verts, BOX_FACES[BOX_FRONT], P);
  out.push(group(`<path class="lit-top" d="${face}"/>` + LN(face), {
    class: "lit", "data-piece": `head-${unit.role}`, "data-role": unit.role,
  }));
  return out.join("");
}

// open bag: floor, four walls, lid thrown back, two LED lights and a speedlight
function bagOf(P) {
  const [bx, by] = BAG;
  const out = [];
  const wall = (plan, z0, z1, base) => solid(slabOf(plan, z0, z1 - z0, P, 3), { base });
  out.push(wall({ x: bx - 2.6, y: by - 2.0, w: 5.2, d: 4.0, r: 0.4 }, 0, 0.35, 1));

  // lid, hinged on the far wall and thrown back
  const angle = (115 * Math.PI) / 180;
  const along = [0, Math.cos(angle), Math.sin(angle)];
  const normal = [0, -Math.sin(angle), Math.cos(angle)];
  const hinge = [bx, by - 2.0, 3.0];
  const lidCentre = G.add3(hinge, G.add3(G.mul3(along, 2.0), G.mul3(normal, 0.16)));
  out.push(solid(poly3(boxVerts(lidCentre, { r: [1, 0, 0], f: along, u: normal }, [2.45, 2.0, 0.16]), BOX_FACES, P), { base: 2 }));

  // the far and side walls, then the contents, then the near wall over them
  out.push(wall({ x: bx - 2.25, y: by - 2.0, w: 4.5, d: 0.35, r: 0.1 }, 0.35, 3.0, 0));
  out.push(wall({ x: bx - 2.6, y: by - 2.0, w: 0.35, d: 4.0, r: 0.1 }, 0.35, 3.0, 1));
  out.push(wall({ x: bx + 2.25, y: by - 2.0, w: 0.35, d: 4.0, r: 0.1 }, 0.35, 3.0, 2));

  const panel = (cx, base) => {
    const verts = boxVerts([cx, by - 0.1, 2.5], { f: [0, 1, 0], r: [1, 0, 0], u: UP }, [1.15, 0.26, 2.15]);
    return solid(poly3(verts, BOX_FACES, P), { base });
  };
  out.push(panel(bx - 1.2, 1), panel(bx + 0.25, 2));
  // the third speedlight, standing in the bag: body and the wider head on top
  const upright = { f: [0, 1, 0], r: [1, 0, 0], u: UP };
  out.push(solid(poly3(boxVerts([bx + 1.75, by - 0.2, 2.0], upright, [0.5, 0.38, 1.65]), BOX_FACES, P), { base: 1 }));
  out.push(solid(poly3(boxVerts([bx + 1.75, by - 0.2, 4.1], upright, [0.72, 0.5, 0.62]), BOX_FACES, P), { base: 2 }));

  out.push(wall({ x: bx - 2.25, y: by + 1.65, w: 4.5, d: 0.35, r: 0.1 }, 0.35, 3.0, 3));
  out.push(CR(lineOnTop([bx - 2.25, by + 1.82], [bx + 2.25, by + 1.82], 3.0, P)));
  return out.join("");
}

/* --------------------------------------------------------------------- build */

const WIDTH = 800;
const HEIGHT = 520;
const PAD = 20;
const SKY = 56; // band kept clear above the drawing: the field state puts the sun there

// bounding box of every drawn coordinate: all path data here is M/L pairs
function boxOf(markup) {
  let box = null;
  for (const match of markup.matchAll(/ d="([^"]*)"/g)) {
    const numbers = match[1].match(/-?\d+(?:\.\d+)?/g);
    if (!numbers) continue;
    for (let at = 0; at + 1 < numbers.length; at += 2) {
      const x = Number(numbers[at]);
      const y = Number(numbers[at + 1]);
      box = box
        ? [Math.min(box[0], x), Math.min(box[1], y), Math.max(box[2], x), Math.max(box[3], y)]
        : [x, y, x, y];
    }
  }
  return box;
}

function scene(P) {
  /* ground ------------------------------------------------------------------ */
  const outline = onTop(
    [[PLATE.x0, PLATE.y0], [PLATE.x1, PLATE.y0], [PLATE.x1, PLATE.y1], [PLATE.x0, PLATE.y1]],
    0, P, true,
  );
  let grid = "";
  for (let x = PLATE.x0 + M; x <= PLATE.x1 - M + 1e-6; x += M) grid += lineOnTop([x, PLATE.y0], [x, PLATE.y1], 0, P);
  for (let y = PLATE.y0 + M; y <= PLATE.y1 - M + 1e-6; y += M) grid += lineOnTop([PLATE.x0, y], [PLATE.x1, y], 0, P);

  /* sky, field only --------------------------------------------------------- */
  const horizonY = round1(iso([PLATE.x0, PLATE.y0, 0], P)[1]);
  const horizon = `M14 ${horizonY}L${WIDTH - 14} ${horizonY}`;
  // the sun is the one thing with no place on the floor: its bearing is honest
  // (160 deg round the mark, behind camera-right) and it is lifted into the band
  // of sky the horizon opens up, which an axonometric cannot give it by height.
  const bearing = (SUN_AT * Math.PI) / 180;
  const sunCentre = [
    iso([MARK[0] + 28 * Math.cos(bearing), MARK[1] + 28 * Math.sin(bearing), 0], P)[0],
    round1(horizonY - 34),
  ];
  const sunRadius = 14;
  const disc = pathOf(
    Array.from({ length: 48 }, (_, step) => {
      const angle = (step / 48) * Math.PI * 2;
      return [sunCentre[0] + sunRadius * Math.cos(angle), sunCentre[1] + sunRadius * Math.sin(angle)];
    }),
    true,
  );
  const markScreen = iso([MARK[0], MARK[1], 0], P);
  const towardMark = [markScreen[0] - sunCentre[0], markScreen[1] - sunCentre[1]];
  const rayLength = Math.hypot(towardMark[0], towardMark[1]) || 1;
  const rayStart = [
    sunCentre[0] + (towardMark[0] / rayLength) * (sunRadius + 3),
    sunCentre[1] + (towardMark[1] / rayLength) * (sunRadius + 3),
  ];
  const ray = pathOf([rayStart, markScreen]);

  /* routes ------------------------------------------------------------------ */
  const routes = {
    key: [[21.5, -7.5], [23.5, -11], [PLATE.x1, -12.5]],
    fill: [[-5, 25.5], [-7.5, 28.5], [-8.5, PLATE.y1]],
    rim: [[-20, 1.5], [-23, 6], [PLATE.x0, 8.5]],
  };

  /* layers ------------------------------------------------------------------ */
  const out = [];
  const add = (layer, depth, state, svg) => out.push({ layer, depth, state, svg });

  add(0, 0, "field", piece("horizon", "field", LN(horizon)));
  add(0, 1, "field", piece("sun", "field", `<path class="lit" data-sun="" d="${disc}"/>` + LN(disc), { "data-role": "rim" }));
  add(0, 2, "field", piece("sun-ray", "field", `<path class="cr" data-sun="" vector-effect="non-scaling-stroke" stroke-dasharray="4 5" d="${ray}"/>`, { "data-role": "rim" }));

  add(1, 0, "both", piece("floor", "both", CR(grid) + LN(outline)));

  for (const unit of UNITS) {
    add(2, depthOf(lift(unit.at, 0), P), "field", piece(`ghost-${unit.role}`, "field", ghostOf(unit, P), {
      "data-role": unit.role, opacity: "0.1",
    }));
    add(2, depthOf(lift(unit.at, 0), P) + 0.1, "studio", piece(`cable-${unit.role}`, "studio", LN(cableOf(unit.at, routes[unit.role], P)), {
      "data-role": unit.role,
    }));
    add(2, depthOf(lift(unit.at, 0), P) + 0.2, "studio", piece(`plug-${unit.role}`, "studio", plugOf(routes[unit.role].at(-1), P), {
      "data-role": unit.role,
    }));
  }
  add(2, 100, "both", piece("mark", "both", markOf(P)));

  for (const unit of UNITS) {
    add(3, 0, "studio", piece(`fan-${unit.role}`, "studio", CR(fanOf(unit, P)), { "data-role": unit.role }));
  }
  for (const unit of UNITS.filter((item) => item.role !== "rim")) {
    add(3, 1, "field", piece(`fan-${unit.role}-field`, "field", CR(fanOf(unit, P, { spread: 0.95, reach: 1.1, height: FLASH.head })), {
      "data-role": unit.role,
    }));
  }

  for (const unit of UNITS) {
    add(4, depthOf([unit.at[0], unit.at[1], unit.h], P), "studio", piece(`unit-${unit.role}`, "studio", studioUnit(unit, P), {
      "data-role": unit.role, "data-m": move(unit.slide),
    }));
  }
  for (const unit of UNITS.filter((item) => item.role !== "rim")) {
    add(4, depthOf([unit.at[0], unit.at[1], 1.15 * M], P), "field", piece(`speedlight-${unit.role}`, "field", speedlightRig(unit, P), {
      "data-role": unit.role, "data-m": move(unit.slide),
    }));
  }
  add(4, depthOf(lift(CAMERA, 0), P), "both", piece("camera", "both", cameraRig(P)));
  add(4, depthOf(lift(BAG, 0), P), "field", piece("bag", "field", bagOf(P), { "data-m": "0,0,-6" }));
  add(4, depthOf(lift(JAKE, 0), P), "both", piece("jake", "both", figureOf(JAKE, G.sub3([MARK[0], MARK[1], 0], lift(JAKE, 0)), P)));

  return out;
}

export function build() {
  // pass one fixes the shape of the drawing, pass two fits what was actually
  // drawn: the studio state is centred, and the field sun lives in the margin.
  const rough = fitProjection(
    [
      [PLATE.x0, PLATE.y0, 0], [PLATE.x1, PLATE.y0, 0], [PLATE.x0, PLATE.y1, 0], [PLATE.x1, PLATE.y1, 0],
      lift(JAKE, 2 * M), ...UNITS.map((unit) => [unit.at[0], unit.at[1], unit.h + 0.6 * M]),
    ],
    WIDTH, HEIGHT, { pad: PAD, azimuth: 45, elevation: 38 },
  );
  const measured = boxOf(scene(rough).filter((item) => item.state !== "field").map((item) => item.svg).join(""));
  const span = Math.min((WIDTH - PAD * 2) / (measured[2] - measured[0]), (HEIGHT - SKY - PAD) / (measured[3] - measured[1]));
  const P = {
    azimuth: rough.azimuth,
    elevation: rough.elevation,
    scale: rough.scale * span,
    origin: [
      WIDTH / 2 - span * ((measured[0] + measured[2]) / 2 - rough.origin[0]),
      SKY + (HEIGHT - SKY - PAD) / 2 - span * ((measured[1] + measured[3]) / 2 - rough.origin[1]),
    ],
  };

  const drawn = scene(P);
  const svg = [0, 1, 2, 3, 4]
    .map((layer) => drawn.filter((item) => item.layer === layer).sort((a, b) => a.depth - b.depth).map((item) => item.svg).join(""))
    .join("");

  const anchor = (point) => {
    const [x, y] = iso(point, P);
    return { x: round1(x), y: round1(y) };
  };

  return {
    viewBox: `0 0 ${WIDTH} ${HEIGHT}`,
    svg,
    legend: [
      { id: "key", labelKey: "setting.fig4.legend.key", ...anchor([UNITS[0].at[0] + 4, UNITS[0].at[1], UNITS[0].h - 1]) },
      { id: "fill", labelKey: "setting.fig4.legend.fill", ...anchor([UNITS[1].at[0], UNITS[1].at[1] + 4, UNITS[1].h - 1]) },
      { id: "rim", labelKey: "setting.fig4.legend.rim", ...anchor([UNITS[2].at[0] - 3, UNITS[2].at[1], UNITS[2].h + 2]) },
      { id: "mark", labelKey: "setting.fig4.legend.mark", ...anchor([MARK[0], MARK[1], 0]) },
      { id: "camera", labelKey: "setting.fig4.legend.camera", ...anchor([CAMERA[0] - 3, CAMERA[1] + 3, 1.2 * M]) },
    ],
    parts: [
      "floor", "mark", "camera", "jake",
      "unit-key", "face-key", "cable-key", "plug-key", "fan-key",
      "unit-fill", "face-fill", "cable-fill", "plug-fill", "fan-fill",
      "unit-rim", "face-rim", "cable-rim", "plug-rim", "fan-rim",
      "ghost-key", "ghost-fill", "ghost-rim",
      "horizon", "sun", "sun-ray",
      "speedlight-key", "head-key", "fan-key-field",
      "speedlight-fill", "head-fill", "fan-fill-field",
      "bag",
    ],
    states: ["both", "studio", "field"],
  };
}

export default build;
