/* Renders one locale's page. All visible text comes from content/<locale>.json via t();
   there is no user-facing string literal anywhere in this file, which is what keeps the
   two language builds from drifting. */

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

export function makeT(content, locale) {
  return function t(path) {
    const v = path.split(".").reduce((o, k) => (o == null ? o : o[k]), content);
    if (v === undefined) throw new Error(`[i18n] missing key "${path}" in ${locale}.json`);
    return esc(v);
  };
}

/* A photograph. AVIF first, WebP fallback, the blurred placeholder underneath as a
   background so the frame is never an empty box. */
export function photo(img, { sizes, priority = false, className = "", alt = "", base = "" } = {}) {
  if (!img) return `<div class="ph ph--missing" data-slot="empty"></div>`;
  const ws = img.widths;
  const set = (fmt) => ws.map((w) => `${base}/assets/${img.files[String(w)][fmt]} ${w}w`).join(", ");
  const big = img.files[String(ws[ws.length - 1])];
  return `<div class="ph ${className}" style="aspect-ratio:${img.orig.w}/${img.orig.h};background-image:url(${img.lqip})">
  <picture>
    <source type="image/avif" srcset="${set("avif")}" sizes="${sizes}">
    <source type="image/webp" srcset="${set("webp")}" sizes="${sizes}">
    <img src="${base}/assets/${big.webp}" width="${big.w}" height="${big.h}" alt="${esc(alt)}"
         ${priority ? 'fetchpriority="high" loading="eager"' : 'loading="lazy"'} decoding="async">
  </picture>
</div>`;
}

/* A figure built at build time by a module in src/figures/. Labels are HTML positioned
   from the figure's own anchors, so one drawing serves both languages. */
export function figure(fig, t, { labelPrefix, id }) {
  if (!fig) return `<div class="fig fig--pending" data-figure="${id}"></div>`;
  const [, , vw, vh] = fig.viewBox.split(/\s+/).map(Number);

  /* A figure's explode vectors are in world units. The runtime cannot turn those into a
     screen translation without the origin and scale the figure was fitted at, so a figure
     that exports its own projection has it carried onto the <svg>. Without this the
     explode runs at the wrong distance — roughly 10% short on Fig. 1. */
  const pr = fig.projection;
  const projAttrs = pr
    ? ` data-scale="${pr.scale}" data-azimuth="${pr.azimuth}" data-elevation="${pr.elevation}"`
    : "";

  /* Labels are anchored at each part's position, and on a dense figure two anchors can land
     within a few units of each other — the camera's sensor and stabiliser sit at opposite
     corners of the same stack. Walk them in order and push any label that would collide
     clear of the previous one. */
  const MIN_Y = 34;
  const placed = [];
  const labels = (fig.legend || []).map((l) => {
    let text = "";
    try { text = t(`${labelPrefix}.${l.id}`); } catch { text = ""; }
    if (!text) return "";
    let y = l.y;
    for (const q of placed) {
      if (Math.abs(q.x - l.x) < 120 && Math.abs(q.y - y) < MIN_Y) y = q.y + MIN_Y;
    }
    placed.push({ x: l.x, y });
    return `<span class="fig__label" style="left:${((l.x / vw) * 100).toFixed(2)}%;top:${((y / vh) * 100).toFixed(2)}%">${text}</span>`;
  }).filter(Boolean).join("\n      ");

  return `<div class="fig" data-figure="${id}">
    <svg viewBox="${fig.viewBox}"${projAttrs} role="img" aria-label="${t("a11y.figure_label")}">${fig.svg}</svg>
    <div class="fig__labels">
      ${labels}
    </div>
  </div>`;
}

/* Which self-hosted faces the FIRST SCREEN actually sets, per locale. Everything else is
   left to normal discovery: a preload that the first paint does not need competes with the
   hero image for bandwidth, and over-preloading is the usual way this goes wrong.

   en — the cover headline is .cover-h, Latin, var(--font-serif) → Newsreader roman. The
        eyebrow, the "Jake Yang" caption and the whole masthead are .u-label →
        var(--font-label) → Inter. The italic is not here on purpose: it is only used by
        .voice, whose first instance is the pull-quote in section 2, below the fold.
   zh — the cover headline and lede are Han → Noto Serif SC. "JJ Studio" and "Jake Yang"
        are still .u-label → Inter. Newsreader roman is NOT preloaded: above the fold the
        Chinese page sets no Latin in the serif face at all, it first needs it for the
        equipment names much further down. */
