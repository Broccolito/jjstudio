/* Build two real static pages from one content source.
   Text is in the HTML at first paint, so crawlers, link previews and the animation code
   never wait on a dictionary — which is why this is a build step and not a client-side
   string swap. */
import { readFileSync, writeFileSync, mkdirSync, cpSync, existsSync, readdirSync, rmSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { render } from "./page.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const DIST = join(ROOT, "dist");
const read = (p) => JSON.parse(readFileSync(join(ROOT, p), "utf8"));

const LOCALES = [
  { locale: "en", lang: "en", alt: "zh_CN" },
  { locale: "zh", lang: "zh-Hans", alt: "en_US" },
];

async function loadFigures() {
  const out = {};
  for (const id of ["fig1", "fig3", "fig4"]) {
    const matches = { fig1: "fig1-camera.mjs", fig3: "fig3-strobe.mjs", fig4: "fig4-stage.mjs" };
    const p = join(ROOT, "src/figures", matches[id]);
    if (!existsSync(p)) { console.warn(`  figure ${id}: not built yet, slot left empty`); out[id] = null; continue; }
    try {
      const m = await import(p + `?v=${Date.now()}`);
      out[id] = m.build();
      console.log(`  figure ${id}: ${out[id].svg.length} chars, ${(out[id].legend || []).length} legend rows`);
    } catch (e) {
      console.warn(`  figure ${id}: FAILED (${e.message}) — slot left empty`);
      out[id] = null;
    }
  }
  return out;
}

function i18nLint(all) {
  const flat = (o, p = "", acc = {}) => {
    for (const [k, v] of Object.entries(o)) {
      if (k.startsWith("_")) continue;
      const kk = p ? `${p}.${k}` : k;
      if (v && typeof v === "object" && !Array.isArray(v)) flat(v, kk, acc); else acc[kk] = v;
    }
    return acc;
  };
  const maps = Object.fromEntries(Object.entries(all).map(([l, c]) => [l, flat(c)]));
  const [a, b] = Object.keys(maps);
  const errs = [];
  for (const k of Object.keys(maps[a])) if (!(k in maps[b])) errs.push(`missing in ${b}: ${k}`);
  for (const k of Object.keys(maps[b])) if (!(k in maps[a])) errs.push(`missing in ${a}: ${k}`);
  for (const [l, m] of Object.entries(maps))
    for (const [k, v] of Object.entries(m))
      if (typeof v === "string" && !v.trim()) errs.push(`empty value ${l}: ${k}`);
  /* A zh value containing Latin PROSE but no Han character is an untranslated
     copy-paste. Values that are purely numeric or symbolic ("$999") are language-neutral
     and legitimately identical in both locales, so the test is for Latin letters rather
     than for the absence of Han. Proper nouns that stay Latin are allowlisted by key. */
  const ALLOW_LATIN = /^(meta\.og_locale|nav\.lang_switch|hero\.eyebrow|hero\.photographer_caption|about\.headline|footer\.built|contact\.instagram_label|contact\.instagram_handle)$/;
  for (const [k, v] of Object.entries(maps.zh || {})) {
    if (typeof v !== "string" || ALLOW_LATIN.test(k)) continue;
    const hasHan = /[\u4e00-\u9fff]/.test(v);
    const latinWords = (v.match(/[A-Za-z]{2,}/g) || []).length;
    if (!hasHan && latinWords > 0) errs.push(`zh value looks untranslated: ${k} = "${v}"`);
  }
  if (errs.length) { console.error("\ni18n lint failed:"); errs.forEach((e) => console.error("  " + e)); process.exit(1); }
  console.log(`  i18n lint passed: ${Object.keys(maps[a]).length} keys, both locales`);
}

/* Noto Serif SC is cut to exactly the characters the content uses — the full face is 25 MB
   per weight and could never be served. The cost of that is a trap: add one Chinese
   character to content/zh.json and it has no glyph in the served font, so the browser walks
   on to Songti SC and the page shows a single character in a different typeface. Nobody
   catches that in review.

   tools/build-fonts.py writes what it actually cut, intersected with the unicode-range each
   @font-face declares, to assets/fonts/fonts.json. This refuses to build once the content
   has outgrown it, and names the character and the key it came from. Same idea for the
   files themselves: a 404 on a font is invisible on screen, it just looks like a fallback. */
function fontCoverageLint(all) {
  const errs = [];
  if (!existsSync(join(ROOT, "assets/fonts/fonts.json"))) {
    console.error("\nfont coverage lint failed:");
    console.error("  assets/fonts/fonts.json is missing — run: python3 tools/build-fonts.py");
    process.exit(1);
  }
  const fonts = read("assets/fonts/fonts.json");
  for (const f of fonts.faces)
    if (!existsSync(join(ROOT, "assets/fonts", f.file)))
      errs.push(`face file missing: assets/fonts/${f.file}`);

  /* `covered` is sorted inclusive [lo, hi] runs — 1300-odd codepoints once the wide
     U+4E00-9FFF declaration is intersected with what was really cut, so a flat Set is
     cheaper than parsing a font binary here and cheaper than searching the runs. */
  const covered = new Set();
  for (const [lo, hi] of fonts.covered) for (let c = lo; c <= hi; c++) covered.add(c);

  /* Same traversal as content_codepoints() in tools/build-fonts.py: every string value,
     no key skipped. Control characters are not glyphs, so they are not the gate's business. */
  const seen = new Map();
  const walk = (v, where) => {
    if (typeof v === "string") {
      for (const ch of v) {
        const cp = ch.codePointAt(0);
        if (cp >= 0x20 && !covered.has(cp) && !seen.has(cp)) seen.set(cp, where);
      }
    } else if (v && typeof v === "object")
      for (const [k, x] of Object.entries(v)) walk(x, where ? `${where}.${k}` : k);
  };
  for (const [name, c] of Object.entries(all)) walk(c, name);

  for (const [cp, where] of [...seen.entries()].sort((a, b) => a[0] - b[0]))
    errs.push(`U+${cp.toString(16).toUpperCase().padStart(4, "0")} "${String.fromCodePoint(cp)}" `
      + `at ${where} is in no vendored face — it would fall back to a system typeface`);

  if (errs.length) {
    console.error("\nfont coverage lint failed:");
    errs.forEach((e) => console.error("  " + e));
    console.error("  fix: python3 tools/build-fonts.py   (re-cuts the subsets and the manifest)");
    process.exit(1);
  }
  console.log(`  font coverage passed: ${covered.size} codepoints across ${fonts.faces.length} faces`);
}

const shared = read("content/shared.json");
const content = Object.fromEntries(LOCALES.map(({ locale }) => [locale, read(`content/${locale}.json`)]));
const manifest = existsSync(join(ROOT, "assets/web/manifest.json")) ? read("assets/web/manifest.json") : { images: [] };

console.log("building…");
i18nLint(content);
fontCoverageLint({ ...content, shared });
const figures = await loadFigures();

rmSync(DIST, { recursive: true, force: true });
mkdirSync(DIST, { recursive: true });

for (const { locale, lang, alt } of LOCALES) {
  const html = render({ content: content[locale], shared, locale, lang, manifest, figures, altLocale: alt });
  mkdirSync(join(DIST, locale), { recursive: true });
  writeFileSync(join(DIST, locale, "index.html"), html);
  console.log(`  /${locale}/index.html  ${(html.length / 1024).toFixed(0)} KB`);
}

/* The root is the hreflang x-default page and the ONLY page that redirects. A visitor who
   opens /en/ or /zh/ directly, or who has just clicked the language toggle, must stay put. */
const B = shared.site.base || "";
writeFileSync(join(DIST, "index.html"), `<!doctype html>
<html lang="en">
<head><meta charset="utf-8"><title>${shared.brand.name}</title>
<link rel="alternate" hreflang="en" href="${shared.site.domain}${B}/en/">
<link rel="alternate" hreflang="zh-Hans" href="${shared.site.domain}${B}/zh/">
<link rel="alternate" hreflang="x-default" href="${shared.site.domain}${B}/">
<script>
(function(){try{var s=localStorage.getItem('jj-lang');if(s==='en'||s==='zh'){location.replace('${B}/'+s+'/'+location.hash);return}}catch(e){}
var l=(navigator.languages||[navigator.language||'en']);
for(var i=0;i<l.length;i++){if(/^zh/i.test(l[i])){location.replace('${B}/zh/'+location.hash);return}}
location.replace('${B}/en/'+location.hash);})();
</script></head>
<body><noscript><ul><li><a href="${B}/en/">English</a></li><li><a href="${B}/zh/">中文</a></li></ul></noscript></body>
</html>`);

writeFileSync(join(DIST, "sitemap.xml"), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${LOCALES.map(({ locale }) => `  <url><loc>${shared.site.domain}${B}/${locale}/</loc>
${LOCALES.map((o) => `    <xhtml:link rel="alternate" hreflang="${o.lang}" href="${shared.site.domain}${B}/${o.locale}/"/>`).join("\n")}
    <xhtml:link rel="alternate" hreflang="x-default" href="${shared.site.domain}${B}/"/>
  </url>`).join("\n")}
</urlset>`);
writeFileSync(join(DIST, "robots.txt"), `User-agent: *\nAllow: /\nSitemap: ${shared.site.domain}${B}/sitemap.xml\n`);

cpSync(join(ROOT, "src/styles"), join(DIST, "styles"), { recursive: true });
cpSync(join(ROOT, "src/app.js"), join(DIST, "app.js"));
for (const d of ["web", "brand"]) {
  if (existsSync(join(ROOT, "assets", d))) cpSync(join(ROOT, "assets", d), join(DIST, "assets", d), { recursive: true });
}
/* Fonts are hand-picked rather than copied wholesale: assets/fonts/source/ holds 26 MB of
   upstream variable TTFs (git-ignored, the input to tools/build-fonts.py) and must never
   reach dist/. The OFL files do travel with the subsets — redistributing an OFL face
   without its licence is not allowed. fonts.json and the README stay out; they are build
   inputs and documentation, not something to serve. */
mkdirSync(join(DIST, "assets/fonts"), { recursive: true });
for (const f of readdirSync(join(ROOT, "assets/fonts"))) {
  if (f.endsWith(".woff2") || /^OFL.*\.txt$/.test(f))
    cpSync(join(ROOT, "assets/fonts", f), join(DIST, "assets/fonts", f));
}
console.log("  assets, styles, sitemap, robots copied");
console.log("done → dist/");
