/* Plan-view glyphs for the run — docs/design/equipment-and-scenarios.md §3.2, amended by
   docs/design/dark-and-type.md §3, and the rules in src/scenes/CONTRACT.md.

   Build-time only: this module runs under Node and emits markup. Nothing here reaches the
   browser as JavaScript.

   CONVENTIONS

   • Coordinates are PLAN UNITS. The plan is 120 × 100 units; one unit is the plan's
     rendered inline size ÷ 120. Every symbol's viewBox is in plan units, so a `<use>` host
     sized (w·u × h·u) pixels draws the glyph at plan size with no scaling at all — which
     is also why its hairlines stay hairlines.

   • A directional glyph is drawn FACING UP, toward −y, the top of the plan, where the
     subject is. Rotation 0 therefore means "facing the subject", which is what the pose
     table's ↑ means for the camera; a sitter facing the camera is r = 180, and a light
     aimed at (sx, sy) from (x, y) is r = atan2(sx − x, y − sy) in degrees.

   • ANCHOR (ax, ay): the point the pose table positions the glyph by, in the glyph's own
     coordinates. It is the stand's centre for a light, the body centre for a camera, the
     mount face for a lens, the unit end for a cable. Carried in GLYPHS, because the
     runtime needs it to place and to rotate about it.

   • FACE OFFSET (fo): for a light, how far in front of the anchor its emitting face sits.
     A pool starts at the face, not at the stand, and the softbox's face is 5.1 units out
     while the flash's is 2.5 — so this is data, not a constant to be typed twice.

   • A part that moves or fades on its own is its own glyph — a diffuser face, a flash face,
     the lit row of a continuous light, the bag's flap, the crescent on a lit sitter — and
     it is drawn in the SAME box at the SAME anchor as its parent so the two overlay
     exactly. Honey faces are separate glyphs rather than a fill that changes, because only
     transform and opacity may animate: an unlit face is the parent's pale frame, a lit face
     is the honey glyph fading in over it. The softbox and the battery flash share an anchor
     on purpose (§4.5 T2): one folds away exactly where the other grows.

   • FILLS are written on the shape itself, as `style="fill:var(--tone-2)"`. An inline style
     rather than a `fill="var(--tone-2)"` presentation attribute, because var() in a
     presentation attribute is not dependable across engines and a glyph that silently
     renders black is the failure CONTRACT.md warns about; and on the shape rather than
     through a stylesheet rule, because a selector matches a `<use>`d symbol where it is
     DEFINED, not where it is used. Custom properties, by contrast, inherit through the
     `<use>` host — that is what carries the stage's tone ramp into every glyph. No colour
     literal appears anywhere in this file.

   • STROKES are the classes `ln` (1px) and `cr` (0.75px crease) from src/styles/scene.css.
     Those rules are written with no ancestor selector for the same reason, and every
     stroked element carries vector-effect="non-scaling-stroke" as an attribute.

   • Deterministic: no Math.random, no Date. The same input always gives byte-identical
     markup.
*/

export const PLAN = { w: 120, h: 100 };

/* Attribute fragments. Repetitive on purpose: it keeps the source readable, and gzip
   collapses a string repeated ninety times to almost nothing. */
const LN = 'class="ln" vector-effect="non-scaling-stroke"';
const CR = 'class="cr" vector-effect="non-scaling-stroke"';
/* The cord: the one stroke here that is not a hairline, and the one that is a tone rather
   than ink. Only the mains cable uses it; see cable() for why it is not `ln` any more. */
const CD = 'class="cd" vector-effect="non-scaling-stroke"';
const T = (n) => `style="fill:var(--tone-${n})"`;
const SUN = 'style="fill:var(--sun)"';
const SUNHI = 'style="fill:var(--sun-hi)"';
const GROUND = 'style="fill:var(--paper)"';

