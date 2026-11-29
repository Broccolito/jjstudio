/* Builds docs/design/glyph-sheet.html — the acceptance gate for step 2 of §8.3 in
   docs/design/equipment-and-scenarios.md:

     "someone who has not read this document should be able to point at the camera, a
      softbox, a flash and a person without being told."

   and the three-ground check added by docs/design/dark-and-type.md §3.5 (row 8.3): every
   glyph on page-black, on a 35% pool and in a 90% pool core, with K0 and K1 composed
   statically side by side.

   A throwaway development page, NOT part of the site and not reached by src/build.mjs.
   Run it by hand:   node tools/glyph-sheet.mjs

   It is self-contained on purpose — src/styles/tokens.css and src/styles/scene.css are
   inlined at generation time, no font or image is fetched — so the file opens from any
   path, on any machine, with nothing served. Its own headings are English development
   text; the no-text-in-markup rule governs the site's pages, and this is not one. No glyph
   is labelled, which is the point: the answer key is at the foot of the page.

   The placement maths below is throwaway too. src/scenes/run.mjs will own the real pose
   table and the real renderers; this file carries just enough of it to compose K0 and K1.
*/
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { GLYPHS, PLAN, EGG_LAYERS, byId, sprite } from "../src/scenes/glyphs.mjs";
import { SOCKETS } from "../src/scenes/run.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const OUT = join(ROOT, "docs/design/glyph-sheet.html");

/* The plan at a realistic desktop size. Columns 1-6 of the site's 12-column grid at a
   1440px window measure 634px, so one plan unit is about 640 / 120 = 5.33px. Every glyph
   on the sheet is drawn at this unit except where a block says it is magnified. */
const U = 640 / PLAN.w;
const n = (v) => Number(v.toFixed(3));
const px = (v) => `${n(v * U)}px`;

const RAD = Math.PI / 180;
/* Heading in degrees clockwise from "up", which is rotation 0 for every glyph. */
const heading = (x, y, tx, ty) => Math.atan2(tx - x, y - ty) / RAD;
const dist = (x, y, tx, ty) => Math.hypot(tx - x, ty - y);

/* One actor: an absolutely positioned host sized to the glyph's box, moved so the glyph's
   anchor lands on the plan point, rotated and scaled about that same anchor. This is the
   shape the runtime writes too — translate, rotate, scale, opacity, nothing else. */
function place(id, { x, y, r = 0, sx = 1, sy = 1, o = 1, u = U }) {
  const g = byId(id);
  const st = [
    `inline-size:${n(g.w * u)}px`,
    `block-size:${n(g.h * u)}px`,
    `--ox:${n(g.ax * u)}px`,
    `--oy:${n(g.ay * u)}px`,
    `transform:translate(${n((x - g.ax) * u)}px,${n((y - g.ay) * u)}px)`
      + (r ? ` rotate(${n(r)}deg)` : "")
      + (sx !== 1 || sy !== 1 ? ` scale(${n(sx)},${n(sy)})` : ""),
  ];
  if (o !== 1) st.push(`opacity:${n(o)}`);
  return `<div class="gl" style="${st.join(";")}">`
    + `<svg viewBox="0 0 ${g.w} ${g.h}"><use href="#g-${g.id}"/></svg></div>`;
}

/* A light's emitting face, fo units in front of its anchor along its heading. Read from
   the glyph table, so a softbox's 5.13 and a flash's 2.52 are never typed here. */
function faceOf(id, x, y, r) {
  const { fo } = byId(id);
  if (fo === undefined) throw new Error(`glyph-sheet: "${id}" has no face offset`);
  return { x: x + fo * Math.sin(r * RAD), y: y - fo * Math.cos(r * RAD) };
}

/* A camera's lens sits on its mount face: the body's mount axis is local x = 3.15 and its
   front edge local y = 0.95, against an anchor of (3.5, 2.25). Every lens glyph is
   anchored at its own mount face, so the two meet with nothing to tune. Unrotated here,
   which is all K0 and K1 need; run.mjs will solve it from the camera's pose. */
const onCamera = (x, y) => ({ x: x - 0.35, y: y - 1.3 });