const PRELOAD_FONTS = {
  en: ["newsreader-latin-roman.woff2", "inter-latin.woff2"],
  zh: ["noto-serif-sc-subset.woff2", "inter-latin.woff2"],
};

export function render({ content, shared, locale, lang, manifest, figures, altLocale }) {
  const t = makeT(content, locale);
  const pick = (cat, slug) => (manifest.images || []).find((i) => i.category === cat && i.slug === slug);
  const byCat = (cat) => (manifest.images || []).filter((i) => i.category === cat);
  const origin = shared.site.domain;
  const B = shared.site.base || "";          // GitHub Pages project sites live under a path
  const base = origin + B;

  // Wedding day coverage and studio bridal are separate services: Chinese has always
  // had two words for them, and they are bought differently.
  const svc = ["graduation", "wedding", "bridal", "family", "portrait"];

  return `<!doctype html>
<html lang="${lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="color-scheme" content="dark">
<title>${t("meta.title")}</title>
<meta name="description" content="${t("meta.description")}">
<link rel="canonical" href="${base}/${locale}/">
<link rel="alternate" hreflang="en" href="${base}/en/">
<link rel="alternate" hreflang="zh-Hans" href="${base}/zh/">
<link rel="alternate" hreflang="x-default" href="${base}/">
<meta property="og:type" content="website">
<meta property="og:title" content="${t("meta.title")}">
<meta property="og:description" content="${t("meta.description")}">
<meta property="og:locale" content="${t("meta.og_locale")}">
<meta property="og:locale:alternate" content="${altLocale}">
${(PRELOAD_FONTS[locale] || []).map((f) =>
  `<link rel="preload" href="${B}/assets/fonts/${f}" as="font" type="font/woff2" crossorigin>`).join("\n")}
<link rel="stylesheet" href="${B}/styles/fonts.css">
<link rel="stylesheet" href="${B}/styles/tokens.css">
<link rel="stylesheet" href="${B}/styles/base.css">
<script>document.documentElement.classList.add('js');
try{var m=localStorage.getItem('jj-motion');if(m)document.documentElement.dataset.motion=m}catch(e){}</script>
</head>
<body>
<div class="progress" aria-hidden="true"><i data-progress></i></div>
<a class="skip" href="#main">${t("a11y.skip_to_content")}</a>

<header class="masthead">
  <span class="masthead__name">${shared.brand.name}</span>
  <nav class="masthead__nav">
    <a class="is-wide" href="#proof">${t("nav.work")}</a>
    <a class="is-wide" href="#services">${t("nav.craft")}</a>
    <a class="is-wide" href="#light">${t("nav.studio")}</a>
    <a class="is-wide" href="#jake">${t("nav.about")}</a>
    <a href="#enquire">${t("nav.contact")}</a>
    <button type="button" data-motion-toggle aria-pressed="false">${t("a11y.reduce_motion")}</button>
    <a data-lang-switch href="${B}/${altLocale.startsWith("zh") ? "zh" : "en"}/"
       hreflang="${altLocale.startsWith("zh") ? "zh-Hans" : "en"}"
       aria-label="${t("nav.lang_switch_label")}">${t("nav.lang_switch")}</a>
  </nav>
</header>

<main id="main">

<!-- 1. COVER — Jake, not the portfolio. The first image on the page is the photographer
     himself: the work has the whole rest of the page, and leading with a client's
     photograph would say the studio is a gallery rather than a person. -->
<section class="section cover" id="top">
  <div class="grid cover__grid">
    <div class="cover__text" style="grid-column:1/span 7">
      <h1 class="cover-h" data-split>${t("hero.headline")}</h1>
      <p class="lede cover__sub" data-rise>${t("hero.sub")}</p>
    </div>
    <div class="cover__figure" style="grid-column:8/span 5" data-parallax="0.12">
      <div class="jake-figure jake-figure--hero" role="img" aria-label="${t("hero.photographer_caption")}"></div>
    </div>
  </div>
  <div class="grid cover__foot">
    <hr class="rule" style="grid-column:1/-1" data-draw>
    <p class="u-label" style="grid-column:1/span 4">${t("hero.photographer_caption")}</p>
    <p class="u-label cover__hint" style="grid-column:11/span 2">${t("hero.scroll_hint")}</p>
  </div>
</section>

<!-- 2. THE PROOF — the transformation, from two real frames 39 seconds apart -->
<section class="section proof" id="proof">
  <div class="grid">
    <p class="u-label" style="grid-column:1/span 2">${t("transformation.eyebrow")}</p>
    <h2 style="grid-column:3/span 8" data-rise>${t("transformation.headline")}</h2>
    <p class="body" style="grid-column:3/span 6;margin-block-start:var(--s-6)">${t("transformation.body")}</p>
  </div>
  <div class="grid proof__pair" style="margin-block-start:var(--s-9);row-gap:var(--s-8)">
    <figure style="grid-column:1/span 6">
      ${photo(pick("wedding", "7n1a2345"), { base: B, sizes: "(max-width:899px) 100vw, 45vw", className: "develop", alt: "" })}
      <figcaption class="caption">${t("proof.as_found")} · 36mm f/8 · 16:06:15</figcaption>
    </figure>
    <figure style="grid-column:7/span 5">
      ${photo(pick("wedding", "7n1a2352"), { base: B, sizes: "(max-width:899px) 100vw, 38vw", className: "develop", alt: "" })}
      <figcaption class="caption">${t("proof.the_photograph")} · 52mm f/5.6 · 16:06:54</figcaption>
    </figure>
    <p class="voice" style="grid-column:1/span 5">${t("proof.note")}</p>
  </div>
</section>

<!-- 3. A NOTE FROM JAKE — the near-empty page -->
<section class="section note" id="note" style="padding-block:var(--gap-rest)">
  <div class="grid">
    <p class="voice" style="grid-column:3/span 6">${t("about.para1")} ${t("about.para2")}</p>
  </div>
</section>

<!-- 4. SERVICES + reference pricing -->
<section class="section services" id="services">
  <div class="grid">
    <p class="u-label" style="grid-column:1/span 2">${t("services.eyebrow")}</p>
    <h2 style="grid-column:3/span 8" data-rise>${t("services.headline")}</h2>
  </div>
  <div class="grid" style="margin-block-start:var(--s-8)">
    <div style="grid-column:3/span 8">
      ${svc.map((k) => `<article class="svc">
        <h3 class="svc__title">${t(`services.${k}.title`)}</h3>
        <p class="lede" style="margin-block-start:var(--s-3)">${t(`services.${k}.line`)}</p>
        <p class="body" style="margin-block-start:var(--s-4)">${t(`services.${k}.body`)}</p>
        <p class="svc__price" style="margin-block-start:var(--s-5)">${t(`services.${k}.price`)}</p>
        <p class="svc__incl">${t("services.included_label")} — ${t(`services.${k}.included`)}</p>
      </article>`).join("\n      ")}
      <p class="u-label" style="margin-block-start:var(--s-7)">${t("services.price_note")}</p>
    </div>
  </div>
</section>

<!-- 5. PLATES -->
<section class="section plates" id="plates">
  <div class="grid">
    <p class="u-label" style="grid-column:1/span 2">${t("portfolio.eyebrow")}</p>
    <h2 style="grid-column:3/span 8" data-rise>${t("portfolio.headline")}</h2>
  </div>
  ${["graduation", "wedding", "family"].map((cat) => `
  <div class="grid plates__chapter" data-chapter="${cat}" style="margin-block-start:var(--s-9);row-gap:var(--s-8)">
    <p class="u-label" style="grid-column:1/span 2">${t(`services.${cat}.title`)}</p>
    ${byCat(cat).slice(0, 4).map((im, i) => `<figure style="grid-column:${im.orientation === "portrait" ? (i % 2 ? "8/span 4" : "3/span 4") : "3/span 9"}">
      ${photo(im, { base: B, sizes: "(max-width:899px) 100vw, 40vw", className: "develop", alt: "" })}
    </figure>`).join("\n    ")}
  </div>`).join("")}
  <div class="grid"><p class="u-label" style="grid-column:3/span 6;margin-block-start:var(--s-7)">${t("portfolio.pending")}</p></div>
</section>

<!-- 6. THE KIT -->
<section class="section kit" id="kit">
  <div class="grid">
    <p class="u-label" style="grid-column:1/span 2">${t("studio.eyebrow")}</p>
    <h2 style="grid-column:3/span 8" data-rise>${t("studio.headline")}</h2>
    <p class="body" style="grid-column:3/span 6;margin-block-start:var(--s-6)">${t("studio.body")}</p>
  </div>
  <div class="grid" style="margin-block-start:var(--s-9)">
    <div class="plate" style="grid-column:3/span 6">
      ${figure(figures.fig1, t, { labelPrefix: "kit.fig1.legend", id: "fig1" })}
    </div>
    <p class="u-label" style="grid-column:9/span 4">Fig. 1</p>
  </div>
  <div class="grid" style="margin-block-start:var(--s-9)">
    <div class="plate" style="grid-column:3/span 6">
      ${figure(figures.fig3, t, { labelPrefix: "kit.fig3.legend", id: "fig3" })}
    </div>
    <p class="u-label" style="grid-column:9/span 4">Fig. 3</p>
  </div>
</section>

<!-- 7. THE LIGHT — studio to field, on the Ink stock -->
<section class="section light" id="light" data-stock="ink" style="background:var(--paper);color:var(--ink)">
  <div class="grid">
    <p class="u-label" style="grid-column:1/span 2">${t("setting.eyebrow")}</p>
    <h2 style="grid-column:3/span 8" data-rise>${t("setting.headline")}</h2>
  </div>
  <div class="grid light__stage" style="margin-block-start:var(--s-8)">
    <div class="plate" style="grid-column:1/span 8">
      ${figure(figures.fig4, t, { labelPrefix: "setting.fig4.legend", id: "fig4" })}
    </div>
    <div class="light__panel" style="grid-column:10/span 3"
         data-studio-title="${t("setting.studio.title")}" data-studio-line="${t("setting.studio.line")}"
         data-studio-body="${t("setting.studio.body")}"
         data-field-title="${t("setting.field.title")}" data-field-line="${t("setting.field.line")}"
         data-field-body="${t("setting.field.body")}">
      <p class="u-label" data-state-title>${t("setting.studio.title")}</p>
      <p class="lede" data-state-line style="margin-block-start:var(--s-3)">${t("setting.studio.line")}</p>
      <p class="body" data-state-body style="margin-block-start:var(--s-4)">${t("setting.studio.body")}</p>
    </div>
  </div>
</section>

<!-- 8. ABOUT -->
<section class="section about" id="jake">
  <div class="grid">
    <p class="u-label" style="grid-column:1/span 2">${t("about.eyebrow")}</p>
    <div style="grid-column:3/span 7">
      <h2>${t("about.headline")}</h2>
      <p class="body" style="margin-block-start:var(--s-6)">${t("about.para1")}</p>
      <p class="body" style="margin-block-start:var(--s-4)">${t("about.para2")}</p>
      <p class="body" style="margin-block-start:var(--s-4)">${t("about.para3")}</p>
      <blockquote class="voice" style="margin-block-start:var(--s-7)">${t("about.kicker")}</blockquote>
    </div>
  </div>
</section>

<!-- 9. ENQUIRE -->
<section class="section enquire" id="enquire">
  <div class="grid">
    <p class="u-label" style="grid-column:1/span 2">${t("contact.eyebrow")}</p>
    <div style="grid-column:3/span 7">
      <h2>${t("contact.headline")}</h2>
      <p class="body" style="margin-block-start:var(--s-6)">${t("contact.body")}</p>
      <ul class="contact-list">
        <li><span class="u-label">${t("contact.instagram_label")}</span>
            <a href="${shared.contact.instagram}" rel="me noopener" target="_blank">${t("contact.instagram_handle")}</a></li>
        <li><span class="u-label">${t("contact.email_label")}</span>
            <a href="mailto:${esc(shared.contact.email)}">${esc(shared.contact.email)}</a></li>
        ${shared.contact.form ? `<li><span class="u-label">${t("contact.form_label")}</span>
            <a href="${shared.contact.form}" rel="noopener" target="_blank">${t("contact.cta")}</a>
            <p class="svc__incl">${t("contact.form_help")}</p></li>` : ""}
      </ul>
    </div>
  </div>
  <div class="grid" style="margin-block-start:var(--gap-section)">
    <hr class="rule" style="grid-column:1/-1">
    <p class="u-label" style="grid-column:1/span 6;margin-block-start:var(--s-5)">${t("footer.rights")}</p>
  </div>
</section>

</main>
<script src="${B}/app.js" type="module"></script>
</body>
</html>`;
}
