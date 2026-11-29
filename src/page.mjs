/* Renders one locale's page. All visible text comes from content/<locale>.json via t();
   there is no user-facing string literal anywhere in this file, which is what keeps the
   two language builds from drifting. */

import { renderRun } from "./scenes/run.mjs";
/* The scrub edition. It reads run.mjs's pose table, so it imports run.mjs and run.mjs
   must not import it back; this file holds both and hands the stage down, exactly as it
   already hands down photo(). */
import * as stage from "./scenes/stage.mjs";

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

export function makeT(content, locale) {
  return function t(path) {
    const v = path.split(".").reduce((o, k) => (o == null ? o : o[k]), content);
    if (v === undefined) throw new Error(`[i18n] missing key "${path}" in ${locale}.json`);
    return esc(v);
  };
}

/* A photograph. AVIF first, WebP fallback, the blurred placeholder underneath as a
   background so the frame is never an empty box.

   `widths` narrows the srcset to the candidates a particular box can actually use. A
   candidate wider than twice the widest CSS width an element ever takes can never be
   chosen, so it is page weight and nothing else; src/plates.mjs works out the cap per
   plate. Left out, every width in the manifest is offered, which is what the run and the
   Proof want — those boxes are big and their widths are not known here. */
export function photo(img, { sizes, priority = false, className = "", alt = "", base = "", widths, aspect = true } = {}) {
  if (!img) return `<div class="ph ph--missing" data-slot="empty"></div>`;
  const ws = widths && widths.length ? widths : img.widths;
  const set = (fmt) => ws.map((w) => `${base}/assets/${img.files[String(w)][fmt]} ${w}w`).join(",");
  const big = img.files[String(ws[ws.length - 1])];
  /* One <source> and not two. The WebP ladder rides the <img> itself, which gets every
     browser to the same file it got before — AVIF through the source, WebP through the
     img's own srcset, and the src for anything that understands neither — with one tag
     less per photograph and no behaviour to re-check. */
  return `<div class="ph ${className}" style="${aspect ? `aspect-ratio:${img.orig.w}/${img.orig.h};` : ""}background-image:url(${img.lqip})">
  <picture>
    <source type="image/avif" srcset="${set("avif")}" sizes="${sizes}">
    <img src="${base}/assets/${big.webp}" srcset="${set("webp")}" sizes="${sizes}"
         width="${big.w}" height="${big.h}" alt="${esc(alt)}"
         ${priority ? 'fetchpriority="high" loading="eager"' : 'loading="lazy"'} decoding="async">
  </picture>
</div>`;
}

/* Which self-hosted faces the FIRST SCREEN actually sets, per locale. Everything else is
   left to normal discovery: a preload that the first paint does not need competes with the
   hero image for bandwidth, and over-preloading is the usual way this goes wrong.

   One Latin family now sets the headline, the lede, the masthead and the labels, so the
   English list is one file where it used to be two.

   en — the cover headline (.cover-h), its lede, the masthead and every .u-label all resolve
        to Plus Jakarta Sans roman through var(--font-sans) and var(--font-label). That is
        the whole first screen in one file. The italic is NOT here: it is only set by
        .voice, whose first instance is the pull-quote in section 2, below the fold. The
        CJK file is not here either — no Han character appears on the English page, and its
        @font-face carries no Latin, so nothing can even make it eligible.
   zh — the cover headline, the lede and the Chinese nav are Han → Noto Sans SC. "JJ Studio"
        in the masthead is Latin, above the fold, and resolves to Plus Jakarta Sans roman,
        so both files are genuinely first-screen here. The italic is left out for the same
        reason as in English. */
/* The two frames of the Proof, 39 seconds apart. Exported rather than inline so that the
   portfolio can be told not to repeat them: src/build.mjs joins these to the run's slots
   and hands the set to loadPlates, which refuses a sequence that reuses one (§8.2 gate 6).
   Gate 5 then counts the built HTML, so the data check and the output check cannot
   disagree about what is already spent. */