/* ---- the cast ----------------------------------------------------------------
   id        the symbol's id, emitted as g-<id>
   w, h      the glyph's box in plan units (its viewBox)
   ax, ay    the anchor, in the same units
   fo        a light's face offset in front of the anchor (lights only)
   scope     "plan" (on the floor) or "mat" (in the photograph box, §3.4)
   of        for a part, the parent it overlays
*/
export const GLYPHS = [
  { id: "cam",           w: 7,   h: 4.5,  ax: 3.5,  ay: 2.25, scope: "plan", draw: cam },
  { id: "lens-zoom",     w: 5.2, h: 6,    ax: 2.6,  ay: 6,    scope: "plan", draw: lensZoom },
  { id: "lens-prime",    w: 4.5, h: 4,    ax: 2.25, ay: 4,    scope: "plan", draw: lensPrime },
  { id: "cam2",          w: 5,   h: 10,   ax: 2.5,  ay: 8.4,  scope: "plan", draw: cam2 },
  { id: "tripod",        w: 9,   h: 9,    ax: 4.5,  ay: 4.5,  scope: "plan", draw: tripod },
  { id: "stand",         w: 8,   h: 8,    ax: 4,    ay: 4,    scope: "plan", draw: stand },
  { id: "softbox",       w: 9,   h: 7,    ax: 4.5,  ay: 5.75, fo: 5.13, scope: "plan", draw: softbox },
  { id: "softbox-face",  w: 9,   h: 7,    ax: 4.5,  ay: 5.75, fo: 5.13, scope: "plan", draw: softboxFace, of: "softbox" },
  { id: "flash",         w: 3,   h: 3.9,  ax: 1.5,  ay: 3.1,  fo: 2.6,  scope: "plan", draw: flash },
  { id: "flash-face",    w: 3,   h: 3.9,  ax: 1.5,  ay: 3.1,  fo: 2.6,  scope: "plan", draw: flashFace, of: "flash" },
  { id: "conlight",      w: 7,   h: 1.8,  ax: 3.5,  ay: 1.1,  fo: 0.68, scope: "plan", draw: conlight },
  { id: "conlight-face", w: 7,   h: 1.8,  ax: 3.5,  ay: 1.1,  fo: 0.68, scope: "plan", draw: conlightFace, of: "conlight" },
  { id: "cable",         w: 10,  h: 2.5,  ax: 0,    ay: 1.25, scope: "plan", draw: cable },
  { id: "plug",          w: 2.4, h: 1.4,  ax: 2.0,  ay: 0.7,  scope: "plan", draw: plug },
  { id: "person",        w: 4.2, h: 4.2,  ax: 2.1,  ay: 2.5,  scope: "plan", draw: person },
  { id: "person-lit",    w: 4.2, h: 4.2,  ax: 2.1,  ay: 2.5,  scope: "plan", draw: personLit, of: "person" },
  { id: "bag",           w: 10,  h: 6.4,  ax: 5,    ay: 3.3,  scope: "plan", draw: bag },
  { id: "bag-flap",      w: 10,  h: 6.4,  ax: 5,    ay: 3.3,  scope: "plan", draw: bagFlap, of: "bag" },
  { id: "guests",        w: 40,  h: 11,   ax: 20,   ay: 5.5,  scope: "plan", draw: guests },
  { id: "arch",          w: 10,  h: 4,    ax: 5,    ay: 3.3,  scope: "plan", draw: arch },
  { id: "street",        w: 100, h: 6,    ax: 50,   ay: 1,    scope: "plan", draw: street },
  /* The egg, in the mat, not on the plan (§3.4). Eight layers in one 30 × 40 box, all at
     the same anchor, stacked in this order. */
  { id: "egg-wall",      w: 30,  h: 40,   ax: 15,   ay: 34,   scope: "mat",  draw: eggWall },
  { id: "egg-table",     w: 30,  h: 40,   ax: 15,   ay: 34,   scope: "mat",  draw: eggTable },
  { id: "egg-cast",      w: 30,  h: 40,   ax: 15,   ay: 34,   scope: "mat",  draw: eggCast },
  { id: "egg-base",      w: 30,  h: 40,   ax: 15,   ay: 34,   scope: "mat",  draw: eggBase },
  { id: "egg-shadow",    w: 30,  h: 40,   ax: 15,   ay: 34,   scope: "mat",  draw: eggShadow },
  { id: "egg-key",       w: 30,  h: 40,   ax: 15,   ay: 34,   scope: "mat",  draw: eggKey },
  { id: "egg-fill",      w: 30,  h: 40,   ax: 15,   ay: 34,   scope: "mat",  draw: eggFill },
  { id: "egg-rim",       w: 30,  h: 40,   ax: 15,   ay: 34,   scope: "mat",  draw: eggRim },
];

/* The eight egg layers in the order they stack, so a caller cannot get it wrong. */
export const EGG_LAYERS = ["egg-wall", "egg-table", "egg-cast", "egg-base",
  "egg-shadow", "egg-key", "egg-fill", "egg-rim"];

/* Trap 15: a lookup that returns undefined on a name nobody defined would place a glyph
   at NaN and draw nothing, which is a drawing bug that looks like a layout bug. Fail here
   instead, with the name. */
export function byId(id) {
  const g = GLYPHS.find((x) => x.id === id);
  if (!g) throw new Error(`glyphs.mjs: no glyph "${id}" — ids are ${GLYPHS.map((x) => x.id).join(", ")}`);
  return g;
}

/* One sprite of <symbol> elements, emitted once per page. The glyphs themselves never
   emit a symbol, an id, a transform or a pose. */
