/* JJ Studio runtime.
 *
 * Deliberately dependency-free. The choreography here — develop-on-enter, scroll-scrubbed
 * explode, a two-state stage — is reachable with sticky positioning, IntersectionObserver
 * and one rAF loop. That removes a CDN round trip, a version pin that rots, and the class
 * of bug where the animation library loads but the page has already been scrolled past.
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
const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2); // power3 in-out

/* ---- isometric projection ------------------------------------------------
   Figure modules emit `data-m="dx,dy,dz"` as a translation in WORLD units. The runtime
   projects it with the same basis the drawing was built on, so the explode travels along
   the object's real axis rather than an arbitrary screen direction. */
const DEG = Math.PI / 180;
function project(dx, dy, dz, azDeg, elDeg) {
  const az = azDeg * DEG, el = elDeg * DEG;
  return {
    x: (dx - dy) * Math.cos(az),
    y: (dx + dy) * Math.sin(az) * Math.sin(el) - dz * Math.cos(el),
  };
}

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

/* ---- scroll-scrubbed figures --------------------------------------------
   Progress runs 0→1 as the figure crosses the viewport, then stays open. No pin, so the
   scroll is never trapped and the section cannot desync from its neighbours. */
const scrubbers = [];
function wireFigures() {
  document.querySelectorAll(".fig[data-figure]").forEach((fig) => {
    const svg = fig.querySelector("svg");
    if (!svg) return;
    const el = Number(svg.dataset.elevation || 30);
    const az = Number(svg.dataset.azimuth || 45);
    const parts = [...svg.querySelectorAll(".pc[data-m]")].map((g) => {
      const [dx, dy, dz] = g.dataset.m.split(",").map(Number);
      return { g, v: project(dx || 0, dy || 0, dz || 0, az, el) };
    });
    if (!parts.length) return;
    const apply = (p) => {
      const e = ease(clamp01(p));
      for (const { g, v } of parts) g.setAttribute("transform", `translate(${(v.x * e).toFixed(2)} ${(v.y * e).toFixed(2)})`);
    };
    if (reduced()) { apply(1); return; }
    apply(0);
    scrubbers.push(() => {
      const r = fig.getBoundingClientRect();
      const vh = innerHeight;
      // 0 when the figure's top reaches 80% of the viewport, 1 when its centre reaches 45%
      const start = vh * 0.8, end = vh * 0.45;
      const centre = r.top + r.height / 2;
      apply((start - centre) / (start - end));
    });
  });
}

/* ---- the light scene: studio → field ------------------------------------
   One drawing, two states. Lights ink in one at a time as the scene builds, then the
   studio units sink to ghost footprints and the field kit takes the same positions —
   positions are the constant, equipment is the variable. */
function wireLightScene() {
  const scene = document.querySelector("#light .fig[data-figure='fig4']");
  const section = document.querySelector("#light");
  if (!scene || !section) return;
  const svg = scene.querySelector("svg");
  if (!svg) return;

  const roleAt = { key: 0.10, fill: 0.22, rim: 0.34 };
  const TURN = 0.56;
  const titleEl = section.querySelector("[data-state-title]");
  const bodyEl = section.querySelector("[data-state-body]");
  const studioTitle = titleEl && titleEl.textContent;
  const studioBody = bodyEl && bodyEl.textContent;
  const fieldTitle = section.querySelector("#light .grid:last-of-type h3");
  const ft = fieldTitle && fieldTitle.textContent;
  const fb = section.querySelector("#light .grid:last-of-type .body");
  const fbt = fb && fb.textContent;

  const set = (sel, fn) => svg.querySelectorAll(sel).forEach(fn);
  const apply = (p) => {
    const field = p >= TURN;
    set("[data-state='studio']", (g) => {
      g.style.opacity = field ? "0.10" : "1";
      g.classList.toggle("ghost", field);
    });
    set("[data-state='field']", (g) => { g.style.opacity = field ? "1" : "0"; });
    for (const [role, at] of Object.entries(roleAt)) {
      const on = p >= at && !field;
      set(`[data-role='${role}']`, (g) => { g.style.opacity = on ? "1" : field ? "0.10" : "0"; });
    }
    if (field) {
      set("[data-role='key'][data-state='field'],[data-role='fill'][data-state='field']", (g) => { g.style.opacity = "1"; });
    }
    if (titleEl && studioTitle && ft) titleEl.textContent = field ? ft : studioTitle;
    if (bodyEl && studioBody && fbt) bodyEl.textContent = field ? fbt : studioBody;
  };

  if (reduced()) { apply(1); return; }
  apply(0);
  scrubbers.push(() => {
    const r = section.getBoundingClientRect();
    const span = r.height - innerHeight;
    if (span <= 0) { apply(r.top < innerHeight / 2 ? 1 : 0); return; }
    apply(clamp01(-r.top / span));
  });
}

/* ---- rAF driver ---------------------------------------------------------- */
let ticking = false;
function onScroll() {
  if (ticking || !scrubbers.length) return;
  ticking = true;
  requestAnimationFrame(() => { for (const f of scrubbers) f(); ticking = false; });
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
  wireFigures();
  wireLightScene();
  wireMotionToggle();
  wireLangSwitch();
  addEventListener("scroll", onScroll, { passive: true });
  addEventListener("resize", onScroll, { passive: true });
  onScroll();
  // CJK webfaces land late and change every height on the page; re-measure when they do.
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(onScroll);
}

if (document.readyState === "loading") addEventListener("DOMContentLoaded", boot);
else boot();
