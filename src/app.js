/* JJ Studio runtime.
 *
 * Deliberately dependency-free. The choreography here — develop-on-enter, line reveals,
 * parallax and the progress hairline — is reachable with IntersectionObserver and one rAF
 * loop. That removes a CDN round trip, a version pin that rots, and the class of bug where
 * the animation library loads but the page has already been scrolled past.
 *
 * Rules this file obeys:
 *   - Nothing is hidden unless JS is running. Initial hidden states are gated on `.js`.
 *   - Only transform and opacity are animated, so everything stays on the compositor.
 *   - Reduced motion is a layout, not a speed setting: scenes jump to their final state.
 *   - Measurements are re-taken after fonts load, because CJK faces land late and change
 *     every height on the page.
 */

const html = document.documentElement;
const mqReduce = matchMedia("(prefers-reduced-motion: reduce)");
const mqFine = matchMedia("(min-width: 1100px) and (min-height: 700px) and (hover: hover) and (pointer: fine)");

const reduced = () => mqReduce.matches || html.dataset.motion === "reduce";
const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);

/* ---- develop -------------------------------------------------------------
   A paper-coloured sheet lifting off an already-opaque photograph. The image is never
   transparent and never scaled, so this cannot delay LCP. Runs once per element. */
function wireDevelop() {
  const els = document.querySelectorAll(".develop");
  if (reduced()) { els.forEach((e) => e.classList.add("is-developed")); return; }
  const io = new IntersectionObserver((entries) => {
    for (const en of entries) {
      if (!en.isIntersecting) continue;
      en.target.classList.add("is-developed");
      io.unobserve(en.target);
    }
  }, { rootMargin: "0px 0px -15% 0px", threshold: 0.12 });
  els.forEach((e) => io.observe(e));
}

/* Callbacks driven by the single rAF loop at the bottom of this file. */
const scrubbers = [];
/* Things that have to be measured again once the webfonts have landed. */
const runRemeasure = [];

/* ---- reveal on enter -----------------------------------------------------
   One observer for everything that rises, draws or splits. Elements animate once and are
   then released, so the observer list shrinks as the visitor scrolls rather than growing. */
function wireReveals() {
  const els = document.querySelectorAll("[data-rise],[data-draw],[data-split]");
  if (reduced()) { els.forEach((e) => e.classList.add("is-in")); return; }

  /* Split the headline into lines, each in its own overflow-hidden mask, so the line rises
     from behind a clean edge rather than fading in place. Lines are measured after layout
     and remeasured on resize, because the Chinese build breaks in different places. */
  document.querySelectorAll("[data-split]").forEach((el) => {
    const text = el.textContent.trim();
    el.dataset.text = text;
    const words = text.split(/(\s+)/);
    el.textContent = "";
    const probe = document.createElement("span");
    words.forEach((w) => {
      const s = document.createElement("span");
      s.textContent = w;
      s.style.display = "inline";
      probe.appendChild(s);
    });
    el.appendChild(probe);
    // group spans into visual lines by their offsetTop
    const lines = [];
    let last = null;
    [...probe.children].forEach((sp) => {
      const top = sp.offsetTop;
      if (last === null || Math.abs(top - last) > 2) { lines.push([]); last = top; }
      lines[lines.length - 1].push(sp.textContent);
    });
    el.textContent = "";
    lines.forEach((ws, i) => {
      const mask = document.createElement("span");
      mask.className = "ln-mask";
      const inner = document.createElement("span");
      inner.className = "ln-inner";
      inner.textContent = ws.join("").trim();
      inner.style.transitionDelay = `${i * 0.09}s`;
      mask.appendChild(inner);
      el.appendChild(mask);
    });
  });

  const io = new IntersectionObserver((entries) => {
    for (const en of entries) {
      if (!en.isIntersecting) continue;
      en.target.classList.add("is-in");
      io.unobserve(en.target);
    }
  }, { rootMargin: "0px 0px -12% 0px", threshold: 0.05 });
  document.querySelectorAll("[data-rise],[data-draw],[data-split]").forEach((e) => io.observe(e));
}

/* ---- parallax ------------------------------------------------------------
   Small enough to be felt rather than seen. Anything stronger reads as a gimmick and,
   on a photographer's page, competes with the photographs. */
function wireParallax() {
  if (reduced() || !mqFine.matches) return;
  const els = [...document.querySelectorAll("[data-parallax]")].map((el) => ({
    el, k: Number(el.dataset.parallax) || 0.1,
  }));
  if (!els.length) return;
  scrubbers.push(() => {
    const mid = innerHeight / 2;
    for (const { el, k } of els) {
      const r = el.getBoundingClientRect();
      const off = (r.top + r.height / 2 - mid) * k;
      el.style.transform = `translate3d(0, ${off.toFixed(1)}px, 0)`;
    }
  });
}

/* ---- scroll progress ----------------------------------------------------- */
function wireProgress() {
  const bar = document.querySelector("[data-progress]");
  if (!bar) return;
  if (reduced()) { bar.parentElement.style.display = "none"; return; }
  scrubbers.push(() => {
    const max = document.documentElement.scrollHeight - innerHeight;
    bar.style.transform = `scaleX(${max > 0 ? clamp01(scrollY / max).toFixed(4) : 0})`;
  });
}

/* ---- rAF driver ----------------------------------------------------------
   One loop for the whole page. A scrubber that returns true is still settling and gets
   another frame; the loop sleeps again as soon as every one of them is done (§4.2). The
   damped follower in the run is the reason this exists: a scroll-event-driven loop gives
   one frame per wheel step, and a wheel step is a 100px jump. */
let ticking = false;
function frame(now) {
  ticking = false;
  let again = false;
  for (const f of scrubbers) if (f(now) === true) again = true;
  if (again) onScroll();
}
function onScroll() {
  if (ticking || !scrubbers.length) return;
  ticking = true;
  requestAnimationFrame(frame);
}

/* ---- the run -------------------------------------------------------------
   docs/design/equipment-and-scenarios.md §4 and §8.3 steps 4 to 7, amended by
   docs/design/dark-and-type.md §3. The drawing is src/scenes/glyphs.mjs, the choreography
   is src/scenes/run.mjs and the stage is src/scenes/stage.mjs; none of those ships. What
   ships is this: one pose function, one damped follower, and one writer that puts
   transform and opacity on about ninety hosts per pin.

   The five rules smoothness comes from (§4), and where each one lives here:
     1. one model for every change        poseAt, below, byte-identical with run.mjs's
     2. the scroll is smoothed            follow(), the exponential follower in §4.2
     3. nothing appears or disappears     the pose table's rest positions, not this file
     4. one group moves at a time         the windows, also the table's business
     5. only transform and opacity        write(), which writes nothing else. Sizes are
                                          set once per resize, never per frame.

   THE PLATES EDITION IS THE BASE. Nothing below runs under reduced motion or the motion
   toggle, and neither class is added then, so a visitor who turns motion off gets the
   five scene articles exactly as the build wrote them (§6). The class that switches the
   layout is added as the very last thing, after the first frame has been written. */

/* The stage's own container query unit, in pixels: the plan is 120 units wide, so one
   unit is the plan's inline size over 120. Cached on resize and written as --u; every
   size in the plan is a multiple of it, and nothing reads layout per frame. */
const RUN_CLS = {
  grid: "floor", wash: "ambient", sweep: "sweep", sun: "sundisc", pool: "pool",
  wall: "wall", wallb: "wall", horiz: "wall", ring: "ring", wedge: "wedge",
  edge: "wedge-edge", band: "band", spill: "spill",
};
const SVGNS = "http://www.w3.org/2000/svg";
const DEG = 180 / Math.PI;
/* The widest angle of view the section draws — 24mm on a 36mm sensor — which is the base
   a wedge and a band are boxed at so that every other focal length is a scaleX of it. A
   wedge that changed width would be animating a layout property (§4 rule 5). */
