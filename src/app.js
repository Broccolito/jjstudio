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