export const PROOF_PAIR = [["wedding", "7n1a2345"], ["wedding", "7n1a2352"]];

const PRELOAD_FONTS = {
  en: ["plus-jakarta-sans-latin-roman.woff2"],
  zh: ["noto-sans-sc-subset.woff2", "plus-jakarta-sans-latin-roman.woff2"],
};

/* ---- the portfolio, "Spreads" (§7) ---------------------------------------

   One plate. `--a` is its aspect, which is its flex factor and therefore its share of the
   row; `--i` is its index in the spread, which staggers the develop left to right;
   `data-phone` is where it goes when the row wraps under 600px. All three are written here
   because all three are properties of the photograph, and src/plates.mjs derives them from
   the manifest rather than from anything typed.

   The caption is the plate number and nothing else — numbered continuously down the whole
   section, so an enquiry can say "like plate 12". */
function plate(pl, { t, cat, base }) {
  const num = (k) => t(k).replace("{n}", pl.n);
  /* --a is both the flex factor and the .ph's aspect-ratio, so the ratio is not also
     written inline on every box: one number, used twice, in CSS. */
  return `<figure class="plate${pl.big ? " is-big" : ""}" style="--a:${pl.aspect.toFixed(4)};--i:${pl.i}" data-phone="${pl.phone}">
${photo(pl.img, { base, sizes: pl.sizes, widths: pl.widths, aspect: false, className: "develop", alt: num(`portfolio.alt.${cat}`) })}
<figcaption class="plate-cap">${num("portfolio.plate")}</figcaption>
</figure>`;
}

/* One spread: a row of plates that share one exact height and fill all twelve columns
   flush on both edges (§7.2). `--sum` is Σaspect, which the row height divides by and
   which the 82svh cap multiplies, so a short window narrows the row instead of cropping it.

   The mosaic is the one nested spread: big, a 2×2 column, big. Its middle cell grows as if
   it were one more portrait, which is what makes all six plates resolve to the same height
   with no crop — see src/styles/plates.css. */
function spread(sp, ctx) {
  const fig = (i) => plate(sp.plates[i], ctx);
  const body = sp.kind === "mosaic"
    ? `${fig(0)}
<div class="mosaic__col" style="--a:${sp.mid.toFixed(4)}">
<div class="mosaic__row">${fig(1)}${fig(2)}</div>
<div class="mosaic__row">${fig(3)}${fig(4)}</div>
</div>
${fig(5)}`
    : sp.plates.map((_, i) => fig(i)).join("\n");
  return `<div class="spread${sp.kind === "mosaic" ? " spread--mosaic" : ""}" style="--sum:${sp.sum.toFixed(4)}">
${body}
</div>`;
}

/* One chapter: a hairline, a head, then its spreads. §7.4 — the head is full width and
   never in the margin, and the numerals number this section's own chapters and claim
   nothing else. Services prints no numerals, and Family is its fourth service, not its
   third.

   The hairline is the section's only drawn line, and it is drawn with the existing
   [data-draw] reveal: scaleX from the inline-start edge, already gated on .js and already
   handled by both reduced-motion paths, so the portfolio adds no JavaScript. */
function chapter(ch, ctx) {
  const { t } = ctx;
  return `<section class="chapter" id="plates-${ch.cat}">
<hr class="chapter__rule" data-draw>
<div class="chapter__head">
<p class="u-label chapter__num">${t(`portfolio.numeral.${ch.n}`)}</p>
<h3 class="chapter__title" data-rise>${t(`services.${ch.cat}.title`)}</h3>
<p class="chapter__line">${t(`services.${ch.cat}.line`)}</p>
</div>
${ch.spreads.map((sp) => spread(sp, { ...ctx, cat: ch.cat })).join("\n")}
</section>`;
}

