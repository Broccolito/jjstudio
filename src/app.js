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
    /* The figure was fitted at its own scale; without it the explode travels the wrong
       distance, since data-m is in world units and the drawing is in viewBox units. */
    const k = Number(svg.dataset.scale || 1);
    const parts = [...svg.querySelectorAll(".pc[data-m]")].map((g) => {
      const [dx, dy, dz] = g.dataset.m.split(",").map(Number);
      const v = project(dx || 0, dy || 0, dz || 0, az, el);
      return { g, v: { x: v.x * k, y: v.y * k } };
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

  /* The panel beside the stage is one element whose text swaps at the turn, rather than a
     second block further down the page. A second block would scroll up over the sticky
     figure, which is exactly what it did before this was fixed. */
  const panel = section.querySelector(".light__panel");
  const els = {
    title: section.querySelector("[data-state-title]"),
    line: section.querySelector("[data-state-line]"),
    body: section.querySelector("[data-state-body]"),
  };
  const copy = panel ? {
    studio: { title: panel.dataset.studioTitle, line: panel.dataset.studioLine, body: panel.dataset.studioBody },
    field: { title: panel.dataset.fieldTitle, line: panel.dataset.fieldLine, body: panel.dataset.fieldBody },
  } : null;
  let shown = null;

  const set = (sel, fn) => svg.querySelectorAll(sel).forEach(fn);
  const apply = (p) => {
    const field = p >= TURN;
    set("[data-state='studio']", (g) => {
      g.style.opacity = field ? "0.10" : "1";
      g.classList.toggle("ghost", field);
    });
    set("[data-state='field']", (g) => { g.style.opacity = field ? "1" : "0"; });
    for (const [role, at] of Object.entries(roleAt)) {
      set(`[data-state='studio'][data-role='${role}']`, (g) => {
        g.style.opacity = field ? "0.10" : p >= at ? "1" : "0";
      });
    }
    const want = field ? "field" : "studio";
    if (copy && want !== shown) {
      shown = want;
      if (els.title) els.title.textContent = copy[want].title;
      if (els.line) els.line.textContent = copy[want].line;
      if (els.body) els.body.textContent = copy[want].body;
      if (panel) { panel.classList.remove("is-swapped"); void panel.offsetWidth; panel.classList.add("is-swapped"); }
    }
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
  wireReveals();
  wireParallax();
  wireProgress();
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
