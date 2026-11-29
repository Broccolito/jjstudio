/* Build two real static pages from one content source.
   Text is in the HTML at first paint, so crawlers, link previews and the animation code
   never wait on a dictionary — which is why this is a build step and not a client-side
   string swap. */
import { readFileSync, writeFileSync, mkdirSync, cpSync, existsSync, readdirSync, rmSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { createHash } from "node:crypto";
import { render, PROOF_PAIR } from "./page.mjs";
import { loadFrames } from "./scenes/frames.mjs";
import { loadPlates } from "./plates.mjs";
import { LANES, POSES } from "./scenes/run.mjs";
import * as stage from "./scenes/stage.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const DIST = join(ROOT, "dist");
const read = (p) => JSON.parse(readFileSync(join(ROOT, p), "utf8"));

const LOCALES = [
  { locale: "en", lang: "en", alt: "zh_CN" },
  { locale: "zh", lang: "zh-Hans", alt: "en_US" },
];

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
  const ALLOW_LATIN = /^(meta\.og_locale|nav\.lang_switch|hero\.photographer_caption|about\.headline|footer\.built|contact\.instagram_label|contact\.instagram_handle)$/;
  for (const [k, v] of Object.entries(maps.zh || {})) {
    if (typeof v !== "string" || ALLOW_LATIN.test(k)) continue;
    const hasHan = /[\u4e00-\u9fff]/.test(v);
    const latinWords = (v.match(/[A-Za-z]{2,}/g) || []).length;
    if (!hasHan && latinWords > 0) errs.push(`zh value looks untranslated: ${k} = "${v}"`);
  }
  if (errs.length) { console.error("\ni18n lint failed:"); errs.forEach((e) => console.error("  " + e)); process.exit(1); }
  console.log(`  i18n lint passed: ${Object.keys(maps[a]).length} keys, both locales`);
}

/* Noto Sans SC is cut to exactly the characters the content uses — the full face is 18 MB
   and could never be served. The cost of that is a trap: add one Chinese character to
   content/zh.json and it has no glyph in the served font, so the browser walks on to
   PingFang SC and the page shows a single character in a different typeface. Nobody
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

/* ===============================================================================
   THE RUN'S BUILD GATES — docs/design/equipment-and-scenarios.md §8.2, plus gate 9 from
   docs/design/dark-and-type.md §3.5.

   Each one fails the build with the key or the file named. They are here rather than in
   review because every one of them guards a claim published under Jake's name: a number
   nobody read off a file, a brand nobody confirmed, a model name that is a guess, a flag
   that shipped by accident. The i18n lint and the font coverage gate above are the
   pattern; trap 15 is the reason.
   =============================================================================== */

const fail = (name, errs) => {
  if (!errs.length) return 0;
  console.error(`\n${name} failed:`);
  errs.forEach((e) => console.error("  " + e));
  process.exit(1);
};

/* Walks every string in a content tree, with its dotted key. */
function strings(o, p = "", out = []) {
  for (const [k, v] of Object.entries(o)) {
    if (k.startsWith("_")) continue;
    const kk = p ? `${p}.${k}` : k;
    if (typeof v === "string") out.push([kk, v]);
    else if (v && typeof v === "object") strings(v, kk, out);
  }
  return out;
}

/* GATE 1 (the locale half). No run.* string may carry a typed focal length, f-number or
   ISO value. The four lens NAMES are the allowlist — they name a lens, not an exposure —
   together with the constant-aperture wording on the ruler's bar labels. Everything else
   that looks like a capture number has to be a {placeholder} that frames.mjs fills.

   The output half of this gate is below: a page that still holds a brace shipped a
   template, and a page that holds a capture number no slot supplied cannot be caught
   from the locale files alone. */
const LENS_NAMES = /\b(24-70|70-200|18-300|85)\s*mm\b/g;
const APERTURE_WORDING = /^run\.ruler\.(zoom|long_zoom|prime)$/;
function gateCaptureNumbers(content) {
  const errs = [];
  for (const [loc, c] of Object.entries(content))
    for (const [k, v] of strings(c)) {
      if (!k.startsWith("run.")) continue;
      let s = v.replace(/\{[a-z][a-z0-9_]*\}/gi, "·").replace(LENS_NAMES, "·");
      if (APERTURE_WORDING.test(k)) s = s.replace(/f\s*\/\s*[\d.]+/g, "·");
      const found = [
        ...(s.match(/\d+(\.\d+)?\s*mm/gi) || []),
        ...(s.match(/f\s*\/\s*\d/gi) || []),
        ...(s.match(/ISO\s*\d/gi) || []),
        ...(s.match(/\b1\s*\/\s*\d{2,}/g) || []),
      ];
      if (found.length)
        errs.push(`${loc}.${k} types a capture number (${found.join(", ")})`
          + ` — it must come from frames.mjs as a placeholder`);
    }
  return fail("gate 1, capture numbers", errs);
}