export function render({ content, shared, locale, lang, manifest, altLocale, groundColour, frames, plates, assetV }) {
  const t = makeT(content, locale);
  const pick = (cat, slug) => (manifest.images || []).find((i) => i.category === cat && i.slug === slug);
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
<meta name="theme-color" content="${groundColour}">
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
<link rel="stylesheet" href="${B}/styles/plates.css">
<link rel="stylesheet" href="${B}/styles/scene.css?v=${assetV}">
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
      ${photo(pick(...PROOF_PAIR[0]), { base: B, sizes: "(max-width:899px) 100vw, 45vw", className: "develop", alt: "" })}
      <figcaption class="caption">${t("proof.as_found")} · 36mm f/8 · 16:06:15</figcaption>
    </figure>
    <figure style="grid-column:7/span 5">
      ${photo(pick(...PROOF_PAIR[1]), { base: B, sizes: "(max-width:899px) 100vw, 38vw", className: "develop", alt: "" })}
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

<!-- 5. PLATES — spec §7: three chapters, nine spreads, 21 plates. src/plates.mjs holds the
     sequence and every number; src/styles/plates.css holds the layout and says why
     whitespace, not a mat, separates one plate from the next on a near-black ground. -->
<section class="section plates" id="plates">
  <div class="grid">
    <p class="u-label" style="grid-column:1/span 2">${t("portfolio.eyebrow")}</p>
    <h2 style="grid-column:3/span 8" data-rise>${t("portfolio.headline")}</h2>
    <p class="plates__index" style="grid-column:3/span 10">${plates.chapters.map((ch) =>
      `<a href="#plates-${ch.cat}">${t(`services.${ch.cat}.title`)}</a>`).join("")}</p>
  </div>
  <div class="plates__book">
${plates.chapters.map((ch) => chapter(ch, { t, base: B })).join("\n")}
<div class="plates__close">
<hr class="chapter__rule" data-draw>
<p class="u-label">${t("portfolio.pending")}</p>
</div>
  </div>
</section>

<!-- 6. THE LIGHT — "the run": one kit set up five times for five jobs, on a plan-view
     stage, with every capture number read from EXIF at build time rather than typed.
     Specified in docs/design/equipment-and-scenarios.md, amended for the dark palette by
     docs/design/dark-and-type.md §3. The markup is src/scenes/run.mjs; the id is kept so
     the masthead "Studio" link still lands.

     What is here is the PLATES EDITION, which is the base HTML: five scene articles in
     reading order, each holding its keyframes, each keyframe its static plan, its
     photograph or egg, its readout as plain text and its sentences. It is what a crawler
     reads, what a visitor without JavaScript gets and what prefers-reduced-motion gets.
     The animated stage is step 4 and applies over this same DOM by adding one class; it
     is not a second copy that can drift. -->
<section class="section run" id="light" data-run-table="${B}/run-table.json">
${renderRun({ t, shared, frames, photo, base: B, stage })}
</section>

<!-- 7. ABOUT -->
<section class="section about" id="jake">
  <div class="grid">
    <p class="u-label" style="grid-column:1/span 2">${t("about.eyebrow")}</p>
    <div style="grid-column:3/span 7">
      <h2>${t("about.headline")}</h2>
      <p class="body" style="margin-block-start:var(--s-6)">${t("about.para1")}</p>
      <p class="body" style="margin-block-start:var(--s-4)">${t("about.para2")}</p>
      <!-- about.kicker used to close this section. It is now the last line of #light,
           where it is the conclusion of what the visitor has just watched (§1), and it
           is not printed twice.

           about.para3 stays, against §1, and this is deliberate. Its new home is the kit
           line in the interlude, which is a separate track and is not built yet; it is
           the only place on the page that says there are two full-frame bodies,
           constant-aperture zooms and an 85mm prime. Trap 10 is exactly this — the facts
           that live only in prose are the ones a restructure loses — so it goes when the
           interlude lands and not before. -->
      <p class="body" style="margin-block-start:var(--s-4)">${t("about.para3")}</p>
    </div>
  </div>
</section>

<!-- 8. ENQUIRE -->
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
<script src="${B}/app.js?v=${assetV}" type="module"></script>
</body>
</html>`;
}