export function sprite(ids) {
  const list = ids ? ids.map(byId) : GLYPHS;
  return `<svg class="sprite" aria-hidden="true" focusable="false"><defs>`
    + list.map((g) => `<symbol id="g-${g.id}" viewBox="0 0 ${g.w} ${g.h}">${g.draw()}</symbol>`).join("")
    + `</defs></svg>`;
}

/* ---- cameras and lenses ------------------------------------------------------ */

/* Main camera body, 7 × 4.5. Anchor: the body centre, which is where the tripod is under
   it. Facing up. What has to read from above, in order of how much work it does: the body
   is wider than it is deep; the mount collar breaks the front edge where a lens goes; the
   grip bulges past the body on one side only, so the silhouette is asymmetric the way a
   camera is; the viewfinder hump runs past the back edge and carries the hot shoe. */
export function cam() {
  return (
    /* grip first, so the body's fill hides the part of its outline that is inside the
       body and only the forward bulge on the right survives, as one silhouette */
    `<rect x="5.05" y="0.75" width="1.85" height="2.6" rx="0.6" ${LN} ${T(2)}/>`
    + `<rect x="0.35" y="0.95" width="5.6" height="3.25" rx="0.5" ${LN} ${T(2)}/>`
    /* the mount collar, straddling the front edge. 2 units wide against the lens barrel's
       3.5, so a lens on the camera hides it completely and a bare body still shows where
       the lens goes — which it has to, because T1 slides the lens off along this axis. */
    + `<rect x="2.15" y="0.5" width="2" height="1.15" rx="0.28" ${LN} ${T(1)}/>`
    + `<path d="M2.5 0.78H3.8" ${CR}/>`
    /* viewfinder hump, raised over the body and running past the back edge */
    + `<rect x="2.25" y="2.85" width="1.85" height="1.6" rx="0.25" ${LN} ${T(3)}/>`
    /* hot shoe, with its two rails */
    + `<rect x="2.62" y="3.05" width="1.1" height="0.8" ${LN} ${T(1)}/>`
    + `<path d="M2.78 3.15V3.75M3.56 3.15V3.75" ${CR}/>`
    /* mode dial on the left shoulder, shutter button on the grip */
    + `<circle cx="1.1" cy="3.45" r="0.5" ${LN} ${T(1)}/>`
    + `<path d="M0.74 3.45H1.46" ${CR}/>`
    + `<circle cx="6" cy="1.55" r="0.34" ${LN} ${T(0)}/>`
  );
}

/* The 24-70 zoom, 5.2 × 6. Anchor: the mount face, the bottom edge of the box, so the
   lens sits flush on the camera's front edge with no gap to tune.

   A lens points along the floor, so from above you see the top of the barrel — a
   rectangle — and the hood's rim projected. A petal hood's long petals are at 12 and 6
   o'clock and its notches at 3 and 9, and the projection of that rim from directly
   overhead is one curve, furthest forward at the centre and dipping at both edges. It is
   the scalloped flare that says "lens", and the length is what makes the swap visible. */
export function lensZoom() {
  return (
    /* the hood: drawn before the barrel so its back edge disappears under it, leaving one
       flare. Its inner rim is a crease, which is what makes it read as hollow. */
    `<path d="M0.85 1.8L0.15 1.05Q0.75 0.42 1.65 0.22Q2.6 0.02 3.55 0.22Q4.45 0.42 5.05 1.05`
      + `L4.35 1.8Z" ${LN} ${T(1)}/>`
    + `<path d="M0.6 1.22Q1.25 0.68 2.6 0.5Q3.95 0.68 4.6 1.22" ${CR}/>`
    + `<rect x="0.85" y="1.7" width="3.5" height="3.4" rx="0.25" ${LN} ${T(2)}/>`
    /* the zoom ring: a band, with the knurl running along the barrel as it really does */
    + `<rect x="0.85" y="2.6" width="3.5" height="1.5" ${LN} ${T(1)}/>`
    + `<path d="M1.55 2.75V3.95M2.25 2.75V3.95M2.95 2.75V3.95M3.65 2.75V3.95" ${CR}/>`
    /* the mount flange, wider than the barrel, capping the camera's front edge */
    + `<rect x="0.6" y="5.05" width="4" height="0.95" rx="0.2" ${LN} ${T(3)}/>`
  );
}

/* The 85 prime, 4.5 × 4. Anchor: the mount face. Same diameter as the zoom and much
   shorter — 3.8 units of barrel against the zoom's 5.9. A flat filter ring instead of
   petals, which is the shape a hood is not, and one ribbed ring instead of two. */