/* GATE 2. No lighting, modifier or support brand in either locale file, in Latin or in
   Chinese. Camera and lens names may appear only in content/shared.json. The one
   exception is 佳能 in run.kit.mount: it is Confirmed, it is how a Chinese reader writes
   Canon, and the alternative is a Latin word with no Han around it. */
const BRANDS = ["Godox", "神牛", "Profoto", "保富图", "Elinchrom", "爱玲珑", "Broncolor",
  "布朗", "Neewer", "纽尔", "Aputure", "爱图仕", "Nanlite", "南光", "Yongnuo", "永诺",
  "Manfrotto", "曼富图", "Gitzo", "捷信", "Benro", "百诺", "Sirui", "思锐", "Speedlite"];
const BRAND_ALLOW = /^run\.kit\.mount$/;
function gateBrands(content) {
  const errs = [];
  for (const [loc, c] of Object.entries(content))
    for (const [k, v] of strings(c)) {
      if (BRAND_ALLOW.test(k)) continue;
      for (const b of BRANDS)
        if (v.toLowerCase().includes(b.toLowerCase()))
          errs.push(`${loc}.${k} names "${b}" — lighting, modifiers and supports are`
            + ` brand-Unknown in docs/brief/equipment-inventory.md and stay generic`);
    }
  return fail("gate 2, brand denylist", errs);
}

/* GATE 4. The flags live in shared.json and their state is printed on every run, so that
   nobody ships one by accident. Each withholds a claim until Jake confirms it. */
const FLAGS = ["dual_card_confirmed", "r6ii_listed", "long_zoom_listed", "pixcake_listed"];
function gateFlags(shared) {
  const f = (shared.run || {}).flags;
  if (!f) throw new Error("content/shared.json: run.flags is missing (§8.2 gate 4)");
  const missing = FLAGS.filter((k) => typeof f[k] !== "boolean");
  if (missing.length)
    throw new Error(`content/shared.json: run.flags.${missing.join(", ")} must be true or false`);
  console.log(`  run flags: ${FLAGS.map((k) => `${k}=${f[k]}`).join("  ")}`);
  return f;
}

/* GATE 3. A gear entry whose confidence is "derived" may be printed only through its
   generic description KEY — locale text — and never through a name shared.json holds for
   it. The 70-200 is the live case: Jake said he owns one, only one Canon product matches,
   and it is absent from all 37 frames — so the ruler says "70-200mm, f/2.8 throughout"
   and the RF model name stays in shared.json until he confirms it.

   IT TESTS EVERY NAME FORM, NOT JUST `label`, BECAUSE THE PAGE HAS NEVER PRINTED A
   LABEL. This gate read `html.includes(g.label)` and no `gear.*.label` reaches either
   locale page: the readout, the captions and the kit line all print `short`. So the one
   gate standing behind "never print an equipment brand or model Jake did not confirm"
   could not fail — flipping any entry in the kit to `derived` left the build green, and
   that was true of the four shorts the page does print (24-70 f/2.8, 85 f/2, a6300,
   18-300). Every string field on the entry is now tested, so a field added later is
   covered without anyone remembering to add it here.
   Proved by breaking it on purpose, which is the standard every other gate here was held
   to: flipping `a6300.confidence` to `derived` in a scratch copy of shared.json fails the
   build with `gate 3: /en/ prints gear.a6300.short "a6300"`, and the same flip left the
   old test green because "Sony a6300" is not on the page either. The 70-200 — the one
   entry that really is derived — still passes, because its own short is not printed
   anywhere: the ruler that will print it is track R and has not landed.
   GATE 5. No (category, slug) is rendered twice on the page. photo() emits exactly one
   <img src> per photograph, which is what this counts.
   GATE 7. No <text> and no <title> inside any <svg>, in either locale's output.
   GATE 8. A built locale page is at most 120KB uncompressed.
   GATE 1, the output half. No brace survived into the page, and no capture number
   reached it from anywhere but frames.mjs. */