/* A light pool. The element's bottom-centre is the gradient's focus and its rotation
   origin, so it is placed at the FACE and turned to the light's heading.

   Two numbers decide how this looks, and the first pass got both wrong.

   HEIGHT. scene.css puts the gradient's last stop at 72% of a 68%-of-height radius, so
   the light dies at 0.49 × H. At H = 3 × throw that is 1.47 throws, which overshot the
   subject by half again and made a 0.90 pool the largest thing on the plan. 2.65 × throw
   puts the edge at 1.3 throws: the light reaches past the sitter and stops.

   WIDTH. The gradient's centre is ON the element's bottom edge, so its lower half is cut
   off and the pool has a straight back edge — which is right, a softbox emits forward
   only, and that edge is the light's own face. But it is as wide as 0.84 × W, and at
   W = 1.05 × H it was 22 units of hard edge behind a 9-unit softbox: three pools of that
   read as cut paper, not as light. At W = 0.5 × H the back edge is about the width of the
   face that makes it, and the light unit stands on top of it.

   Opacity is the pose table's pool strength, painted straight: --sun at 0.90 over the
   page ground is #DEBB7E, which is the "90% pool core" the amendment measured. */
function pool(fx, fy, r, throw_, strength) {
  const H = throw_ * 2.65, W = H * 0.5;
  return `<div class="pool" style="inset-inline-start:${px(fx - W / 2)};`
    + `inset-block-start:${px(fy - H)};inline-size:${px(W)};block-size:${px(H)};`
    + `opacity:${n(strength)};transform:rotate(${n(r)}deg)"></div>`;
}