export function lensPrime() {
  return (
    `<rect x="0.2" y="0.2" width="4.1" height="0.78" rx="0.22" ${LN} ${T(3)}/>`
    + `<rect x="0.5" y="0.88" width="3.5" height="2.3" rx="0.25" ${LN} ${T(2)}/>`
    + `<rect x="0.5" y="1.5" width="3.5" height="1.15" ${LN} ${T(1)}/>`
    + `<path d="M1.35 1.65V2.5M2.25 1.65V2.5M3.15 1.65V2.5" ${CR}/>`
    + `<rect x="0.25" y="3.05" width="4" height="0.95" rx="0.2" ${LN} ${T(3)}/>`
  );
}

/* The second camera, body and long lens in one glyph, 5 × 10. Anchor: the body centre.
   It is handheld, never on the tripod, and it has to be told apart from the main camera at
   a glance: a smaller body, a flat top with the viewfinder at one END rather than a hump
   in the middle, and a barrel twice the length of the zoom's with rings across it instead
   of knurl along it. A different object, drawn as one. */
export function cam2() {
  return (
    `<rect x="1" y="0.2" width="3" height="0.62" rx="0.2" ${LN} ${T(3)}/>`
    + `<rect x="1.15" y="0.72" width="2.7" height="6.5" rx="0.25" ${LN} ${T(1)}/>`
    + `<path d="M1.25 2.5H3.75M1.25 4.4H3.75" ${CR}/>`
    + `<rect x="0.2" y="7" width="4.6" height="2.8" rx="0.35" ${LN} ${T(2)}/>`
    /* viewfinder at one end of a flat top, not a hump in the middle */
    + `<rect x="0.45" y="9.15" width="1.6" height="0.65" rx="0.2" ${LN} ${T(3)}/>`
    + `<circle cx="4.1" cy="7.6" r="0.3" ${LN} ${T(0)}/>`
  );
}

/* ---- supports ----------------------------------------------------------------
   A tripod and a light stand are both three legs from a centre, and the plan has both on
   it at once. They are told apart by weight: the tripod's legs are tapered solids with
   feet, the stand's are hairlines. That difference is the only thing that says which of
   the two things standing on this floor is carrying the camera. */

/* Tripod, 9 across. Anchor: the centre column, under the camera's body centre. One leg
   points back, under where the photographer stands. */
export function tripod() {
  return (
    `<path d="M3.9 4.5H5.1L4.8 8.5H4.2Z`
      + `M4.2 5.02L4.8 3.98L1.19 2.24L0.89 2.76Z`
      + `M4.8 5.02L4.2 3.98L7.81 2.24L8.11 2.76Z" ${LN} ${T(1)}/>`
    + `<circle cx="4.5" cy="8.5" r="0.4" ${LN} ${T(0)}/>`
    + `<circle cx="1.04" cy="2.5" r="0.4" ${LN} ${T(0)}/>`
    + `<circle cx="7.96" cy="2.5" r="0.4" ${LN} ${T(0)}/>`
    + `<circle cx="4.5" cy="4.5" r="1.1" ${LN} ${T(2)}/>`
    + `<circle cx="4.5" cy="4.5" r="0.6" ${CR}/>`
  );
}

/* Light stand, 8 across. Anchor: the centre, where the light's own anchor goes. Hairline
   legs with small feet, and a collar small enough to disappear under a head. */
export function stand() {
  return (
    `<path d="M4 4L4 7.6M4 4L0.88 2.2M4 4L7.12 2.2" ${LN}/>`
    + `<circle cx="4" cy="7.6" r="0.26" ${LN} ${T(0)}/>`
    + `<circle cx="0.88" cy="2.2" r="0.26" ${LN} ${T(0)}/>`
    + `<circle cx="7.12" cy="2.2" r="0.26" ${LN} ${T(0)}/>`
    + `<circle cx="4" cy="4" r="0.6" ${LN} ${T(1)}/>`
  );
}

/* ---- the lights --------------------------------------------------------------
   All three studio units are drawn identical and all three flashes are drawn identical:
   brand, size and shape are Unknown in docs/brief/equipment-inventory.md, so a strip box
   or a named reflector would be an invention printed under Jake's name.

   What distinguishes a light from everything else on the floor is that it is the only
   thing with a FACE: a bar across its front, pale when the unit is off and honey when it
   is on. Light is an area and walnut is a line, so nothing else on the plan gets a bar. */

/* Strobe head and softbox: a 8.6-unit diffuser face, 5.1 units out from the head. Anchor:
   the head, which is where the stand is and where the battery flash grows in T2.
   The taper from a narrow throat to a wide face is the whole read — a trapezoid pointing
   at the subject — and the four rods inside it are what keep it from being a trapezoid. */