const TAN_MAX = 0.75;
const ease2 = (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
const lerp = (a, b, t) => a + (b - a) * t;

/* The compact pose table, back in the shape poseAt expects. dist/run-table.json ships one
   dictionary of distinct poses and one index per lane per keyframe, because written out
   in full it is 26KB and the page has a 120KB gate (see the comment in src/build.mjs).
   This is the only place that knows about the encoding. */
function runExpand(T) {
  const val = (i, k) => {
    const sh = T.shapes[T.shape[i]], v = T.vals[k];
    if (sh === 0) return v;
    const o = {};
    for (let j = 0; j < sh.length; j++) o[sh[j]] = v[j];
    return o;
  };
  const poses = {};
  for (const kf in T.poses) {
    const o = {}, row = T.poses[kf];
    for (let i = 0; i < row.length; i++) o[T.lanes[i]] = val(i, row[i]);
    poses[kf] = o;
  }
  const windows = {};
  for (const tr in T.windows) {
    const o = {};
    for (const [i, w] of T.windows[tr]) {
      const win = T.wins[w];
      o[T.lanes[i]] = win.length > 2 ? [win[0], win[1], val(i, win[2])] : win;
    }
    windows[tr] = o;
  }
  const segments = {};
  for (const pin in T.segments)
    segments[pin] = T.segments[pin].map((s) => ({ a: s[0], b: s[1], from: s[2], to: s[3], id: s[4] }));
  return Object.assign({}, T, { poses, windows, segments });
}

/* POSEAT:BEGIN — byte-identical with the copy in src/app.js. */
function poseAt(T, pin, p) {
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

/* One host. The draw list in dist/run-table.json says what to make and what drives it;
   the glyph's box and anchor go on as unitless multipliers of --u, so a resize writes one
   property on the plan and every size in it follows. */
function runHost(T, row, into) {
  const [k, a, g, opt] = row;
  let el;
  if (g) {
    el = document.createElementNS(SVGNS, "svg");
    el.setAttribute("class", k === "mat" ? "egglayer" : "gl");
    const use = document.createElementNS(SVGNS, "use");
    use.setAttribute("href", "#g-" + g);
    el.appendChild(use);
    const box = T.glyphs[g];
    if (!box) throw new Error("run: no geometry for glyph " + g);
    if (k !== "mat") {
      el.style.setProperty("--gw", box[0]);
      el.style.setProperty("--gh", box[1]);
      el.style.setProperty("--gx", box[2]);
      el.style.setProperty("--gy", box[3]);
    }
  } else {
    el = document.createElement("div");
    el.className = RUN_CLS[k] || "";
  }
  el.dataset.k = k;
  el.dataset.a = a;
  const h = Object.assign({ el, k, a, g }, opt || {});
  into.appendChild(el);
  return h;
}

/* The one number a light pool starts from: a light's emitting face is `fo` units in front
   of its anchor, and a unit caught halfway through becoming a flash has a face somewhere
   between the two, weighted by which head is actually visible. Read off the glyph table,
   so a redrawn softbox moves its own pool. */
function runFace(T, h, st) {
  const u = st[h.a];
  let fo;
  if (h.b) {
    const bo = st[h.b].o, fl = st[h.f].o, w = bo + fl;
    const fb = T.glyphs.softbox[4], ff = T.glyphs.flash[4];
    fo = w > 0.001 ? (fb * bo + ff * fl) / w : fb;
  } else fo = T.glyphs.conlight[4];
  const r = u.r / DEG;
  return { x: u.x + fo * Math.sin(r), y: u.y - fo * Math.cos(r), fo };
}

/* Depth of field, the one schematic quantity on the plan (§3.5). The same formula
   src/scenes/frames.mjs uses, with the same 0.03mm circle of confusion; the distance is
   the pose table's assumed one and is never printed. */
function runDof(f, n, distM) {
  const s = distM * 1000, H = (f * f) / (n * 0.03) + f;
  return {
    near: (s * (H - f)) / (H + s - 2 * f) / 1000,
    far: s >= H ? Infinity : (s * (H - f)) / (H - s) / 1000,
  };
}

/* ---- the writer ----------------------------------------------------------
   The only function in this file that touches the DOM per frame, and it writes two
   properties: transform and opacity. Sizes, origins and --u are set on resize. A host
   whose string has not changed is skipped — the threshold is baked into the rounding
   (two decimals of a pixel, a HUNDREDTH of a degree, a thousandth of opacity), which is
   §4.1's "write to each element whose value changed by more than a threshold".

   WHY THE ANGLE CARRIES TWO DECIMALS AND NOT ONE. An angle is a position at a distance:
   the longest hairline here is a wedge edge, 150 plan units — 792px at a 634px plan — and
   a tenth of a degree at that radius is 1.4px. Rounded to 0.1°, the live edges at K1 sat
   at ±12.0° where the static plan draws ±11.957°, and the two renderers disagreed by
   0.598px at the far end: a residual §8.4's half-pixel check cannot forgive and no fix to
   the geometry could remove, because it was the writer's own quantisation. At 0.01° the
   same radius gives 0.07px. The static renderer's n() keeps three decimals, so this is
   still coarser than the number it is compared against. */
const px = (v) => (Math.round(v * 100) / 100);
const dg = (v) => (Math.round(v * 100) / 100);

function runWrite(S, st, p) {
  const T = S.T, u = S.u;
  const fnum = S.fnum;
  /* The mat's panel follows whatever is in the mat (stage.mjs, above renderStage). The
     egg's eight layers are hosts and are gathered here, after the fire has had the lanes;
     the photographs are cues and are gathered in runCues, which writes the panel. */
  let matO = 0;
  for (const h of S.hosts) {
    let tr = null, o = 1;
    switch (h.k) {
      case "g": case "face": case "lit": {
        const b = h.u ? st[h.u] : st[h.a], q = st[h.a];
        o = q.o === undefined ? q : q.o;
        let r = b.r;
        if (h.k === "lit") {
          const key = st.l1;
          r = Math.atan2(key.x - b.x, b.y - key.y) * DEG;
        }
        if (h.m) o *= (typeof st[h.m] === "number" ? st[h.m] : st[h.m].o);
        if (o > 0.004) {
          const bx = T.glyphs[h.g];
          tr = `translate(${px((b.x - bx[2]) * u)}px,${px((b.y - bx[3]) * u)}px)`
            + (r ? ` rotate(${dg(r)}deg)` : "")
            + (q.sx !== 1 || q.sy !== 1 ? ` scale(${px(q.sx * 1e4) / 1e4},${px(q.sy * 1e4) / 1e4})` : "");
        }
        break;
      }
      case "cable": {
        const c = st[h.a], uu = st[h.u];
        o = c.o;
        if (o > 0.004) {
          const d = Math.hypot(h.x - uu.x, h.y - uu.y);
          const r = Math.atan2(h.y - uu.y, h.x - uu.x) * DEG;
          const bx = T.glyphs.cable;
          tr = `translate(${px((uu.x - bx[2]) * u)}px,${px((uu.y - bx[3]) * u)}px)`
            + ` rotate(${dg(r)}deg) scale(${px((c.sx * d) / 10 * 1e4) / 1e4},1)`;
        }
        break;
      }
      case "plug": {
        const uu = st[h.u];
        o = st[h.a].po;
        if (o > 0.004) {
          /* the cord's own heading, the same atan2 the cable case takes, so the plug lies
             along the cable rather than sitting across it */
          const r = Math.atan2(h.y - uu.y, h.x - uu.x) * DEG;
          const bx = T.glyphs.plug;
          tr = `translate(${px((h.x - bx[2]) * u)}px,${px((h.y - bx[3]) * u)}px)`
            + ` rotate(${dg(r)}deg)`;
        }
        break;
      }
      case "pool": {
        const uu = st[h.a];
        o = st[h.m];
        const f = runFace(T, h, st);
        const H = (uu.th - f.fo) * 2.65;
        if (o > 0.004 && H > 0) {
          tr = `translate(${px(f.x * u - 25 * u)}px,${px(f.y * u - 100 * u)}px)`
            + ` rotate(${dg(uu.r)}deg) scale(${px((H / 100) * 1e4) / 1e4})`;
        } else o = 0;
        break;
      }
      case "wedge": case "edge": {
        const w = st[h.a], cam = st[h.v];
        o = w.o * (h.k === "edge" ? 0.70 : 0.08);
        if (o > 0.004) {
          const half = Math.atan(h.w / (2 * w.focal)) * DEG;
          const base = h.k === "edge" ? 0.5 : S.reach * TAN_MAX * u;
          tr = `translate(${px(cam.x * u - base)}px,${px(cam.y * u - S.reach * u)}px)`
            + ` rotate(${dg(cam.r + (h.s ? h.s * half : 0))}deg)`
            + (h.k === "edge" ? "" : ` scaleX(${px((Math.tan(half / DEG) / TAN_MAX) * 1e4) / 1e4})`);
        }
        break;
      }
      case "band": {
        const b = st.band, cam = st[h.v], w = st.wedge, distM = S.bandDist;
        o = b.o;
        if (o > 0.004 && distM > 0 && fnum > 0.1) {
          const half = Math.atan(h.w / (2 * w.focal)) * DEG, tan = Math.tan(half / DEG);
          const perM = Math.hypot(st.sitA.x - cam.x, st.sitA.y - cam.y) / distM;
          const d = runDof(w.focal, fnum, distM);
          const m = h.s < 0 ? d.near : d.far;
          /* past the hyperfocal distance the far edge is infinite, which is the wedge's
             own end rather than nothing: hiding it there would blink a line off at the
             moment the depth became unbounded */
          const du = Math.min(Number.isFinite(m) ? m * perM : S.reach, S.reach);
          /* THE BAND TURNS ABOUT THE CAMERA, NOT ABOUT ITSELF. The focus plane is
             perpendicular to the camera axis at du along the heading, which is what the
             static renderer draws: its box is du tall with the origin at 50% 100%, so
             50% 100% IS the camera. Here the box is `block-size: 0` (a line, and a line
             that changed height would be a layout property), so that same origin is the
             band's own midpoint — and translating to (cam.x, cam.y − du) and then
             rotating swung the line around its centre instead of carrying it around the
             camera. At the K3b hold, where the camera is turned 35° off plan north, the
             two renderers put a 1px --accent line at full opacity 35px apart.
             So: translate to the camera, turn, and only then step du up the heading. */
          tr = `translate(${px(cam.x * u - S.reach * TAN_MAX * u)}px,${px(cam.y * u)}px)`
            + ` rotate(${dg(cam.r)}deg) translate(0px,${px(-du * u)}px)`
            + ` scaleX(${px(((du * tan) / (S.reach * TAN_MAX)) * 1e4) / 1e4})`;
        } else o = 0;
        break;
      }
      case "wall": {
        const w = st[h.a];
        o = w.o;
        if (o > 0.004)
          tr = `translate(${px(w.x * u - 0.5)}px,${px(w.y * u)}px) rotate(${dg(w.r)}deg)`
            + ` scaleY(${px((w.len / 100) * 1e4) / 1e4})`;
        break;
      }
      case "wallb": {
        const w = st[h.a];
        o = w.o;
        if (o > 0.004)
          tr = `translate(${px(w.x * u)}px,${px(w.y * u - 0.5)}px)`
            + ` scaleX(${px((w.len / 100) * 1e4) / 1e4})`;
        break;
      }
      case "horiz": {
        const w = st[h.a];
        o = w.o;
        if (o > 0.004) tr = `translate(0px,${px(w.y * u - 0.5)}px) scaleX(${px(w.sx * 1e4) / 1e4})`;
        break;
      }
      case "ring": {
        o = st.rings.o;
        const place = T.places[h.i];
        tr = `translate(${px((place[0] - 4) * u)}px,${px((place[1] - 4) * u)}px)`;
        break;
      }
      case "sun": {
        const s = st.sun;
        o = s.o;
        if (o > 0.004) tr = `translate(${px((s.x - 5) * u)}px,${px((s.y - 5) * u)}px)`;
        break;
      }
      case "sweep": {
        o = st.sweep;
        if (o > 0.004)
          tr = `translate(${px((st.sun.x - 100) * u)}px,${px((st.sun.y - 100) * u)}px)`;
        break;
      }
      case "grid": {
        const g = st.grid;
        o = g.o;
        if (o > 0.004)
          tr = `translate(${px(st.cam.x * (1 - g.s) * u)}px,${px(st.cam.y * (1 - g.s) * u)}px)`
            + ` scale(${px(g.s * 1e4) / 1e4})`;
        break;
      }
      case "wash": o = st[h.a]; break;
      case "spill": o = S.mode === "scrub" ? st.spill : 0; break;
      case "mat": o = st[h.a] * (h.m ? st[h.m] : 1); break;
      case "lbl": {
        o = h.a === "band" ? (fnum > 0.1 ? st.band.o : 0) : st[h.a];
        if (o > 0.004) {
          let x, y;
          if (h.fix) { x = h.fix[0]; y = h.fix[1]; }
          else if (h.mid) {
            x = 0; y = 0;
            for (const l of h.mid) { x += st[l].x; y += st[l].y; }
            x /= h.mid.length; y /= h.mid.length;
          } else {
            const b = st[h.u], off = h.off ? st[h.off] : { dx: h.d[0], dy: h.d[1] };
            x = b.x + off.dx; y = b.y + off.dy;
          }
          tr = `translate(${px(x * u)}px,${px(y * u)}px)`;
        }
        break;
      }
      default: break;
    }
    const oo = o > 0.004 ? Math.round(o * 1000) / 1000 : 0;
    /* before the memo: the panel needs this number on every frame, not only on the
       frames this host happens to be written on (trap 25's lesson, one level up) */
    if (h.k === "mat" && oo > matO) matO = oo;
    const want = oo === 0 ? "0|" : oo + "|" + (tr || "");
    if (want === h.last) continue;
    h.last = want;
    /* Two properties, and only these two (§4 rule 5). An invisible host keeps its last
       transform rather than being moved to a parking position, so coming back out of 0
       it is already where it belongs and nothing slides in from anywhere.

       THE NUMBER IS ALWAYS WRITTEN, 1 INCLUDED. This used to clear the inline opacity at
       exactly 1 and let the stylesheet have it, which is only safe for a host whose CSS
       opacity is 1 — and `.egglayer` starts at 0, so the two lanes that reach exactly 1,
       the egg's base and its cast shadow, were cleared to the stylesheet's 0 and have
       never been drawn in the scrub edition at any keyframe in either pin. eB = 1.000
       with a computed opacity of 0 is how it was found; the egg was lit layer by layer
       onto nothing, and at the T7 → K7 boundary the base dipped 0.998 → 0 at the exact
       frame the ending arrives. The memo above (`want === h.last`) is what saves the
       write, so clearing the value bought nothing. */
    h.el.style.opacity = String(oo);
    if (tr !== null) h.el.style.transform = tr;
  }
  S.matO = matO;
}

/* ---- the readout's strips (§4.7) ----------------------------------------
   Each cell is a strip of that cell's values inside a one-line mask, and a change of
   value is a translateY of the strip. Where two consecutive states share a value the
   strip has one entry for both and does not move, which is why the stillness of the
   f-number through scene 03 and scene 05 is visible rather than merely true.

   The row position is a fraction: 2.4 means "two fifths of the way from the third state
   to the fourth", and a strip whose two rows point at the same entry stays put at any
   fraction of it. */
function runRowPos(S, p) {
  const at = S.read.at, from = S.read.from;
  let i = 0;
  for (let k = 1; k < at.length; k++) {
    if (p >= at[k]) { i = k; continue; }
    if (p > from[k]) i = k - 1 + ease2((p - from[k]) / (at[k] - from[k]));
    break;
  }
  return i;
}

function runReadout(S, p) {
  if (!S.read) return;
  const pos = runRowPos(S, p);
  const lo = Math.floor(pos), hi = Math.min(lo + 1, S.read.at.length - 1), f = pos - lo;
  for (const s of S.read.strips) {
    const i = lerp(s.rows[lo], s.rows[hi], f);
    const y = -i * s.step;
    const tr = `translateY(${px(y)}px)`;
    if (tr !== s.last) { s.last = tr; s.inner.style.transform = tr; }
  }
  const d = S.read.disc;
  if (d) {
    const mm = lerp(d.d[lo], d.d[hi], f), o = lerp(d.o[lo], d.o[hi], f);
    const want = `${px(mm)}|${Math.round(o * 1000)}`;
    if (want !== d.last) {
      d.last = want;
      const oo = String(Math.round(o * 1000) / 1000);
      d.el.style.opacity = oo;
      d.el.style.transform = `scale(${px((mm / d.max) * 1e4) / 1e4})`;
      /* the label names the disc, so it is there when the disc is and not at a plan
         keyframe, where the readout prints a lens name and no exposure number at all */
      if (S.read.opening) S.read.opening.style.opacity = oo;
    }
  }
}

/* ---- cues (the mat, the sentences) --------------------------------------
   A photograph and a block of sentences are not on the plan and have no pose: the only
   things that happen to them are develop, shrink to the contact corner, and fade. Their
   windows ride on the element as data-cue, in pin progress, so a photograph that develops
   at the wrong moment can be read off the DOM (§8.4). */
const CONTACT = 0.26, PAD = 0.02;
/* How far either side of p the mat's panel looks for something in the mat. In pin
   progress; about 10px of scroll in either pin. runCues says why it exists. */
const MAT_HOLD = 0.004;

function runCue(spec, p) {
  let o = spec.on ? 1 : 0;
  if (spec.show) o = ease2(clamp01((p - spec.show[0]) / (spec.show[1] - spec.show[0])));
  if (spec.hide) o *= 1 - ease2(clamp01((p - spec.hide[0]) / (spec.hide[1] - spec.hide[0])));
  let x = 0, y = 0, s = 1;
  /* A frame that grows out of the corner ticks of the one before it (§4.5 T4). The growth
     has its own window: it is six times longer than the fade, and driving both off `show`
     is what made the second family frame a see-through copy of itself over the first one
     for 225px. `grow` falls back to `show` for anything that grows and fades together. */
  const g = spec.grow || spec.show;
  if (spec.from && g) {
    const e = ease2(clamp01((p - g[0]) / (g[1] - g[0])));
    x = lerp(spec.from[0], 0, e); y = lerp(spec.from[1], 0, e); s = lerp(spec.from[2], 1, e);
  }
  if (spec.contact) {
    const k = ease2(clamp01((p - spec.contact[0]) / (spec.contact[1] - spec.contact[0])));
    x = lerp(x, PAD, k); y = lerp(y, PAD, k); s = lerp(s, CONTACT, k);
  }
  return { o, x, y, s };
}

function runCues(S, p) {
  /* runWrite has already put the egg's layers in S.matO. `moves` is true for exactly the
     photographs stacked in the mat, so these are the rest of the mat's contents. Read
     before the memo, for the same reason the egg's are.

     EACH PHOTOGRAPH IS READ OVER A SMALL NEIGHBOURHOOD OF p, NOT AT p. At T6's 0.12 one
     frame's `hide` ends exactly where the next frame's `show` begins — deliberately, so
     that one is replaced by the other rather than crossfaded — and at that single point
     both are zero. Taken at p alone the panel therefore blinked off and on again across
     about 5px of scroll, which is the dip dark-and-type §3.5 forbids and trap 21's shape
     exactly: a zero that is a point, not a void. MAT_HOLD is about 10px of this pin, so a
     crossover never empties the mat and the three real voids — pack and leave, the walk
     to the path, the bag opening — still do. runCue is a pure function of its spec and p,
     so this stays a function of scroll position and costs two multiplies per frame. */
  let matO = S.matO, lift = null, liftS = Infinity, shown = 0;
  for (const c of S.cues) {
    const v = runCue(c.spec, p);
    if (c.moves) {
      const held = Math.max(v.o, runCue(c.spec, p - MAT_HOLD).o, runCue(c.spec, p + MAT_HOLD).o);
      if (held > matO) matO = held;
      /* AND WHICH OF THE TWO PAINTS ON TOP, WHICH IS THE SMALLER OF THEM. The pair is the
         claim in scenes 02, 03 and 05, and absolutely positioned siblings paint in
         document order, so the later frame covered the earlier one entirely (trap 31).
         The declaration that fixed it keyed off the `contact:` window, which is static
         while the roles are not: at T4 the frame that will become the contact is the
         full-size departing one for the first two fifths of that window, and raising it
         there hid the arriving frame completely for 89px of scroll (trap 34). So the
         raise is taken from the scale this function has already computed. Smaller above
         larger is §4.8's "earlier above later" at every hold, and through a crossover it
         is the only order in which neither frame can be wholly hidden: only the smaller
         one can be contained in the other. */
      if (v.o > 0) { shown++; if (v.s < liftS) { liftS = v.s; lift = c.el; } }
    }
    const want = `${Math.round(v.o * 1000)}|${px(v.x * 1e4)}|${px(v.y * 1e4)}|${px(v.s * 1e4)}`;
    if (want === c.last) continue;
    c.last = want;
    c.el.style.opacity = String(Math.round(v.o * 1000) / 1000);
    if (c.ticks) {
      const k = lerp(0.6, 1, c.spec.show
        ? ease2(clamp01((p - c.spec.show[0]) / (c.spec.show[1] - c.spec.show[0]))) : 1);
      for (const t of c.ticks) t.el.style.transform = `rotate(${t.r}deg) scale(${px(k * 1e4) / 1e4})`;
    }
    if (c.moves)
      c.el.style.transform = `translate(${px(v.x * 1e4) / 100}%,${px(v.y * 1e4) / 100}%)`
        + ` scale(${px(v.s * 1e4) / 1e4})`;
  }
  /* One class, moved rather than written per frame: with one frame in the mat there is no
     "the smaller of the two" and nothing to raise, so the class is off and the stack is
     document order, exactly as it is at the five single frames. */
  if (shown < 2) lift = null;
  if (lift !== S.matLift) {
    if (S.matLift) S.matLift.classList.remove("is-above");
    if (lift) lift.classList.add("is-above");
    S.matLift = lift;
  }
  /* the index: the current scene at --ink, the rest at --ink-faint */
  if (S.idx) {
    let on = 0;
    for (let i = 1; i < S.idx.at.length; i++) if (p >= S.idx.at[i]) on = i;
    if (on !== S.idx.on) {
      S.idx.on = on;
      S.idx.items.forEach((li, i) => li.classList.toggle("is-on", i === on));
    }
  }
  /* the kicker rises once, at p ≥ 0.95 of pin B (§4.6) */
  if (S.kicker && p >= 0.95) { S.kicker.classList.add("is-in"); S.kicker = null; }

  /* The mat's panel: as present as its contents, and nothing when they are nothing. The
     number is always written, 1 included — trap 25 — because .mat__panel's stylesheet
     opacity is 0 and handing the lane back to CSS at exactly 1 would blank it. */
  if (S.matPanel) {
    const o = String(Math.round(clamp01(matO) * 1000) / 1000);
    if (o !== S.matLast) { S.matLast = o; S.matPanel.style.opacity = o; }
  }
}

/* ---- one pin -------------------------------------------------------------- */
function runStage(el, T, mode, root) {
  const pin = el.dataset.pin;
  const plan = el.querySelector("[data-plan]");
  const S = {
    el, pin, plan, T, mode, hosts: [], cues: [], u: 0, reach: T.reach,
    p: 0, target: 0, fnum: 0, freeze: null, tween: null,
    track: el.closest(".run__pin"),
    matPanel: el.querySelector("[data-matpanel]"),
    matO: 0, matLast: "", matLift: null,
    slots: [],
  };

  /* the plan's own hosts, from the draw list, plus the words already in the markup */
  const eggs = el.querySelector("[data-egg]");
  let egg1 = null, egg2 = null;
  if (eggs) {
    egg1 = document.createElement("div");
    egg1.className = "egg egg--live";
    egg2 = document.createElement("div");
    egg2.className = "egg egg--live";
    eggs.append(egg1, egg2);
  }
  /* The words over the plan are already in the markup, because they are locale text and
     no word of any kind goes inside an SVG (CONTRACT rule 1). Collected BEFORE the draw
     list is built — runHost stamps data-k on everything it makes, so a query afterwards
     would find every host a second time — and re-appended afterwards, so they sit on top
     of the drawing the way the static plans draw them last. */
  const words = [...plan.querySelectorAll(".plan__lbl[data-k]")];
  for (const row of T.hosts) {
    const k = row[0];
    const into = k === "mat" ? ((row[3] && row[3].e === 2) ? egg2 : egg1)
      : k === "spill" ? el : plan;
    if (!into) continue;
    S.hosts.push(runHost(T, row, into));
  }
  for (const w of words) {
    const h = { el: w, k: w.dataset.k, a: w.dataset.a, u: w.dataset.u, off: w.dataset.off };
    if (w.dataset.fix) h.fix = w.dataset.fix.split(",").map(Number);
    if (w.dataset.mid) h.mid = w.dataset.mid.split(",");
    if (w.dataset.d) h.d = w.dataset.d.split(",").map(Number);
    S.hosts.push(h);
    plan.appendChild(w);
  }

  /* the readout */
  const read = el.querySelector(".stage__readout");
  if (read) {
    S.read = {
      at: read.dataset.at.split(",").map(Number),
      from: read.dataset.from.split(",").map(Number),
      strips: [...read.querySelectorAll(".strip")].map((s) => ({
        el: s, inner: s.firstElementChild,
        rows: s.dataset.rows.split(",").map(Number), step: 0, last: "",
      })),
    };
    S.read.opening = el.querySelector(".stage__opening");
    const disc = read.querySelector(".disc--live");
    if (disc) {
      const d = disc.dataset.d.split(",").map(Number);
      S.read.disc = { el: disc, d, o: disc.dataset.o.split(",").map(Number),
        max: Math.max.apply(null, d) || 1, last: "" };
      disc.style.setProperty("--d", S.read.disc.max + "px");
    }
    /* §4.5 T3's SECOND READOUT ROW, and the one thing that claims it. The build emits it
       with its own fade window and `opacity: 0` in scene.css, and nothing read that
       window: runMove claims `[data-cue][data-pin]` from OUTSIDE the stage, and this row
       is inside the stage and carries no data-pin, so it sat at zero at every scroll
       position in every pin. What that cost is not a missing flourish. The mat at K3b
       holds the groom frame at 118mm f/5.6 with the ceremony frame shrunk to the 26%
       contact beside it, and the only numbers on screen were the ceremony frame's —
       while the section's own lead sentence says the numbers beside a photograph were
       read from that file. The row belongs to the readout, so it is claimed here beside
       it rather than in runMove, which is about nodes that MOVE. */
    const sec = el.querySelector(".readout--second");
    if (sec) S.cues.push(cueOf(sec, false));
  }

  /* the holds that fire (§4.6), with the progress at which each begins — and, for a hold
     whose light the fire owns outright, how far back up the track its fade has to be done.
     NOT A TYPED CONSTANT. It is read off the incoming transition's own window table: the
     latest window that finishes at the keyframe is the last thing the scroll itself brings
     in (at K7 that is the egg's base and shadow side, T7's [0.88, 1]), and the light must
     not outlive the shape it lit. At K7 it works out at 0.12 × 0.15 = 0.018 of pin B,
     about 42px at a 900-tall window, which is also just inside the 0.0225 at which the rim
     flash starts travelling back to the bag. Move a window and this moves with it. */
  S.holds = [];
  for (const seg of T.segments[pin]) {
    if (!(seg.from === seg.to && FIRE[seg.from])) continue;
    const into = T.segments[pin].find((s) => s.id && Math.abs(s.b - seg.a) < 1e-9);
    let last = 0;
    for (const w of Object.values((into && T.windows[into.id]) || {}))
      if (w[1] > w[0] && w[1] >= 1 && w[0] > last) last = w[0];
    S.holds.push({ a: seg.a, kf: seg.from, kind: FIRE[seg.from],
      lead: into ? (1 - last) * (into.b - into.a) : 0 });
  }

  /* the index */
  const idx = el.querySelector(".stage__index");
  if (idx) S.idx = { at: idx.dataset.at.split(",").map(Number), on: -1,
    items: [...idx.querySelectorAll("[data-sc]")] };

  return S;
}

/* The corner ticks, which are the one cue that is neither a photograph nor a sentence:
   four marks that scale in from 0.6 about their own corners as a pair is introduced
   (§4.5 T4). Each keeps the rotation the build gave it; only the scale is written. */
function tickCue(el) {
  const c = cueOf(el, false);
  c.ticks = [...el.children].map((i) => ({
    el: i, r: (/rotate\(([-\d.]+)deg\)/.exec(i.style.transform) || [0, 0])[1],
  }));
  return c;
}

/* A cue, parsed off the element the build stamped it on. `moves` is false for a block of
   sentences: it only fades. */
function cueOf(el, moves) {
  const spec = {};
  for (const part of (el.dataset.cue || "").split(/\s+/)) {
    if (part === "on") { spec.on = true; continue; }
    const [name, nums] = part.split(":");
    if (name && nums) spec[name] = nums.split(",").map(Number);
  }
  if (el.dataset.from) spec.from = el.dataset.from.split(",").map(Number);
  return { el, spec, moves, last: "" };
}

/* ---- measuring ------------------------------------------------------------
   Everything the stage needs from layout is taken here and nowhere else: one unit in
   pixels, and how tall one line of a readout strip is. Per frame nothing is read back
   from the DOM at all, which is what keeps the scroll handler off the layout path. */
/* How wide a plan may be in this stage: its own cell's width, and the height that cell
   can give it, since it is 6:5 and a plan sized by width alone overflows a short window.
   Six columns of a 1600px grid are about 700px across, and at 1440 × 700 the stage's
   middle row has about 500px to give — 583px of plan in a 500px row would cut the bottom
   of the floor off, and §8.4 checks that window. */
function runPlanCap(S) {
  const cell = S.plan.parentElement;
  /* Step mode: the plan is 42svh tall and full width up to that (§4.8), so the height
     is the cap. Scrub mode: whatever its own row has left after the note under it. */
  if (S.mode === "step") return Math.min(cell.clientWidth, innerHeight * 0.42 * 1.2);
  /* Scrub mode: whatever its own row has. The legend that used to sit under the plan and
     be subtracted here is gone — it is printed once in the section's lead now — so the
     plan has the whole cell, and both pins gain the same height because runSize gives
     every plan the smallest size any of them may have (trap 22). */
  const avail = cell.clientHeight - 8;
  return Math.min(cell.clientWidth, avail > 80 ? avail * 1.2 : Infinity);
}

/* Every pin's plan is the same size, which is the smallest any of them may be. The three
   battery flashes at K7 land on the floor positions the three studio strobes stood on at
   K1, and that is the ending of the whole section (§4.4, §8.4): two plans at different
   sizes would put "the same three places" in two different places on screen. It is one
   line here and it cannot come undone by a layout change in one pin only. */
function runSize(stages) {
  /* All the keyframes' text blocks are stacked in one cell, so the cell reserves the
     tallest of them or the readout under it would move as the text changed (§3.1). The
     tallest in EITHER pin, for the same reason the plans share a size: the row below the
     plan decides how much height the plan has, and two pins with different text cells
     would have two different plans. They are absolutely positioned at inline-size 100%,
     which is enough for each to report its own content height. */
  for (const S of stages) for (const slot of S.slots) {
    slot.style.minBlockSize = "";
    let h = 0;
    for (const c of slot.children) h = Math.max(h, c.offsetHeight);
    slot.style.minBlockSize = h + "px";
  }
  let tall = 0;
  for (const S of stages) {
    const text = S.el.querySelector("[data-text]");
    if (!text) continue;
    text.style.minBlockSize = "";
    for (const b of text.children) tall = Math.max(tall, b.offsetHeight);
  }
  for (const S of stages) {
    const text = S.el.querySelector("[data-text]");
    if (text && tall) text.style.minBlockSize = tall + "px";
  }
  let w = Infinity;
  for (const S of stages) w = Math.min(w, runPlanCap(S));
  if (!Number.isFinite(w) || w < 120) return;
  for (const S of stages) S.plan.style.setProperty("--plan-w", Math.round(w) + "px");
}

function runMeasure(S) {
  const w = S.plan.clientWidth;
  if (!w) return false;
  S.u = w / 120;
  S.plan.style.setProperty("--u", S.u + "px");
  /* The same unit measured down the plan. In the static plans the two are different
     percentages of different edges (scene.css, .plan); here they are one number, and
     writing it keeps the floor's two gradient pitches on the same px length instead of
     letting the vertical one fall back to a percentage of the plan's own height. */
  S.plan.style.setProperty("--uy", S.u + "px");

  /* A strip is exactly one entry tall, and the entry's height is the step it translates
     by. It cannot be `1lh` in CSS: the strip inherits the readout's line-height while its
     entries carry their own type size, so the focal length's entries are 29px and the
     label cells' are 19px, and a strip sized to its own lh showed two values at once. */
  if (S.read) for (const s of S.read.strips) {
    const first = s.inner.firstElementChild;
    s.step = first ? first.getBoundingClientRect().height : 0;
    if (s.step) s.el.style.blockSize = s.step + "px";
    s.last = "";
  }
  for (const h of S.hosts) h.last = "";
  for (const c of S.cues) c.last = "";
  if (S.read && S.read.disc) S.read.disc.last = "";
  return true;
}

/* ---- the follower (§4.2) --------------------------------------------------
   Target progress is read from the track; rendered progress chases it, each frame, by
   `1 − exp(−dt / 120ms)`. A mouse wheel delivers scroll in steps of about 100px, and
   without this every step is a visible jump in every actor at once; with it a step
   becomes about a third of a second of eased motion. Trackpads and touch are already
   continuous and the follower is close to invisible on them.

   The page's own scroll position is never written. No snapping, no scroll-jacking. */
function runFollow(S, dt, now) {
  if (S.freeze !== null) { S.p = S.freeze; return false; }
  if (S.tween) {
    const t = clamp01((now - S.tween.t0) / 900);
    S.p = lerp(S.tween.from, S.tween.to, ease2(t));
    if (t < 1) return true;
    S.tween = null;
    return false;
  }
  if (S.mode === "scrub") {
    const r = S.track.getBoundingClientRect();
    const span = r.height - innerHeight;
    S.target = span > 0 ? clamp01(-r.top / span) : (r.top < 0 ? 1 : 0);
  }
  const d = S.target - S.p;
  if (Math.abs(d) < 0.0001) { S.p = S.target; return false; }
  S.p += d * (1 - Math.exp(-dt / 120));
  return true;
}

/* ---- step mode (§4.8) -----------------------------------------------------
   Motion allowed, scrub gate not met. Same pose table, same function, no scroll
   coupling: an observer on the cards names a keyframe, and the runtime tweens p to that
   keyframe's hold over 900ms, running the whole transition between them — pack and leave
   included. Because nothing is tied to a scroll position, a mobile address bar appearing
   or disappearing cannot desync it. */
function runSteps(S) {
  const holds = {};
  for (const s of S.T.segments[S.pin]) if (s.from === s.to) holds[s.from] = (s.a + s.b) / 2;
  const cards = [...S.track.querySelectorAll(".kf[data-kf]")]
    .filter((c) => holds[c.dataset.kf] !== undefined);
  if (!cards.length) return;
  S.p = S.target = holds[cards[0].dataset.kf];
  const io = new IntersectionObserver((entries) => {
    for (const en of entries) {
      if (!en.isIntersecting) continue;
      const to = holds[en.target.dataset.kf];
      if (to === undefined || to === S.target) continue;
      S.target = to;
      S.tween = { from: S.p, to, t0: performance.now() };
      onScroll();
    }
  }, { rootMargin: "-45% 0px -45% 0px", threshold: 0 });
  for (const c of cards) io.observe(c);
}

/* ---- the debug hook (§8.4) ------------------------------------------------
   `?run=A:0.62` freezes pin A's rendered progress at 0.62 and leaves it there, which is
   how everything else in this section is verified: trap 1 says a screenshot of a scrubbed
   stage taken mid-transition looks broken and is not, so the check is to set an exact
   value and read the computed transforms off the DOM. Several pins at once:
   `?run=A:0.62,B:0.3`. `?run=1` freezes nothing and only exposes the inspector.

   window.jjRun exists only when ?run= is in the URL, so an ordinary visit has no global.
   It carries set(pin, p), which re-renders without touching the scroll position, and
   state(pin), which returns the lane map poseAt produced for the frame on screen — the
   numbers §8.4 compares between K1 and K7. */
function runDebug(stages, T) {
  const m = /[?&]run=([^&]*)/.exec(location.search);
  if (!m) return;
  const want = {};
  for (const part of decodeURIComponent(m[1]).split(",")) {
    const bits = part.split(":");
    if (bits.length === 2 && bits[0]) want[bits[0].toUpperCase()] = Number(bits[1]);
  }
  for (const S of stages) if (want[S.pin] !== undefined) S.freeze = clamp01(want[S.pin]);
  window.jjRun = {
    table: T,
    pins: stages.map((S) => S.pin),
    set(pin, p) {
      const S = stages.find((x) => x.pin === pin);
      if (!S) throw new Error("no pin " + pin);
      S.freeze = clamp01(p);
      S.p = S.freeze;
      /* no fire: set() is the verification hook, and a 240ms time-based pulse on top of
         a frozen frame would make every reading depend on when it was taken */
      S.last = S.p;
      S.fire = null;
      runFrame(S, 0, performance.now());
      return S.p;
    },
    free(pin) {
      const S = stages.find((x) => x.pin === pin);
      if (S) S.freeze = null;
      onScroll();
    },
    state(pin, p) {
      const S = stages.find((x) => x.pin === pin);
      if (!S) throw new Error("no pin " + pin);
      return poseAt(T, pin, p === undefined ? S.p : p);
    },
    at(pin) {
      const S = stages.find((x) => x.pin === pin);
      return S ? { p: S.p, target: S.target, u: S.u, mode: S.mode } : null;
    },
  };
}

/* ---- wiring ---------------------------------------------------------------- */
function wireRun() {
  const root = document.querySelector(".run[data-run-table]");
  if (!root || reduced()) return;
  const url = root.dataset.runTable;
  /* Trap 15 the other way round: if this does not load, the plates edition is already on
     the page and correct, so there is nothing to fall back to — but silence would hide a
     broken deploy, so it is said out loud. The build refuses to write a page that does
     not name this file. */
  fetch(url, { credentials: "same-origin" })
    .then((r) => (r.ok ? r.json() : Promise.reject(new Error("HTTP " + r.status))))
    .then((raw) => startRun(root, runExpand(raw)))
    .catch((e) => console.error("the run: " + url + " did not load,"
      + " so #light stays in the plates edition", e));
}

function startRun(root, T) {
  const mode = mqFine.matches ? "scrub" : "step";
  const els = [...root.querySelectorAll(".stage[data-pin]")];
  if (!els.length) return;
  const stages = els.map((el) => runStage(el, T, mode, root));
  const cls = mode === "scrub" ? "run--scrub" : "run--step";

  /* The class comes before the first frame because the first frame needs a measurement,
     and a hidden stage has no width. If anything below throws, it goes back off and the
     plates edition is exactly what it was (§6.1). */
  for (const S of stages) S.el.hidden = false;
  root.classList.add(cls);
  try {
    runSize(stages);
    for (const S of stages) {
      S.fnum = T.fnum[T.pins[S.pin].kfs[0]] || 0;
      if (!runMeasure(S)) throw new Error("the stage measured 0 wide");
      if (mode === "step") runSteps(S);
      runFrame(S, 0, performance.now());
    }
  } catch (e) {
    root.classList.remove(cls);
    for (const S of stages) S.el.hidden = true;
    console.error("the run did not start; #light stays in the plates edition", e);
    return;
  }

  /* Now the photographs and the sentences move out of the plates into the stage. After
     the first frame on purpose: until this point nothing has been taken out of the
     document, so a failure above leaves the page whole. */
  for (const S of stages) if (mode === "scrub") runMove(S);
  runSize(stages);
  for (const S of stages) { runMeasure(S); runFrame(S, 0, performance.now()); }

  /* The kicker rises once, at p ≥ 0.95 of the last pin (§4.6). It is in normal flow under
     the two tracks, so wireReveals would raise it anyway as it scrolls in; doing it here
     means it is already up when the stage releases onto it. */
  const kicker = root.querySelector("[data-run-kicker]");
  if (kicker) stages[stages.length - 1].kicker = kicker;

  runDebug(stages, T);

  /* will-change on a pin's actors only while that pin is on screen (§3.2), and off again
     afterwards: a hundred promoted layers that nobody is looking at cost memory on every
     other section of the page. */
  const io = new IntersectionObserver((entries) => {
    for (const en of entries) {
      const S = stages.find((x) => x.track === en.target);
      if (S) S.el.classList.toggle("is-live", en.isIntersecting);
    }
  }, { rootMargin: "20% 0px 20% 0px" });
  for (const S of stages) io.observe(S.track);

  let last = performance.now();
  scrubbers.push((now) => {
    const t = now || performance.now();
    const dt = Math.min(64, t - last);
    last = t;
    let again = false;
    for (const S of stages) {
      if (runFollow(S, dt, t)) again = true;
      if (runFrame(S, dt, t)) again = true;
    }
    return again;
  });
  const remeasure = () => {
    runSize(stages);
    for (const S of stages) { runMeasure(S); runFrame(S, 0, performance.now()); }
  };
  addEventListener("resize", remeasure);
  runRemeasure.push(remeasure);
}

/* ---- fire (§4.6) ----------------------------------------------------------
   Three small things are not scrubbed, because they are events and not positions. This
   is the first of them: on entering a lit hold going forward, the strobe or flash pools
   come up in time rather than with the scroll. It runs once per entry, never on the way
   back, and it ends in the state the scrub would show anyway — every value below is the
   pose table's own, scaled.

   K1 and K2 are a pulse: the pools go to 100% and settle to their drawn strength over
   240ms, which is what a strobe firing looks like from above. Continuous-light pools do
   not pulse, and that difference between a flash and a light that is simply on is shown
   without a word.

   K7 is NOT a pulse. dark-and-type.md §3.5 replaces it with one monotonic rise — key to
   its drawn strength, fill 180ms later, rim after that, no overshoot and no dip —
   because three full flashes in 0.54s over a stage-wide spill on a dark page is too
   close to the flash threshold. §4.5's T7 is explicit that no pool arrives with the
   lights ("a flash has no modelling lamp, and that difference from scene 01 is shown by
   its absence"), so the rise is held back here rather than being given to the scroll.

   The spill pulses once per pin, at K1 only (dark-and-type §3.4): the one moment on the
   site where light leaves its frame.

   AND THE WAY BACK OUT, WHICH IS THE SAME MECHANISM. §4.6's "never on the way back" is
   about the FLASH: a strobe does not re-fire because you scrolled up. It is not a licence
   to extinguish ten drawn quantities in one frame, and that is what K7 did. The fire owns
   K7's rise because T7's pool windows are steps at [1, 1] (trap 21) — so on the way down
   the scrub draws no rise at all, and on the way UP it drops the three pools, the lit
   crescent, the spill and five egg layers from their drawn strength to zero in the single
   frame that leaves the hold. The closing argument — three battery flashes restoring
   exactly the K1 light — went out like a blown bulb.
   Nothing position-based can fix that without putting a rise back on the forward scroll,
   which is the dip trap 21 closed. So the exit is an event too, and the same mechanism
   owns both ends: entering the hold forwards fires, leaving it backwards fades.

   THE FADE IS ONE SCALAR, NOT THREE. The rise is staggered because three flashes fire in
   sequence; the fall is the light leaving, and what the ending claims is the RATIO of the
   three pools (0.9 / 0.35 / 0.6, K1's own numbers). One multiplier keeps that ratio true
   at every moment of the fade; three staggered ones would break it on the way out.

   IT ENDS IN TIME OR IN DISTANCE, WHICHEVER IS DARKER. Time alone leaves light hanging
   over a drawing that a fast flick has already carried back to the lawn. Distance alone
   never expires, so a visitor who stops just below the hold keeps the pools for good and
   a later re-entry has to argue with them. `Math.min` of the two is non-increasing in
   both, so there is no dip either way: the scroll takes it when the scroll is moving, the
   clock takes it when the scroll has stopped. The distance is `lead`, measured off the
   window table below. */
const FIRE = { K1: "pulse", K2: "pulse", K7: "rise" };
const FIRE_MS = 240, FIRE_STAGGER = 180;
/* As long as the rise takes end to end — key, then fill 180ms later, then rim. */
const FALL_MS = FIRE_MS + 2 * FIRE_STAGGER;
/* The lanes the fire owns at K7, which are exactly the lanes T7 steps at [1, 1]: no
   window gives them a width, so nothing else can fade them. The egg's base and shadow
   side are NOT here — T7 ramps those with the scroll already, and the fade is sized so
   the light goes out before the shape it lit begins to. */
const ENDING = ["pk1", "pk2", "pk3", "litA", "spill", "eT", "eC", "eK", "eF", "eR"];
/* A rise that interrupts a fade starts at the level the fade had reached, not at zero:
   reverse back into the hold inside FALL_MS and restarting the stagger from 0 would be a
   dip of exactly that much. `floor` is 0 for every rise that is not an interruption, and
   then this is the shipped curve to the bit. */
const liftFrom = (floor) => (t) => Math.max(ease2(t), floor);

function runFire(S, st, now) {
  const f = S.fire;
  if (!f) return false;
  const e = now - f.t0;
  if (f.kind === "pulse") {
    if (e >= FIRE_MS) { S.fire = null; return false; }
    const k = 1 - ease2(e / FIRE_MS);
    for (const lane of ["pk1", "pk2", "pk3"])
      if (st[lane] > 0.004) st[lane] += (1 - st[lane]) * k;
    if (st.litA > 0.004) st.litA += (1 - st.litA) * k;
    if (f.kf === "K1") st.spill += (0.16 - st.spill) * k;
    return true;
  }
  if (f.kind === "fall") {
    /* The lanes are at K6's zero here — the step handed them over the moment the hold was
       left — so the fade writes the hold's own values down, it does not scale what the
       scrub drew. `lvl` is kept for a rise that interrupts this. */
    const end = S.T.poses[f.kf];
    /* AND THE CLOCK DOES NOT RUN WHILE THE READER IS COMING BACK. The two terms below
       answer different questions — the clock asks how long since the light left, the
       distance asks how far from the hold the drawing is — and on a reversal INSIDE the
       600ms they disagree about direction: the distance recovers while the clock goes on
       draining, so `min` follows the clock and the pools dim as the reader scrolls back
       DOWN toward the hold. Measured at 60fps: pin B's p rose 0.91946 → 0.91968 while pk1
       fell 0.882 → 0.128. It self-corrects at the hold, because the rise takes the level
       the fade had reached as its floor, but until then the light is moving the opposite
       way from the scroll. So the clock is paused for exactly the frames that are coming
       back, which leaves `min` non-decreasing while the reader approaches and bit-for-bit
       what it was on every frame that is not: scrolling away and standing still both
       advance it, so "distance alone never expires" still holds — the clock is only ever
       held by motion toward the hold, and that motion ends at the hold. */
    if (S.p > f.pLast) f.t0 += now - f.tLast;
    f.tLast = now; f.pLast = S.p;
    const m = Math.min(1 - ease2(clamp01((now - f.t0) / FALL_MS)),
      ease2(clamp01((S.p - (f.a - f.lead)) / f.lead)));
    f.lvl = m;
    if (m <= 0) { S.fire = null; return false; }
    const from = f.from || end;
    for (const lane of ENDING) st[lane] = from[lane] * m;
    return true;
  }
  let running = false;
  const up = liftFrom(f.floor || 0);
  ["pk1", "pk2", "pk3"].forEach((lane, i) => {
    const t = clamp01((e - i * FIRE_STAGGER) / FIRE_MS);
    if (t < 1) running = true;
    st[lane] *= up(t);
  });
  const key = clamp01(e / FIRE_MS), fill = clamp01((e - FIRE_STAGGER) / FIRE_MS);
  const rim = clamp01((e - 2 * FIRE_STAGGER) / FIRE_MS);
  st.litA *= up(key);
  /* the egg is lit layer by layer by the same three numbers that light the plan */
  st.eT *= up(key); st.eC *= up(key); st.eK *= up(key);
  st.eF *= up(fill); st.eR *= up(rim);
  st.spill *= up(key);
  /* Publish BOTH the level and the actual per-lane values. A scalar cannot describe this
     state: the rise is staggered, so mid-rise the lanes are nowhere near the finished
     ratio, and a fall that writes the ratio would snap them to it. Measured before this
     was recorded per lane: reversing two frames after the hold sent pk3 from 0 to 0.566
     in one frame — the rim light arriving *because* the reader scrolled away. */
  f.lvl = up(key);
  f.shown = {};
  for (const lane of ENDING) f.shown[lane] = st[lane];
  if (!running) S.fire = null;
  return running;
}

/* One frame of one pin: the pose function, then the fire, then the writer, then the
   three things that are not poses. Returns true while something is still in motion that
   the scroll is not driving, so the loop knows not to go back to sleep. */
function runFrame(S, dt, now) {
  const p = S.p;
  const seg = runSeg(S, p);
  S.fnum = seg.fnum;
  S.bandDist = seg.dist;
  if (S.last !== undefined && p > S.last)
    for (const h of S.holds) if (S.last < h.a && p >= h.a)
      S.fire = { kind: h.kind, kf: h.kf, t0: now,
        floor: S.fire && S.fire.kind === "fall" ? S.fire.lvl : 0 };
  /* and the way back out of a hold whose light the fire owns: see runFire */
  if (S.last !== undefined && p < S.last)
    for (const h of S.holds) if (h.kind === "rise" && h.lead > 0 && S.last >= h.a && p < h.a)
      /* `cap` is this side's `floor`: the fall starts from the level the rise had
         actually reached, not from full. Hard-coding 1 here meant that nudging past the
         hold and coming straight back made all ten lanes jump to full on a frame where
         the reader was scrolling AWAY — the ending coming on like a bulb instead of
         going out like one. A strobe does not fire because you scrolled up. */
      S.fire = { kind: "fall", kf: h.kf, t0: now, a: h.a, lead: h.lead, lvl: 1,
        from: S.fire && S.fire.kind === "rise" ? S.fire.shown : null,
        tLast: now, pLast: p };
  S.last = p;
  const st = poseAt(S.T, S.pin, p);
  const burning = runFire(S, st, now);
  runWrite(S, st, p);
  runReadout(S, p);
  runCues(S, p);
  return burning;
}

/* The two numbers the band of sharpness needs that are not drawn positions: the
   f-number of the file the keyframe shows, and the assumed subject distance. Both belong
   to a keyframe, not to a frame of animation, so where only one end of a segment has
   them they are held rather than interpolated.

   That rule is the whole of this function and it is not tidiness. Interpolated from a
   plan keyframe's zero, the f-number passes through every value between 0 and 5 during
   pack and leave, and depth of field goes as the square of the focal length over the
   f-number: the far edge of the band swept 364px in one 0.5% step of the pin and then
   blinked out as the depth became infinite. §4.5 says of that moment only "the sharp
   band fades in across the whole wedge" — a fade, at the geometry it ends at. */
function runSeg(S, p) {
  const segs = S.T.segments[S.pin];
  let s = segs[segs.length - 1];
  for (const x of segs) if (p < x.b) { s = x; break; }
  const t = ease2(clamp01((clamp01(p) - s.a) / (s.b - s.a)));
  const hold = (a, b) => (a > 0 && b > 0 ? lerp(a, b, t) : (a > 0 ? a : b));
  return {
    fnum: hold(S.T.fnum[s.from] || 0, S.T.fnum[s.to] || 0),
    dist: hold(S.T.poses[s.from].band.dist, S.T.poses[s.to].band.dist),
  };
}

/* Scrub mode's one structural change: the photographs and the sentences leave the plates
   and are stacked in the stage's mat and text cells (§6.1). */
function runMove(S) {
  const mat = S.el.querySelector("[data-mat]"), text = S.el.querySelector("[data-text]");
  if (!mat || !text) return;

  /* A plate whose photographs carry their own call — scene 03, where the two frames are
     34 seconds apart and each has its own sentence — keeps those sentences, but not in
     the mat: the mat is a fixed 3:2 box with hidden overflow and a caption inside it
     would be clipped. They go into a slot in that plate's own text block, between the
     tag and the why, where the call belongs in every other scene (§3.1). The slot is in
     flow so the why sits under it, and it reserves the taller sentence's height
     (runSize), so the two are stacked inside a box that does not move.

     Each call carries its OWN cue, stamped on it by the build. It used to be given its
     photograph's, and the frames of a pair are meant to overlap — so the two sentences
     overlapped with them, both legible for 206px of scroll, 78px of text through 39px of
     text. stage.mjs CALL_CUES has the windows and the argument: the first leaves, then
     the second arrives. */
  for (const plate of S.track.querySelectorAll(".kf")) {
    const block = plate.querySelector(".kf__text");
    const calls = [...plate.querySelectorAll(".kf__ph .kf__call")];
    if (!block || !calls.length) continue;
    const slot = document.createElement("div");
    slot.className = "kf__callslot";
    for (const call of calls) {
      slot.appendChild(call);
      S.cues.push(cueOf(call, false));
    }
    block.insertBefore(slot, block.querySelector(".kf__why"));
    S.slots.push(slot);
  }

  for (const node of [...S.track.querySelectorAll(`[data-cue][data-pin="${S.pin}"]`)]) {
    /* The ticks ride inside their photograph, so by the time this loop reaches them the
       figure above has already carried them into the stage. They are claimed before the
       moved-already guard, not after it. */
    if (node.classList.contains("ticks")) { S.cues.push(tickCue(node)); continue; }
    if (node.closest(".stage")) continue;
    const isPh = node.classList.contains("kf__ph");
    /* A CLONE STAYS BEHIND. §6.1 makes the plates edition the accessible copy in every
       mode, and this loop is what used to break that promise: the originals came out of
       the articles into a stage that is a drawing, and the articles that were left were
       clipped out of the accessibility tree with them — in the scrub edition, which is
       what most desktop visitors get, every sentence and every photograph of #light was
       unreachable. The clone takes the original's place in its own article, so the five
       articles still read in order; the runtime drives the original, which keeps the
       develop observer, the cues and the `is-developed` class it was given at boot.
       It costs no page weight: the duplicate exists only in the scrub edition's DOM, and
       a cloned photograph is the same lazy <img> at the same URL, never in view. */
    node.parentNode.insertBefore(node.cloneNode(true), node);
    (isPh ? mat : text).appendChild(node);
    S.cues.push(cueOf(node, isPh));
  }

  /* The three cells that now hold the articles' own nodes are a second copy of what the
     plates hold, so they leave the accessibility tree — the readout with them, because
     every text block prints its own capture line (§4.7) and the strips are the same
     numbers again, every state of them at once. The index does not: its links and its
     skip link are visible and focusable. The plan does not either: it is one labelled
     image (renderStage). Set here and not in the markup because this is the only edition
     where any of it is a duplicate, and nothing is hidden unless JS is running. */
  for (const sel of ["[data-mat]", ".stage__read", "[data-text]"]) {
    const el = S.el.querySelector(sel);
    if (el) el.setAttribute("aria-hidden", "true");
  }
  /* The clipped plates keep their content reachable, which means their own scene skip
     links are reachable too — and a link nobody can see must not take focus. The stage
     carries the skip link for this edition. */
  for (const a of S.track.querySelectorAll(".run__plates a")) a.tabIndex = -1;
}

/* ---- controls ------------------------------------------------------------ */
function wireMotionToggle() {
  const btn = document.querySelector("[data-motion-toggle]");
  if (!btn) return;
  const sync = () => {
    const on = html.dataset.motion === "reduce";
    btn.setAttribute("aria-pressed", String(on));
  };
  sync();
  btn.addEventListener("click", () => {
    const on = html.dataset.motion === "reduce";
    if (on) delete html.dataset.motion; else html.dataset.motion = "reduce";
    try { localStorage.setItem("jj-motion", on ? "" : "reduce"); } catch {}
    sync();
    location.reload(); // teardown and rebuild is cleaner than unwinding every scrubber
  });
}

/* The language toggle is a plain link that carries the current section, so a visitor who
   switches language lands where they were rather than back at the top. */
function wireLangSwitch() {
  const a = document.querySelector("[data-lang-switch]");
  if (!a) return;
  const update = () => { a.href = a.pathname + location.hash; };
  update();
  addEventListener("hashchange", update);
  a.addEventListener("click", () => {
    try { localStorage.setItem("jj-lang", a.pathname.replace(/\//g, "")); } catch {}
  });
}

/* ---- boot ---------------------------------------------------------------- */
function boot() {
  wireDevelop();
  wireReveals();
  wireRun();
  wireParallax();
  wireProgress();
  wireMotionToggle();
  wireLangSwitch();
  addEventListener("scroll", onScroll, { passive: true });
  addEventListener("resize", onScroll, { passive: true });
  onScroll();
  // CJK webfaces land late and change every height on the page; re-measure when they do.
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => {
    for (const f of runRemeasure) f();
    onScroll();
  });
}

if (document.readyState === "loading") addEventListener("DOMContentLoaded", boot);
else boot();