/* ---- contrast, computed rather than quoted ----------------------------------- */
const lin = (c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
const lum = (hex) => {
  const v = hex.replace("#", "").match(/../g).map((h) => parseInt(h, 16) / 255);
  return 0.2126 * lin(v[0]) + 0.7152 * lin(v[1]) + 0.0722 * lin(v[2]);
};
const ratio = (a, b) => {
  const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
};
/* alpha-composite a hex over a hex, so a pool's real ground can be measured */
const over = (fg, bg, a) => {
  const f = fg.replace("#", "").match(/../g).map((h) => parseInt(h, 16));
  const b = bg.replace("#", "").match(/../g).map((h) => parseInt(h, 16));
  return "#" + f.map((c, i) => Math.round(c * a + b[i] * (1 - a))
    .toString(16).padStart(2, "0")).join("");
};

/* Read the two palettes out of the stylesheets rather than restating them: if someone
   changes a token, this sheet's numbers change with it or the read fails loudly. */
const tokensCss = readFileSync(join(ROOT, "src/styles/tokens.css"), "utf8");
const sceneCss = readFileSync(join(ROOT, "src/styles/scene.css"), "utf8");
const tokenValue = (css, name, where) => {
  const m = css.match(new RegExp(`--${name}:\\s*(#[0-9A-Fa-f]{6})`));
  if (!m) throw new Error(`glyph-sheet: no --${name} in ${where}`);
  return m[1];
};
const PAPER = tokenValue(tokensCss, "paper", "tokens.css");
const INK = tokenValue(tokensCss, "ink", "tokens.css");
const RAMP = ["tone-0", "tone-1", "tone-2", "tone-3", "sun", "sun-hi"]
  .map((k) => ({ k, stage: tokenValue(sceneCss, k, "scene.css"),
    root: (tokensCss.match(new RegExp(`--${k}:\\s*(#[0-9A-Fa-f]{6})`)) || [, null])[1] }));

/* ---- tiles -------------------------------------------------------------------
   One glyph, or a short stack of them, on a patch of the page's own ground. Unlabelled:
   the caption is a number and the key is at the foot, because a sheet that writes
   "softbox" under the softbox cannot be the test. */
let tileNo = 0;
const KEY = [];
function tile(answer, parts, { w = 20, h = 14 } = {}) {
  tileNo += 1;
  KEY.push(`${tileNo}. ${answer}`);
  return { no: tileNo, parts, w, h };
}
function draw(tiles, u, { grid = false } = {}) {
  return tiles.map((t) => `<figure class="tile">`
    + `<div class="plan" style="inline-size:${n(t.w * u)}px;aspect-ratio:${t.w}/${t.h}">`
    + (grid ? `<div class="floor" style="--u:${n(u)}px"></div>` : "")
    + t.parts.map((p) => place(p.id, { ...p, u })).join("")
    + `</div><figcaption>${t.no}</figcaption></figure>`).join("");
}
const c = (x, y) => ({ x, y });

/* ---- section A: every glyph, alone, at plan size ----------------------------- */
const singles = [
  tile("Main camera body, no lens on it", [{ id: "cam", ...c(10, 7) }]),
  tile("The 24-70 zoom lens", [{ id: "lens-zoom", ...c(10, 10) }]),
  tile("The 85mm prime lens", [{ id: "lens-prime", ...c(10, 9) }]),
  tile("The second camera, body and long lens", [{ id: "cam2", ...c(10, 12) }], { h: 16 }),
  tile("Tripod", [{ id: "tripod", ...c(10, 7) }]),
  tile("Light stand", [{ id: "stand", ...c(10, 7) }]),
  tile("Strobe head and softbox, off", [{ id: "softbox", ...c(10, 9) }], { h: 16 }),
  tile("The same softbox, on", [
    { id: "softbox", ...c(10, 9) }, { id: "softbox-face", ...c(10, 9) },
  ], { h: 16 }),
  tile("Battery flash, off then on", [
    { id: "flash", ...c(7, 8) }, { id: "flash", ...c(13, 8) }, { id: "flash-face", ...c(13, 8) },
  ], { h: 16 }),
  tile("Mains cable and its plug", [
    { id: "cable", ...c(4, 7), sx: 1.1 }, { id: "plug", ...c(15, 7) },
  ]),
  tile("Continuous light, off then on", [
    { id: "conlight", ...c(10, 5) }, { id: "conlight", ...c(10, 10) },
    { id: "conlight-face", ...c(10, 10) },
  ]),
  tile("Bag, shut", [{ id: "bag", ...c(10, 7) }, { id: "bag-flap", ...c(10, 7) }]),
  /* the flap swung back about its hinge, which is what the runtime does to open it */
  tile("The same bag, open", [
    { id: "bag", ...c(10, 7) }, { id: "bag-flap", x: 10, y: 1.2, r: 180 },
  ]),
  tile("A person, facing up the plan", [{ id: "person", ...c(10, 7) }]),
  tile("The same person, lit from the left", [
    { id: "person", ...c(10, 7) }, { id: "person-lit", ...c(10, 7), r: -90 },
  ]),
  tile("The flower arch", [{ id: "arch", ...c(10, 8) }]),
];
const wide = [
  tile("Wedding guests, either side of an aisle", [{ id: "guests", ...c(22, 7) }], { w: 44, h: 14 }),
  tile("The street, with three parked trucks", [{ id: "street", ...c(52, 5) }], { w: 104, h: 10 }),
];

/* ---- section B: as they stand on the plan ------------------------------------
   The fair test. Nobody meets a lens or a stand on its own: they meet a camera on a
   tripod and a lit softbox on a stand. */
const assemblies = [
  tile("Camera on a tripod, with the zoom", [
    { id: "tripod", ...c(10, 9) }, { id: "cam", ...c(10, 9) },
    { id: "lens-zoom", ...onCamera(10, 9) },
  ], { h: 16 }),
  tile("The same camera with the 85mm prime", [
    { id: "tripod", ...c(10, 9) }, { id: "cam", ...c(10, 9) },
    { id: "lens-prime", ...onCamera(10, 9) },
  ], { h: 16 }),
  tile("Softbox on a stand, lit", [
    { id: "stand", ...c(10, 10) }, { id: "softbox", ...c(10, 10) },
    { id: "softbox-face", ...c(10, 10) },
  ], { h: 16 }),
  tile("Battery flash on a stand, lit", [
    { id: "stand", ...c(10, 10) }, { id: "flash", ...c(10, 10) },
    { id: "flash-face", ...c(10, 10) },
  ], { h: 16 }),
  tile("The second camera, handheld", [{ id: "cam2", ...c(10, 11) }], { h: 16 }),
  tile("Two people, one facing the other way", [
    { id: "person", ...c(8, 7) }, { id: "person", ...c(13, 7), r: 180 },
  ]),
];

/* ---- section C: the same objects on the three grounds ------------------------
   Why: around a 35% pool the tone fills merge with the floor and only the hairline
   carries the glyph; in a 90% core the hairline falls to 1.55:1 and the fill carries it
   as a silhouette. A glyph that reads on page-black and dissolves in a pool is a glyph
   that disappears exactly when the light it belongs to comes on. */
const grounds = [
  { parts: [{ id: "tripod", ...c(10, 10) }, { id: "cam", ...c(10, 10) },
    { id: "lens-prime", ...onCamera(10, 10) }], h: 16 },
  { parts: [{ id: "stand", ...c(10, 10) }, { id: "softbox", ...c(10, 10) },
    { id: "softbox-face", ...c(10, 10) }], h: 16 },
  { parts: [{ id: "stand", ...c(10, 10) }, { id: "flash", ...c(10, 10) },
    { id: "flash-face", ...c(10, 10) }], h: 16 },
  { parts: [{ id: "person", ...c(10, 8) }, { id: "person-lit", ...c(10, 8), r: -90 }], h: 16 },
  { parts: [{ id: "bag", ...c(10, 8) }, { id: "bag-flap", ...c(10, 8) }], h: 16 },
  { parts: [{ id: "conlight", ...c(10, 8) }, { id: "conlight-face", ...c(10, 8) }], h: 16 },
];
function groundRow(wash) {
  return grounds.map((t) => `<figure class="tile">`
    + `<div class="plan" style="inline-size:${n(20 * U)}px;aspect-ratio:20/${t.h}">`
    + (wash ? `<div class="wash" style="opacity:${wash}"></div>` : "")
    + t.parts.map((p) => place(p.id, p)).join("")
    + `</div></figure>`).join("");
}

/* ---- section D: K0 and K1, composed statically -------------------------------
   §4.4's K1 column, unchanged: one sitter at (60, 42) facing the camera, the camera on
   its tripod at (60, 74) with the 85 on it, three strobes at (50.5, 51.5), (69, 61) and
   (71, 31) all aimed at the sitter and each cabled to its nearest wall, pools at
   0.90 / 0.35 / 0.60, the bench along the bottom edge. K0 is the same geometry with the
   lights off: nothing has moved, because K0 → K1 is the one transition that is opacity
   alone. Rotations, cable lengths and the wedge are solved here, not typed. */
const SITTER = [60, 42];
const CAMERA = [60, 74];
const BACK_WALL = 20;
/* The sockets are NOT a third copy. They were typed here as well as in run.mjs, and when
   they moved — off every light's own axis, because two level runs and one plumb one read
   as the extension lines of a dimension — this sheet went on drawing the old ones and
   quietly became evidence for a picture the site does not draw. The sheet's own throwaway
   maths may stay throwaway; a number the site also holds may not be typed here. */
const LIGHTS = [
  { x: 50.5, y: 51.5, strength: 0.9, socket: SOCKETS[0] },
  { x: 69, y: 61, strength: 0.35, socket: SOCKETS[1] },
  { x: 71, y: 31, strength: 0.6, socket: SOCKETS[2] },
];
/* The key light is the one the sitter's crescent faces. */
const KEY_LIGHT = LIGHTS[0];

function room() {
  let out = "";
  for (const x of [24, 96])
    out += `<div class="wall" style="inset-inline-start:${px(x)};inset-block-start:${px(BACK_WALL)};`
      + `inline-size:1px;block-size:${px(100 - BACK_WALL)}"></div>`;
  out += `<div class="wall" style="inset-inline-start:${px(24)};inset-block-start:${px(BACK_WALL)};`
    + `inline-size:${px(72)};block-size:1px"></div>`;
  return out;
}

/* The view wedge: 2·atan(w / 2f) with w = 36mm, so 85mm is 23.93° and the angle on the
   plan is the real one. The only true angle in the drawing. */
function wedge(focal) {
  const half = Math.atan(36 / (2 * focal)) / RAD;
  const len = CAMERA[1] - BACK_WALL + 2;
  const spread = len * Math.tan(half * RAD);
  let out = `<div class="wedge" style="inset-inline-start:${px(CAMERA[0] - spread)};`
    + `inset-block-start:${px(CAMERA[1] - len)};inline-size:${px(spread * 2)};`
    + `block-size:${px(len)}"></div>`;
  for (const s of [-1, 1])
    out += `<div class="wedge-edge" style="inset-inline-start:calc(${px(CAMERA[0])} - 0.5px);`
      + `inset-block-start:${px(CAMERA[1] - len)};block-size:${px(len)};`
      + `transform:rotate(${n(s * half)}deg)"></div>`;
  return out;
}

/* Everything owned and not in use, in one quiet row along the bottom edge. At 0.40, the
   opacity floor: at 0.40 the ink hairline is 3.4:1 and carries the glyph, and the fills
   are allowed to be faint. It exists so that nothing ever pops into existence. */
function bench(o = 0.4) {
  return place("bag", { x: 30, y: 94, o }) + place("bag-flap", { x: 30, y: 94, o })
    + place("conlight", { x: 45, y: 94, o })
    + place("conlight", { x: 55, y: 94, o })
    + place("lens-zoom", { x: 66, y: 94, o })
    + place("cam2", { x: 78, y: 94, o });
}

/* lit: true composes K1, false composes K0 (actors at 0.40, grid off, no light at all). */
function plan(lit) {
  const o = lit ? 1 : 0.4;
  let out = `<div class="floor" style="--u:${n(U)}px${lit ? "" : ";opacity:0"}"></div>`;

  /* pools first: they sit UNDER the actors, which is what keeps a glyph legible at every
     strength — hairline in the penumbra, silhouette in the core. */
  if (lit)
    for (const L of LIGHTS) {
      const r = heading(L.x, L.y, ...SITTER);
      const f = faceOf("softbox", L.x, L.y, r);
      out += pool(f.x, f.y, r, dist(f.x, f.y, ...SITTER), L.strength);
    }

  out += `<div style="opacity:${o}">${room()}${wedge(85)}</div>`;
  out += bench(lit ? 0.4 : 0.4 * 0.4);

  for (const L of LIGHTS) {
    const r = heading(L.x, L.y, ...SITTER);
    const a = Math.atan2(L.socket[1] - L.y, L.socket[0] - L.x) / RAD;
    out += place("cable", { x: L.x, y: L.y, r: a, sx: dist(L.x, L.y, ...L.socket) / 10, o })
      + place("plug", { x: L.socket[0], y: L.socket[1], o })
      + place("stand", { x: L.x, y: L.y, o })
      + place("softbox", { x: L.x, y: L.y, r, o });
    if (lit) out += place("softbox-face", { x: L.x, y: L.y, r, o: L.strength });
  }

  out += place("person", { x: SITTER[0], y: SITTER[1], r: 180, o });
  if (lit)
    out += place("person-lit", {
      x: SITTER[0], y: SITTER[1], o: KEY_LIGHT.strength,
      r: heading(SITTER[0], SITTER[1], KEY_LIGHT.x, KEY_LIGHT.y),
    });
  out += place("tripod", { x: CAMERA[0], y: CAMERA[1], o })
    + place("cam", { x: CAMERA[0], y: CAMERA[1], o })
    + place("lens-prime", { ...onCamera(CAMERA[0], CAMERA[1]), o });
  return out;
}

/* The mat beside the plan: a fixed 3:2 box holding the egg, height-fitted. At K1 the eight
   layer opacities are the pool strengths — table = key × 0.5, cast shadow = key, key,
   fill, rim — and §3.4 says K7 repeats these exact numbers. At K0 only the base and the
   shadow side are drawn, and the whole thing sits at the 0.40 floor. */
const MAT_W = 634, MAT_H = Math.round((634 * 2) / 3);
function mat(lit) {
  const eu = (MAT_H * 0.86) / 40;
  const x = MAT_W / 2 / eu, y = 34 + (MAT_H * 0.07) / eu;
  const key = KEY_LIGHT.strength;
  const o = lit
    ? { "egg-wall": 0, "egg-table": key * 0.5, "egg-cast": key, "egg-base": 1,
        "egg-shadow": 1, "egg-key": key, "egg-fill": LIGHTS[1].strength,
        "egg-rim": LIGHTS[2].strength }
    : { "egg-wall": 0, "egg-table": 0, "egg-cast": 0, "egg-base": 0.4,
        "egg-shadow": 0.4, "egg-key": 0, "egg-fill": 0, "egg-rim": 0 };
  return `<div class="mat" style="inline-size:${MAT_W}px">`
    + EGG_LAYERS.filter((id) => o[id] > 0)
      .map((id) => place(id, { x, y, o: o[id], u: eu })).join("")
    + `</div>`;
}

function stage(lit) {
  return `<div class="stage">`
    + (lit ? `<div class="spill" style="inset:-14% -8%;opacity:0.07"></div>` : "")
    + `<div class="plan" style="inline-size:${n(PLAN.w * U)}px">${plan(lit)}</div>`
    + mat(lit) + `</div>`;
}

/* ---- section F: the ramp, with its numbers computed here ---------------------- */
const rampRows = RAMP.map((r) => `<tr><td><i class="sw" style="background:${r.stage}"></i>`
  + `<code>--${r.k}</code></td><td><code>${r.stage}</code></td>`
  + `<td>${ratio(r.stage, PAPER).toFixed(2)}:1</td>`
  + `<td>${r.root ? `<code>${r.root}</code>` : "&mdash;"}</td>`
  + `<td>${r.root ? `${ratio(r.root, PAPER).toFixed(2)}:1` : "&mdash;"}</td></tr>`).join("");

/* The two pool grounds, measured rather than quoted: --sun at 0.35 and at 0.90 over the
   page ground, and what an ink hairline and each tone face read against them. */
const G35 = over(RAMP[4].stage, PAPER, 0.35);
const G90 = over(RAMP[4].stage, PAPER, 0.9);
const poolRows = [["page ground", PAPER], ["a 35% pool", G35], ["a 90% pool core", G90]]
  .map(([label, bg]) => `<tr><td>${label} <code>${bg}</code></td>`
    + `<td>${ratio(INK, bg).toFixed(2)}:1</td>`
    + RAMP.slice(0, 4).map((r) => `<td>${ratio(r.stage, bg).toFixed(2)}:1</td>`).join("")
    + `</tr>`).join("");

/* one assembly, drawn twice: inside the stage's ramp and on the owner's root tones */
const compare = (cls) => `<div class="${cls}"><div class="plan" `
  + `style="inline-size:${n(26 * U)}px;aspect-ratio:26/16">`
  + place("stand", { x: 8, y: 11 }) + place("softbox", { x: 8, y: 11 })
  + place("softbox-face", { x: 8, y: 11 })
  + place("tripod", { x: 18, y: 10 }) + place("cam", { x: 18, y: 10 })
  + place("lens-zoom", onCamera(18, 10))
  + `</div></div>`;

/* ---- the page ---------------------------------------------------------------- */
const html = `<!doctype html>
<!-- GENERATED by tools/glyph-sheet.mjs. Do not edit: edit src/scenes/glyphs.mjs or
     src/styles/scene.css and re-run "node tools/glyph-sheet.mjs". A development
     artefact, not part of the site, not built by src/build.mjs. -->
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Glyph sheet &mdash; the run</title>
<style>
${tokensCss}
${sceneCss}
html { background: var(--paper); }
body {
  margin: 0; padding: 40px clamp(16px, 4vw, 64px) 96px;
  background: var(--paper); color: var(--ink);
  font: 400 15px/1.55 ui-sans-serif, system-ui, -apple-system, "Helvetica Neue", sans-serif;
}
h1 { font-size: 30px; font-weight: 400; letter-spacing: -0.01em; margin: 0 0 10px; }
h2 { font-size: 13px; font-weight: 500; letter-spacing: 0.12em; text-transform: uppercase;
     color: var(--ink-faint); margin: 64px 0 6px; }
h2:first-of-type { margin-block-start: 36px; }
h3 { font-size: 12px; font-weight: 500; letter-spacing: 0.08em; color: var(--ink-faint);
     margin: 24px 0 6px; }
p { max-inline-size: 76ch; color: var(--ink-soft); margin: 0 0 18px; }
blockquote { margin: 0 0 20px; padding-inline-start: 16px;
  border-inline-start: 2px solid var(--accent); max-inline-size: 72ch; color: var(--ink); }
hr { border: 0; border-block-start: 1px solid var(--rule); margin: 56px 0 0; }
code { font: 12px/1 ui-monospace, "SF Mono", Menlo, monospace; color: var(--ink); }
.row { display: flex; flex-wrap: wrap; gap: 20px; align-items: flex-start;
  margin-block-start: 20px; }
.tile { margin: 0; }
.tile figcaption { font-size: 11px; color: var(--ink-faint); padding-block-start: 6px;
  font-variant-numeric: tabular-nums; }
/* the two test grounds: a flat --sun wash, which is exactly the colour the amendment's
   contrast table measured for a 35% pool and for a 90% pool core */
.wash { position: absolute; inset: 0; background: var(--sun); }
.stage { display: flex; gap: 20px; align-items: flex-start; position: relative;
  margin-block-start: 20px; width: max-content; }
table { border-collapse: collapse; font-size: 13px; margin-block-start: 16px; }
th, td { text-align: left; padding: 4px 18px 4px 0; border-block-end: 1px solid var(--rule);
  font-variant-numeric: tabular-nums; color: var(--ink-soft); }
th { color: var(--ink-faint); font-weight: 500; font-size: 11px; letter-spacing: 0.08em;
  text-transform: uppercase; }
.sw { display: inline-block; width: 14px; height: 14px; border-radius: 3px;
  vertical-align: -2px; margin-inline-end: 8px; }
.key { columns: 2 24em; column-gap: 40px; font-size: 13px; color: var(--ink-soft);
  margin-block-start: 18px; }
.key div { break-inside: avoid; padding-block: 2px; }
</style>
</head>
<body>
<div class="run">
${sprite()}
<h1>Glyph sheet &mdash; plan view, on the page&rsquo;s own ground</h1>
<blockquote>Someone who has not read this document should be able to point at the camera, a
softbox, a flash and a person without being told. If they cannot, redraw before going
further.</blockquote>
<p>Everything below is drawn at the size one plan unit has in a 640&nbsp;px plan, which is
columns 1&ndash;6 of the real grid at a 1440&nbsp;px window. Nothing is labelled anywhere
on this page. The answer key is at the foot.</p>

<h2>A &mdash; every glyph, alone</h2>
<div class="row">${draw(singles, U)}</div>
<div class="row">${draw(wide, U)}</div>

<h2>B &mdash; as they stand on the plan</h2>
<p>Nobody meets a lens or a stand on its own. This is what the plan actually shows.</p>
<div class="row">${draw(assemblies, U, { grid: true })}</div>

<h2>C &mdash; the same objects on the three grounds</h2>
<p>A glyph has to survive its own light. On the page ground the tone fills do the work; on
a 35% pool they have merged with the floor and only the hairline carries the shape; in a
90% core the hairline has almost gone and the fill reads as a silhouette. One of the two is
always above 3:1, which is why no glyph here is fill alone.</p>
<h3>on the page ground</h3>
<div class="row">${groundRow(0)}</div>
<h3>on a 35% pool</h3>
<div class="row">${groundRow(0.35)}</div>
<h3>in a 90% pool core</h3>
<div class="row">${groundRow(0.9)}</div>
<h3>and under the real gradient, at the key light&rsquo;s own strength</h3>
<div class="row"><figure class="tile">
<div class="plan" style="inline-size:${n(44 * U)}px;aspect-ratio:44/30">
<div class="floor" style="--u:${n(U)}px"></div>
${pool(...(() => { const r = heading(10, 22, 30, 8); const f = faceOf("softbox", 10, 22, r);
  return [f.x, f.y, r, dist(f.x, f.y, 30, 8), 0.9]; })())}
${place("stand", { x: 10, y: 22 })}${place("softbox", { x: 10, y: 22, r: heading(10, 22, 30, 8) })}
${place("softbox-face", { x: 10, y: 22, r: heading(10, 22, 30, 8), o: 0.9 })}
${place("person", { x: 30, y: 8, r: 180 })}
${place("person-lit", { x: 30, y: 8, r: heading(30, 8, 10, 22), o: 0.9 })}
</div></figure></div>

<h2>D &mdash; K0 and K1, composed statically</h2>
<p>The same geometry twice. K0 is the dark room before any light is on: the actors are at
the 0.40 opacity floor, the floor grid is off, there are no pools and the mat holds only
the egg&rsquo;s base and its shadow side. K1 is after the visitor&rsquo;s scroll has
switched three lights on. Nothing moves between them &mdash; that transition is opacity
alone, on purpose, so that the visitor learns what a pool means before anything travels.
A dim K0 is the design and not a failed render.</p>
<h3>K0</h3>
${stage(false)}
<h3>K1</h3>
${stage(true)}
<p>In the section itself the three lights carry the words Key, Fill and Rim, the mat
carries its tag and the readout sits under the plan. All of that is HTML from the content
files; none of it is in the drawing.</p>

<h2>E &mdash; the same tiles at three times plan size</h2>
<p>For drawing inspection only. Section A and section B are the test that counts.</p>
<div class="row">${draw(singles.slice(0, 9), U * 3)}</div>
<div class="row">${draw(assemblies, U * 3)}</div>

<h2>F &mdash; the ramp, and why it is scoped</h2>
<p>The stage overrides six properties on its own container. The owner&rsquo;s root tokens
are not edited. Every number in both tables is computed from the stylesheets when this
sheet is generated, so it cannot drift from what is on screen.</p>
<table><thead><tr><th>Property</th><th>On <code>.run</code></th><th>on <code>--paper</code></th>
<th>Root, unchanged</th><th>on <code>--paper</code></th></tr></thead>
<tbody>${rampRows}</tbody></table>
<h3>what each face reads against each ground</h3>
<table><thead><tr><th>Ground</th><th><code>--ink</code> hairline</th><th>tone-0</th>
<th>tone-1</th><th>tone-2</th><th>tone-3</th></tr></thead>
<tbody>${poolRows}</tbody></table>
<h3>the override, and the inheritance it rides on</h3>
<p>Left: inside <code>.run</code>. Right: the same sprite, the same symbols, no second
drawing &mdash; outside <code>.run</code>, on the owner&rsquo;s root tones. This is the
whole argument for the override in one picture, and it is also the proof that the
mechanism works: the tones reach a glyph as custom properties inherited through the
<code>&lt;use&gt;</code> host. A selector would have matched the symbol where it is
defined, not where it is used, and both patches would be black.</p>
</div>
<div class="row">${compare("run")}${compare("")}</div>
<div class="run">
<hr>
<h2>Key</h2>
<div class="key">${KEY.map((k) => `<div>${k}</div>`).join("")}</div>
</div>
</body>
</html>
`;

writeFileSync(OUT, html);
console.log(`glyph sheet → docs/design/glyph-sheet.html  ${(html.length / 1024).toFixed(1)} KB`);
console.log(`sprite: ${GLYPHS.length} symbols, ${(sprite().length / 1024).toFixed(1)} KB`);
if (/<text|<title[^>]*>/.test(sprite())) throw new Error("glyph-sheet: text inside the sprite");

/* tools/serve.mjs serves dist/, and node src/build.mjs wipes it, so the copy is made here
   and re-made every time the sheet is regenerated. The sheet is self-contained, so the
   copy needs nothing beside it:  http://localhost:4321/glyph-sheet.html */
if (existsSync(join(ROOT, "dist"))) {
  writeFileSync(join(ROOT, "dist/glyph-sheet.html"), html);
  console.log("  also dist/glyph-sheet.html — http://localhost:4321/glyph-sheet.html");
}