export function softbox() {
  return (
    /* the diffuser frame, pale and unlit; softboxFace lights it */
    `<rect x="0.2" y="0.2" width="8.6" height="0.85" ${LN} ${T(3)}/>`
    + `<path d="M0.45 1.05L3.3 5L5.7 5L8.55 1.05Z" ${LN} ${T(1)}/>`
    + `<path d="M1.1 1.15L3.45 4.9M3.35 1.15L4.15 4.9M5.65 1.15L4.85 4.9M7.9 1.15L5.55 4.9" ${CR}/>`
    /* the strobe head, a short cylinder on the stand, with its tilt knob behind */
    + `<rect x="2.95" y="4.85" width="3.1" height="1.75" rx="0.5" ${LN} ${T(2)}/>`
    + `<path d="M3.35 5.62H5.65" ${CR}/>`
    + `<rect x="4.05" y="6.45" width="0.9" height="0.42" rx="0.12" ${LN} ${T(0)}/>`
  );
}

/* The diffuser face, lit. Same box and anchor as the softbox, so it overlays exactly; the
   host's opacity is how strong the light is drawn. --sun-hi is the face itself, the one
   drawn value on this site brighter than the type, and it is allowed here because this is
   the source of a light. The honey bleed behind it is the only halo: no filter, no blur. */
export function softboxFace() {
  return `<rect x="0.05" y="0.05" width="8.9" height="1.25" rx="0.2" opacity="0.5" ${SUN}/>`
    + `<rect x="0.2" y="0.2" width="8.6" height="0.85" ${SUNHI}/>`;
}

/* Battery flash, 2.7 × 3.5 in a 3 × 3.9 box, its face 2.6 units out. Anchor: the bracket
   on the stand — the SAME anchor as the softbox, so in T2 one folds away exactly where
   the other grows. It is the softbox at a third of the width with the taper gone, which
   is the comparison the ending is making; drawn at the smallest size that still reads as
   a head with a face on a foot rather than as a dot. */
export function flash() {
  return (
    `<rect x="0.25" y="0.2" width="2.5" height="0.6" ${LN} ${T(3)}/>`
    + `<rect x="0.15" y="0.78" width="2.7" height="2" rx="0.32" ${LN} ${T(2)}/>`
    + `<path d="M0.5 1.85H2.5" ${CR}/>`
    + `<rect x="0.9" y="2.7" width="1.2" height="0.85" rx="0.2" ${LN} ${T(1)}/>`
    + `<rect x="1.22" y="3.45" width="0.56" height="0.36" rx="0.1" ${LN} ${T(0)}/>`
  );
}

/* The flash's face, lit. Same box and anchor as the flash. */
export function flashFace() {
  return `<rect x="0.1" y="0.05" width="2.8" height="0.95" rx="0.16" opacity="0.5" ${SUN}/>`
    + `<rect x="0.25" y="0.2" width="2.5" height="0.6" ${SUNHI}/>`;
}

/* Continuous light, 7 × 1.4. Anchor: the body centre. A flat bar with a row of emitters
   along its face. Deliberately form-neutral — panel or tube is an open question, so
   neither is drawn — and the row of emitters is what says it is a light rather than a
   bench or a wall. It is also the one light here that is simply on: it never pulses. */
export function conlight() {
  return (
    `<rect x="0.15" y="0.5" width="6.7" height="1.15" rx="0.25" ${LN} ${T(2)}/>`
    + `<g ${T(3)}><circle cx="0.75" cy="0.42" r="0.26"/><circle cx="1.65" cy="0.42" r="0.26"/>`
      + `<circle cx="2.55" cy="0.42" r="0.26"/><circle cx="3.45" cy="0.42" r="0.26"/>`
      + `<circle cx="4.35" cy="0.42" r="0.26"/><circle cx="5.25" cy="0.42" r="0.26"/>`
      + `<circle cx="6.15" cy="0.42" r="0.26"/></g>`
  );
}

/* The continuous light's emitters, lit. Same box and anchor. */
export function conlightFace() {
  return `<rect x="0.3" y="0.02" width="6.4" height="0.82" rx="0.4" opacity="0.45" ${SUN}/>`
    + `<g ${SUNHI}><circle cx="0.75" cy="0.42" r="0.3"/><circle cx="1.65" cy="0.42" r="0.3"/>`
      + `<circle cx="2.55" cy="0.42" r="0.3"/><circle cx="3.45" cy="0.42" r="0.3"/>`
      + `<circle cx="4.35" cy="0.42" r="0.3"/><circle cx="5.25" cy="0.42" r="0.3"/>`
      + `<circle cx="6.15" cy="0.42" r="0.3"/></g>`;
}