const FRAME_ONCE_ALLOW = new Set(["graduation/7n1a7717"]);
const WEIGHT_LIMIT = 120 * 1024;
function gatePage(html, locale, shared) {
  const errs = [];

  for (const [id, g] of Object.entries(shared.gear)) {
    if (g.confidence !== "derived") continue;
    for (const [field, name] of Object.entries(g))
      if (field !== "confidence" && typeof name === "string" && name && html.includes(name))
        errs.push(`gate 3: /${locale}/ prints gear.${id}.${field} "${name}", whose`
          + ` confidence is derived — print its generic description instead`);
  }

  const seen = new Map();
  for (const m of html.matchAll(/assets\/web\/([^/"]+)\/(.+?)-(\d+)\.webp"/g)) {
    const key = `${m[1]}/${m[2]}`;
    seen.set(key, (seen.get(key) || 0) + 1);
  }
  for (const [key, count] of seen)
    if (count > 1 && !FRAME_ONCE_ALLOW.has(key))
      errs.push(`gate 5: /${locale}/ renders ${key} ${count} times — one frame, one place`);

  for (const m of html.matchAll(/<svg\b[\s\S]*?<\/svg>/g))
    if (/<(text|title)[\s>]/.test(m[0]))
      errs.push(`gate 7: /${locale}/ has <text> or <title> inside an <svg>`);

  const brace = html.match(/\{[a-z][a-z0-9_]*\}/i);
  if (brace) errs.push(`gate 1: /${locale}/ still holds the placeholder ${brace[0]}`);

  /* The scrub edition's pose table is a separate file (see the writeFileSync below), so
     the page has to name it. Without this, a page that lost the attribute would render
     the plates edition and nothing would be wrong with it except that the engine would
     never run — which is exactly the silent-empty failure of trap 15. */
  if (!html.includes('data-run-table="')) errs.push(`gate 10: /${locale}/ does not name`
    + " the pose table in data-run-table on #light — the engine would never load");

  /* Bytes, not characters. html.length counts UTF-16 code units, and a Han character is
     one of those and three bytes on disk — which under-reported the Chinese page by 4KB,
     the one page where it matters most. */
  const bytes = Buffer.byteLength(html, "utf8");
  if (bytes > WEIGHT_LIMIT)
    errs.push(`gate 8: /${locale}/index.html is ${(bytes / 1024).toFixed(1)}KB,`
      + ` over the ${WEIGHT_LIMIT / 1024}KB limit`);

  return fail("run build gates", errs);
}

/* GATE 9 (dark-and-type.md §3.5). The stage's tone ramp has to stay above the floor it
   was designed to: a fill at full strength below 1.5:1 against the page ground is
   invisible, which is the whole reason the ramp is overridden on .run at all. And every
   actor the pose table means to be seen is at the 0.40 opacity floor or above — at 0.40
   the ink hairline is 3.4:1 and carries the glyph; below it nothing does. */
function gateContrast(groundHex) {
  const css = readFileSync(join(ROOT, "src/styles/scene.css"), "utf8");
  const lin = (c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
  const lum = (hex) => {
    const v = hex.replace("#", "").match(/../g).map((h) => parseInt(h, 16) / 255);
    return 0.2126 * lin(v[0]) + 0.7152 * lin(v[1]) + 0.0722 * lin(v[2]);
  };
  const ratio = (a, b) => {
    const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p);
    return (x + 0.05) / (y + 0.05);
  };
  const errs = [];
  const ramp = [];
  for (const name of ["tone-0", "tone-1", "tone-2", "tone-3", "sun", "sun-hi"]) {
    const m = css.match(new RegExp(`--${name}:\\s*(#[0-9A-Fa-f]{6})`));
    if (!m) { errs.push(`gate 9: scene.css has no --${name} on .run`); continue; }
    const r = ratio(m[1], groundHex);
    ramp.push(`${name} ${r.toFixed(2)}:1`);
    if (name.startsWith("tone") && r < 1.5)
      errs.push(`gate 9: --${name} is ${r.toFixed(2)}:1 on ${groundHex}, under 1.5:1`);
  }
  for (const [kf, pose] of Object.entries(POSES))
    for (const [lane, kind] of Object.entries(LANES)) {
      if (kind !== "actor") continue;
      const o = pose[lane].o;
      if (o > 0.004 && o < 0.4 - 1e-9)
        errs.push(`gate 9: ${kf}.${lane} is at opacity ${o}, under the 0.40 floor`);
    }
  fail("gate 9, contrast and the opacity floor", errs);
  console.log(`  stage ramp on ${groundHex}: ${ramp.join("  ")}`);
}

/* poseAt exists twice: here in run.mjs for the static plans, and in app.js for the
   runtime (§8.1). They must be byte-identical between the marker comments, or the two
   renderers drift and §8.4's "the live plan equals the static plan at every hold" check
   starts failing for reasons nobody can see.

   Today there is ONE copy: app.js has no runtime for the run yet. That is the honest
   state at step 3 of §8.3, so it is printed rather than treated as a pass — and the
   moment app.js grows a poseAt, with or without the markers, this refuses to build
   unless the text matches. */
function gatePoseAt() {
  const cut = (src, file) => {
    const m = src.match(/\/\* POSEAT:BEGIN[^\n]*\n([\s\S]*?)\/\* POSEAT:END/);
    if (!m) return null;
    return { text: m[1].replace(/^export\s+/gm, ""), file };
  };
  const runSrc = readFileSync(join(ROOT, "src/scenes/run.mjs"), "utf8");
  const appSrc = readFileSync(join(ROOT, "src/app.js"), "utf8");
  const a = cut(runSrc, "src/scenes/run.mjs");
  if (!a) throw new Error("src/scenes/run.mjs: the POSEAT markers are gone");

  const lines = a.text.trim().split("\n").length;
  if (lines > 60)
    throw new Error(`poseAt is ${lines} lines in run.mjs; §8.1 keeps it under 60`);
  for (const banned of [/\bimport\b/, /\bdocument\b/, /\bwindow\b/])
    if (banned.test(a.text))
      throw new Error(`poseAt in run.mjs is not free of DOM and imports (${banned})`);

  const b = cut(appSrc, "src/app.js");
  if (!b) {
    if (/\bposeAt\b/.test(appSrc))
      throw new Error("src/app.js defines poseAt without the POSEAT markers — the"
        + " byte-identity gate cannot see it, so the two copies would drift unchecked");
    console.log(`  poseAt: one copy, ${lines} lines (src/app.js has no runtime for the run yet)`);
    return;
  }
  if (a.text !== b.text)
    throw new Error("poseAt differs between src/scenes/run.mjs and src/app.js."
      + " They must be byte-identical between the markers (§8.1).");
  console.log(`  poseAt: two copies, byte-identical, ${lines} lines`);
}

const shared = read("content/shared.json");
const content = Object.fromEntries(LOCALES.map(({ locale }) => [locale, read(`content/${locale}.json`)]));
/* The browser-chrome colour on a phone has to match the page's ground, and a hex typed
   into the <head> is a second copy of a value that already exists — it would sit there
   looking right long after someone changed the palette. Read it out of tokens.css
   instead, so there is only ever one. */
const groundColour = (() => {
  const css = readFileSync(join(ROOT, "src/styles/tokens.css"), "utf8");
  const m = css.match(/^\s*--paper:\s*(#[0-9A-Fa-f]{3,8})\s*;/m);
  if (!m) throw new Error("src/styles/tokens.css: no --paper value found — <meta name=\"theme-color\"> would be empty");
  return m[1];
})();

/* Trap 15: the old loadFigures() returned empty when its directory was missing and two
   empty section shells reached production because of it. A missing manifest is the same
   failure one level up — every photograph on the page, and now every capture number in
   #light, is joined through it — so its absence stops the build instead of writing a
   page with no pictures in it. */
if (!existsSync(join(ROOT, "assets/web/manifest.json")))
  throw new Error("assets/web/manifest.json is missing — run: python3 tools/build-images.py");
const manifest = read("assets/web/manifest.json");

/* The run's photographs, joined to their EXIF rows. This is the only place on the page
   capture numbers come from (§8.2 gate 1). */
const frames = loadFrames(manifest);

/* GATE 6, the spread recipes (§7.3), and the data half of gate 5.
   loadPlates resolves src/plates.mjs against the manifest and refuses a sequence it cannot
   lay out flush: an unknown slug, a mix of orientations §7.3 does not list, a strip that is
   not a chapter's last spread, Σaspect over 4.5, a chapter with nothing in it, or a frame
   the Proof or the run has already spent. It runs as a gate rather than inside the template
   because a check that only fires while rendering has already written half a page.

   The heights are printed because §7.3's three deliberate sizes are the whole argument of
   the layout, and a sequence edit that flattens them into one size would otherwise look
   fine in the build log. */
function gateSpreads(manifest, frames) {
  const spokenFor = new Set([
    ...PROOF_PAIR.map(([cat, slug]) => `${cat}/${slug}`),
    ...frames.slots.map((f) => `${f.cat}/${f.slug}`),
  ]);
  const plates = loadPlates(manifest, { spokenFor });
  const rows = plates.chapters.map((ch) => `${ch.cat} ${ch.spreads
    .map((sp) => `${sp.pattern}@${Math.round(sp.height1440)}`).join(" ")}`);
  console.log(`  gate 6, spread recipes passed: ${plates.count} plates,`
    + ` ${plates.chapters.length} chapters — ${rows.join(" · ")} (px at 1440)`);
  return plates;
}

console.log("building…");
i18nLint(content);
/* The content gates run BEFORE the font coverage lint. A brand name in a Chinese string
   is a brand name, and the subset almost certainly has no glyph for it, so with the font
   gate first the build reports a missing codepoint and the real problem is two screens
   further up. */
gateCaptureNumbers(content);
gateBrands(content);
gateFlags(shared);
fontCoverageLint({ ...content, shared });
gateContrast(groundColour);
gatePoseAt();
const plates = gateSpreads(manifest, frames);

/* A content stamp on the two files that change most, so a browser cannot serve a stale
   runtime against a new page. An ES module is cached hard: three successive verification
   loads during step 4 of §8.3 ran an app.js that was two edits old, and the symptom was a
   stack trace pointing at code that had already been fixed — trap 7 with a module in
   place of a hash. Eight hex characters of the two files' own bytes: it changes only when
   they do, so a deploy that touches neither keeps every cache warm. */
const assetV = createHash("sha256")
  .update(readFileSync(join(ROOT, "src/app.js")))
  .update(readFileSync(join(ROOT, "src/styles/scene.css")))
  .digest("hex").slice(0, 8);

rmSync(DIST, { recursive: true, force: true });
mkdirSync(DIST, { recursive: true });

for (const { locale, lang, alt } of LOCALES) {
  const html = render({ content: content[locale], shared, locale, lang, manifest, altLocale: alt, groundColour, frames, plates, assetV });
  mkdirSync(join(DIST, locale), { recursive: true });
  gatePage(html, locale, shared);
  writeFileSync(join(DIST, locale, "index.html"), html);
  console.log(`  /${locale}/index.html  ${(Buffer.byteLength(html, "utf8") / 1024).toFixed(1)} KB`);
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

/* The pose table (§4.1), as one JSON file rather than inline in both pages.

   §6.1 says "the pose table is emitted once as <script type=\"application/json\">", and
   this is a deliberate departure from it. Written into the page it is 12.8KB per locale,
   which put /en/ at 120.4KB against gate 8's 120KB limit; §10.1's own estimate for it was
   5KB, so the budget it was weighed against never existed. Out here it costs the page
   nothing, and — the better half of the trade — it is fetched only by a visitor who gets
   the scrub or step edition. The plates edition, which is what a crawler, a visitor
   without JavaScript and anyone with reduced motion gets, no longer carries 12.8KB of
   choreography it never reads.

   The page names this file in data-run-table on #light, so no path logic lives in app.js
   and the GitHub Pages base path keeps coming from content/shared.json alone (trap 9). */
const runTable = stage.compactTable({ fnum: stage.fnumTable(frames) });
writeFileSync(join(DIST, "run-table.json"), runTable);
{
  /* Trap 15, twice over. A loader that returns empty when its input is missing will ship,
     so the build checks both ends of this file: that what was written parses and holds
     the four things poseAt needs, and that both pages actually point at it. A deploy that
     dropped it would otherwise show the plates edition with no engine and say nothing. */
  const t = JSON.parse(runTable);
  for (const k of ["poses", "windows", "segments", "lanes", "hosts", "glyphs", "fnum"])
    if (!t[k] || !Object.keys(t[k]).length)
      throw new Error(`dist/run-table.json has no ${k} — the scrub edition cannot run`);
  console.log(`  run-table.json  ${(Buffer.byteLength(runTable, "utf8") / 1024).toFixed(1)} KB`
    + `  (${t.lanes.length} lanes, ${Object.keys(t.poses).length} keyframes,`
    + ` ${t.hosts.length} hosts)`);
}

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