/* Mains cable: a slack cord 10 units long between its unit and its socket. Anchor: the
   unit end, which is the scaleX origin — the runtime rotates it by atan2 and scales it to
   the distance. Present because mains power is the honest mark of what a studio strobe
   needs and a battery flash does not: it is why the strobes stay behind and why the
   flashes travel.

   WHAT WAS WRONG WITH IT AND WHAT IS NOT. It was `M0 0.5H10` in `ln` — one perfectly
   straight 1px line of full ink, with a dot at the far end — and at K1 the three sockets
   put two of them exactly horizontal and the third exactly vertical. That is a dimension
   line with a terminator, three times over, and it was the third of the three marks in
   this drawing that still read as a plate in a manual rather than a room seen from above.
   Three things answer it and none of them changes what a cable SAYS: the sockets moved so
   that no run is axis-aligned at either studio keyframe (run.mjs, SOCKETS); the stroke is
   `cd`, a cord rather than a hairline (scene.css); and the plug is a plug (below).

   STILL STRAIGHT, in the sense CONTRACT rule 10 means. The rule exists because the cable
   is SOLVED — the runtime scales it along x to whatever the distance is and retracts it to
   zero the same way — and a curve cannot survive that. This is four straight segments with
   round joins, every one of them monotonic in x, so an x-scale is still exactly a change
   of length: no arc, no quadratic, nothing whose shape a scale would misrepresent. The
   sag is 1 unit at the ends and the segments are uneven on purpose, because a cord that
   has been dropped on a floor is not symmetrical. One unit is 5.3px in a 640px plan: it
   is slack, not a loop. */
export function cable() {
  return `<path d="M0 1.25L1.9 0.3 5.6 0.46 8.2 0.82 10 1.25" ${CD}/>`;
}

/* The plug at the wall end of a cable, seen from above: a moulded body with a narrower
   nose where it enters the socket. Its own glyph for two reasons — the cable scales along
   x and a plug drawn into it would stretch, and a part that fades on its own is its own
   glyph (CONTRACT rule 9). Anchor: the socket itself, at the nose, so the body lies on the
   room side of the wall; both renderers turn it to the cord's own heading, so the cord
   runs into the plug rather than past it.

   It was a 0.42-unit dot, which is the terminator of a dimension line — the one mark that
   made the three cables unmistakably a measurement. A dot says "the line ends here"; a
   body with a nose in a wall says "this is plugged in". It reads at 13px because its
   outline is a hairline and its fill is two tones apart from the one behind it. */
export function plug() {
  return (
    `<rect x="0.3" y="0.2" width="1.5" height="1" rx="0.32" ${LN} ${T(2)}/>`
    + `<path d="M1.72 0.44H2.08V0.96H1.72Z" ${LN} ${T(1)}/>`
  );
}

/* ---- people ------------------------------------------------------------------ */

/* A person, 3.8 across the shoulders. Anchor: the torso centre, which is what a person
   turns about. Facing up, so a sitter facing the camera is r = 180.

   This is the figure every lighting diagram draws, and it is drawn that way on purpose.
   The first version of it failed the sheet: a small head on a uniform bar read as a
   keyhole at plan size, and the spec's 3.2 units across was not enough to carry it. Three
   things fixed it, and all three matter at 20 px —

   • the shoulder mass sits BEHIND the head rather than under it, so the silhouette is
     asymmetric and the heading is readable without relying on the nose;
   • the head is the lightest tone on the plan and the shoulders two steps darker, so they
     read as two masses rather than one blob;
   • the shoulders are 1.8 times the head's width, which is close to the real proportion
     seen from above.

   The heading matters more here than anywhere: the whole section is about where the light
   is relative to where the face is pointing. */
export function person() {
  return (
    `<ellipse cx="2.1" cy="2.75" rx="1.9" ry="1.15" ${LN} ${T(1)}/>`
    + `<path d="M1.45 1.05L2.1 0.08L2.75 1.05Z" ${LN} ${T(3)}/>`
    + `<circle cx="2.1" cy="1.55" r="1.05" ${LN} ${T(3)}/>`
  );
}

/* The crescent on a lit sitter (dark-and-type.md §3.4 item 3). Same box and anchor as the
   person, but the host is rotated to face the KEY, not the camera: the crescent is on
   whichever side the light is, and its opacity is the key's strength. It is the one place
   the plan shows a consequence on a person rather than on the floor, which is the
   difference between a lighting plan and a diagram of furniture. */
export function personLit() {
  /* a lune between the head circle and a copy of it pushed 0.5 units away from the light,
     so the highlight hugs the head and tapers to nothing at the terminator */
  return `<path d="M1.08 1.8A1.05 1.05 0 0 1 3.12 1.8A1.05 1.05 0 0 0 1.08 1.8Z" ${SUNHI}/>`;
}

/* Wedding guests: two blocks of dots either side of an aisle, one element, 40 across.
   Anchor: the centre of the aisle. Dots, not figures — a crowd is a texture from above,
   and drawing thirty of the sitter glyph would make the two sitters who matter
   indistinguishable from the congregation. */
export function guests() {
  /* one <g> carries the fill for thirty dots: a fill per circle would be most of this
     symbol's weight, and the reason fills go on the shape — a selector matching a <use>d
     symbol where it is defined — does not apply to an inline style inside the symbol. */
  let d = "";
  for (const y of [1.8, 5.5, 9.2])
    for (let i = 0; i < 5; i++)
      for (const x0 of [1.6, 26.4])
        d += `<circle cx="${x0 + i * 3}" cy="${y}" r="0.8"/>`;
  return `<g ${T(2)}>${d}</g>`;
}

/* ---- places ------------------------------------------------------------------ */

/* The bag, 9 × 6 in a 10 × 6.4 box with its strap ends. Anchor: the centre. Everything
   that is not in use is inside it, so it is the only object on the plan that things come
   out of — which is why the flap is its own glyph and rotates rather than fading. */
export function bag() {
  return (
    `<rect x="0.1" y="2.4" width="0.7" height="1" rx="0.25" ${LN} ${T(0)}/>`
    + `<rect x="9.2" y="2.4" width="0.7" height="1" rx="0.25" ${LN} ${T(0)}/>`
    + `<rect x="0.7" y="0.4" width="8.6" height="5.8" rx="0.9" ${LN} ${T(1)}/>`
    /* one interior divider, so an open bag reads as open rather than as a blank slab */
    + `<path d="M3.4 1.1V5.5" ${CR}/>`
  );
}

/* The bag's flap, hinged at its back edge so it can open. Same box and anchor as the bag.
   Rounded at the front, square at the hinge, so the edge it opens about is legible. */
export function bagFlap() {
  return `<path d="M0.7 2.7V1.3Q0.7 0.4 1.6 0.4H8.4Q9.3 0.4 9.3 1.3V2.7Z" ${LN} ${T(2)}/>`
    + `<path d="M1.2 2.45H8.8" ${CR}/>`;
}

/* The flower arch, 10 across. Anchor: the centre of its span, on the posts' line. Two
   posts and a thick band between them, with leaf ticks outward — from above an arch is
   its own shadow, a band on the ground between two feet. */
export function arch() {
  return (
    `<path d="M0.6 3.5Q5 -1.4 9.4 3.5L8.45 3.5Q5 -0.1 1.55 3.5Z" ${LN} ${T(2)}/>`
    + `<path d="M1.48 2.62L1 2.25M2.8 1.66L2.4 1.05M5 1.05V0.4M7.2 1.66L7.6 1.05`
      + `M8.52 2.62L9 2.25" ${CR}/>`
    + `<circle cx="1" cy="3.3" r="0.6" ${LN} ${T(1)}/>`
    + `<circle cx="9" cy="3.3" r="0.6" ${LN} ${T(1)}/>`
  );
}

/* The street behind the family, 100 across. Anchor: the centre of the hairline. The three
   larger blocks are the parked trucks, and they exist for one reason: at 40mm they are
   inside the view wedge and at 64mm they are outside it, which is what the pair of
   photographs shows and what the plan has to agree with.

   With the street at plan (60, 18) and the camera at (60, 80), the 40mm wedge reaches plan
   x 32.1 to 87.9 at that depth and the 64mm wedge 42.6 to 77.4 — so a truck is inside the
   first and outside the second only in plan 32.1-42.6 and 77.4-87.9, local 22.1-32.6 and
   67.4-77.9. The three below sit there. Step 3 tunes them against the drawn wedge rather
   than against this arithmetic. */
export function street() {
  let d = `<path d="M0 1H100" ${LN}/><g ${T(1)}>`;
  for (const x of [7, 13, 19, 45, 55, 62, 85, 91])
    d += `<rect x="${x}" y="1.4" width="2" height="1.3" rx="0.2"/>`;
  d += `</g>`;
  for (const x of [25.5, 30.2, 71.5])
    d += `<rect x="${x - 2.25}" y="1.4" width="4.5" height="2.6" rx="0.35" ${LN} ${T(2)}/>`;
  d += `<path ${CR} d="`;
  for (const x of [25.5, 30.2, 71.5]) d += `M${x - 1.1} 1.5V3.9`;
  return d + `"/>`;
}

/* ---- the egg -----------------------------------------------------------------
   The plan keyframes have no photograph — there is no studio frame in the repository —
   and a drawn face in four flat tones is the likeliest thing in this section to look
   amateur. So the mat shows what photographers actually test light on.

   Eight layers (dark-and-type.md §3.5, row 3.4), each its own glyph in one 30 × 40 box
   anchored where the egg meets the surface, each with its own opacity so the egg is lit
   by the same numbers that light the plan. K7 repeats K1's eight opacities exactly; that
   identity is the ending of the whole section.

   There is no drawn table. The surface is the lit ellipse and the shadow in it, and both
   arrive WITH the key — a shadow that exists before any light is on is false. At K0 the
   egg is the base and the shadow side alone, floating in the dark, which is the state a
   reviewer will report as a failed render (trap 1) and is the design.

   The key is on the LEFT in every layer below. */

/* The outline, written once so that no layer can drift off the shape it is shading. */
const EGG = "M15 8C19.6 8 23.5 15 23.5 22.5C23.5 29.3 19.7 34 15 34"
  + "C10.3 34 6.5 29.3 6.5 22.5C6.5 15 10.4 8 15 8Z";

/* 1. The wall behind the egg, washed by the third light. K2 only, at 0.45. */
export function eggWall() {
  return `<rect x="0" y="0" width="30" height="34" ${SUN}/>`;
}

/* 2. The lit table: a flat honey ellipse under the egg. Opacity = the key × 0.5. */
export function eggTable() {
  return `<ellipse cx="15" cy="34.4" rx="13" ry="2.8" ${SUN}/>`;
}

/* 3. The cast shadow: the page's own ground punched out of the table light, on the side
   away from the key. Opacity = the key. */
export function eggCast() {
  return `<ellipse cx="20.5" cy="34.7" rx="8.2" ry="2.2" ${GROUND}/>`;
}

/* 4. The egg itself. The only layer with a hairline: a stroke along a terminator would
   read as an edge of the object, so every layer after this one is fill alone. */
export function eggBase() {
  return `<path d="${EGG}" ${LN} ${T(1)}/>`;
}

/* 5. The shadow side, over the half away from the key. */
export function eggShadow() {
  return `<path d="M15 8C19.6 8 23.5 15 23.5 22.5C23.5 29.3 19.7 34 15 34`
    + `C17.2 30 18.4 26 18.4 21.5C18.4 15.5 16.8 10.8 15 8Z" ${T(0)}/>`;
}

/* 6. The key: a --sun-hi core into --sun, on the key side.

   Three shapes, and the count is the design. The first version stacked five nested
   ellipses of rising opacity and read on the sheet as a bullseye — a target painted on an
   egg, which is the "this is just a diagram" failure in miniature. Nested ellipses draw
   rings however gently they are stepped, because every contour is the same shape as the
   one inside it.

   So the broad light is not an ellipse at all: it is the egg's own key half, mirrored
   from the shadow-side path about the centre line, so its only edge is the terminator
   that belongs there. Over it sits one hotter patch and one small --sun-hi core where the
   surface faces the light. Two contours, both of which read as form.

   A real SVG gradient would be smoother still, and its stops would have to resolve custom
   properties inside a <use>d symbol — the one piece of var()-through-<use> behaviour this
   file is not willing to bet the whole drawing on. */
export function eggKey() {
  return `<path d="M15 8C10.4 8 6.5 15 6.5 22.5C6.5 29.3 10.3 34 15 34`
    + `C12.8 30 11.6 26 11.6 21.5C11.6 15.5 13.2 10.8 15 8Z" opacity="0.3" ${SUN}/>`
    + `<ellipse cx="10.8" cy="19.8" rx="2.6" ry="4.6" opacity="0.3" ${SUN}/>`
    + `<ellipse cx="10.6" cy="19.4" rx="1" ry="1.9" opacity="0.5" ${SUNHI}/>`;
}

/* 7. The fill, over the shadow side. --tone-3, not --tone-2: tone-2 over tone-0 is a
   1.36:1 lift and does not read, tone-3 over tone-0 is 2.1:1 and visibly opens the
   shadow. It lifts the shadow; it never removes it, which is why a sliver of tone-0
   survives at the terminator and at the outer edge. */
export function eggFill() {
  return `<path d="M15.2 9.5C19 9.5 22.6 15.5 22.6 22.5C22.6 28.8 19.2 32.9 15.2 32.9`
    + `C17 29.3 17.9 25.8 17.9 21.6C17.9 16.2 16.7 12 15.2 9.5Z" ${T(3)}/>`;
}

/* 8. The rim: a thin --sun-hi crescent on the far edge, tapering to nothing at both ends.
   It is what lifts the subject off the wall behind, which is the third light's whole job.

   Half a unit wide at the equator, not the 1.1 it started at, and it runs from a third of
   the way down to two thirds rather than from pole to pole. At 1.1 units running the full
   outline it read as a bright edge all the way round and the egg became a disc seen at an
   angle. A rim light is an edge, an edge is thin, and it dies where the surface turns
   away from the light. */
export function eggRim() {
  return `<path d="M20.5 11.7C22.35 14.7 23.5 18.5 23.5 22.5C23.5 25.7 22.7 28.3 21.4 30.1`
    + `C22.2 28.2 22.95 25.6 22.95 22.5C22.95 18.7 21.85 15 20.5 11.7Z" ${SUNHI}/>`;
}
