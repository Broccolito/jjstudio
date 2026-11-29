/* The portfolio sequence — docs/design/equipment-and-scenarios.md §7.6, and the recipe
   check that is §8.2 gate 6.

   Build-time only; nothing here is shipped to the browser.

   Why this is a data file. The owner has deferred the final photograph selection to a later
   brief (CLAUDE.md §8), so the selection has to be editable without touching layout code.
   Everything below the SEQUENCE constant is derivation and checking: change a slug, run the
   build, and either the page re-lays itself or the build tells you which rule the new row
   breaks.

   Nothing here reads a photograph's orientation from its filename or guesses an aspect
   ratio. Both come from assets/web/manifest.json, which tools/build-images.py writes from
   the originals — so a frame replaced by one of the other orientation fails the recipe
   check rather than quietly ruining a row. */

/* ---- the sequence -------------------------------------------------------

   Three chapters, nine spreads, 21 plates, in the order §7.6 fixed. Two corrections its
   author made are carried here and must survive any re-selection:

   1. A frame appears ONCE on the page. The Proof uses two portfolio frames as evidence and
      the run uses seven; the first draft of this sequence repeated four of them. A visitor
      who meets the same photograph twice reads the second one as filler and stops
      believing the first. graduation/7n1a7717 is the single allowed repeat — it is K5 in
      the run, graduation has exactly six frames, and the mosaic needs exactly six.
   2. The chapter numerals number THIS section's chapters and claim nothing else. The
      portfolio designer meant them to match numerals in Services; Services prints none,
      and Family is its fourth service, not its third.

   `cat` joins to services.<cat>.title / .line for the chapter head, and to
   portfolio.alt.<cat> for the alt text, so a chapter needs no copy of its own. */

export const SEQUENCE = [
  {
    cat: "graduation",
    spreads: [
      /* One sitter, one afternoon, six frames: the only set on the page that can carry a
         mosaic, and the only shape that keeps six near-identical portraits from reading as
         a contact sheet. The two arcade frames (7717 ivy walk, 8230 arcade) are the two
         big plates, which keeps them apart. */
      { kind: "mosaic", plates: ["7n1a7717", "7n1a8052", "7n1a8092", "7n1a8789", "7n1a8850", "7n1a8230"] },
    ],
  },
  {
    cat: "wedding",
    spreads: [
      /* L P then P L: the landscape swaps sides, so the eye makes one soft S down the
         chapter while both page edges stay straight (§7.5). */
      { kind: "row", plates: ["7n1a1764", "7n1a1744"] },   // garden bench, the same couple seated
      { kind: "row", plates: ["7n1a1909", "dsc04171"] },   // staircase, the family on the steps
      { kind: "row", plates: ["lu-joe24", "lu-joe32", "lu-joe57"] },  // the strip, last in the chapter
    ],
  },
  {
    cat: "family",
    spreads: [
      { kind: "row", plates: ["7n1a8230", "7n1a7987"] },   // the lake, mother and daughter
      { kind: "row", plates: ["7n1a0722", "7n1a0737", "7n1a6857", "7n1a7444"] },  // toddler pair, newborn pair
      { kind: "row", plates: ["7n1a8558", "7n1a8355"] },   // dusk lift, and the hat
    ],
  },
];

/* §7.6. Not a general escape hatch: each entry is a frame that earns its second place, and
   gate 5 in src/build.mjs holds the same list for the built HTML. */
export const REPEAT_ALLOW = new Set(["graduation/7n1a7717"]);

/* ---- the recipes --------------------------------------------------------

   §7.2 is the one rule: a spread is one row of plates that share one exact height and fill
   all twelve columns flush on both edges. Because every portfolio frame is exactly 3:2 or
   2:3, that needs no cropping and no JavaScript — a landscape is always 2.25× the width of
   a portrait beside it, each figure gets `flex: <aspect> 1 0`, and the row height falls out
   as (width − gaps) ÷ Σaspect.

   Which means the only thing that can go wrong is the MIX. Σaspect is what sets the row's
   height, so an unlisted pattern is not a style slip: it is a row at a height the section's
   rhythm has no place for. Three sizes are deliberate — large, medium, small — and the
   table below is the whole set of ways to reach them.

   `at` is where in a chapter the recipe may stand: the strip is a cadence and only closes
   a chapter; a lone landscape can only open one. `h` is the measured row height at a
   1440px window (content 1296, gutter 28.8), printed by the build so the three sizes stay
   visible as numbers rather than as intentions. */

export const RECIPES = {
  PPP:    { at: "any",  note: "three portraits" },
  LP:     { at: "any",  note: "the workhorse" },
  PL:     { at: "any",  note: "the workhorse, mirrored" },
  PPPP:   { at: "any",  note: "four portraits" },
  PPL:    { at: "any",  note: "two portraits and a landscape" },
  LPP:    { at: "any",  note: "a landscape and two portraits" },
  LL:     { at: "any",  note: "two landscapes" },
  LLL:    { at: "last", note: "the strip" },
  L:      { at: "first", note: "a landscape opener" },
  mosaic: { at: "any",  note: "six portraits, two big and four small" },
};

/* §7.3 names these explicitly, and each one is a row the eye reads as a mistake rather
   than as a decision. A lone portrait leaves half the page empty — it is the current
   layout's whole problem. P P is two portraits at 1.5× the height of the row above with
   nothing to hold the middle. Σ above 4.5 is a strip of postage stamps. */
const REFUSED = { P: "a lone portrait", PP: "two portraits alone" };
const SUM_MAX = 4.5;

/* ---- geometry -----------------------------------------------------------

   Two window widths matter, and neither is a guess:

   - 1440px is where the section was designed and where §7.3's heights were quoted. The
     grid's own tokens put the content box at 1440 − 2×clamp(20px, 5vw, 96px) = 1296 and
     the gutter at clamp(16px, 2vw, 32px) = 28.8. Used only to print heights.
   - 1408px is the WIDEST a spread can ever be: .grid caps at max-inline-size 1600 and the
     margin caps at 96, so beyond 1920 nothing grows. Used for `sizes`, where over-stating
     a width costs the visitor bandwidth and under-stating it costs them sharpness.

   Under 600px the spread wraps (§7.7) and a plate is one of two widths: the whole content
   box, or half of it less a gap. 540 is the content box at the 599px edge of that range
   (599 − 2×29.95); a 390px phone is 350, so 540 is the ceiling, which is the number
   `sizes` wants. */
const W_1440 = 1296, GUTTER_1440 = 28.8;
const W_MAX = 1408;
const PHONE_W = { full: 540, half: 262 };

/* Where a plate goes when the spread wraps, under 600px (§7.7). A landscape is always
   alone at full width. A portrait beside a landscape goes full width too — a 2:3 frame at
   half the width of a phone is a thumbnail. Portraits that sit together on desktop go
   two-up, which only works for an even run: an odd one would leave a half-width plate with
   nothing beside it, and the rule that every edge stays flush is the whole point. */
function phoneWidth(pattern, kind, i) {
  if (kind === "mosaic") return i === 0 || i === 5 ? "full" : "half";
  if (pattern[i] === "L") return "full";
  let a = i, b = i;
  while (a > 0 && pattern[a - 1] === "P") a--;
  while (b < pattern.length - 1 && pattern[b + 1] === "P") b++;
  const run = b - a + 1;
  return run >= 2 && run % 2 === 0 ? "half" : "full";
}

/* The row height a spread takes at a 1440px window, printed by the build.

   For a flex row it is §7.2's one line of arithmetic. For the mosaic it is the height of
   either big plate, which the nested construction in src/styles/plates.css makes equal to
   the height of the two small rows plus the gap between them — see the comment there for
   why the gap is a multiple of the gutter and not a space token. */
function rowHeight(sp) {
  const cells = sp.kind === "mosaic" ? 3 : sp.aspects.length;
  return (W_1440 - (cells - 1) * GUTTER_1440) / sp.sum;
}

/* The mosaic's middle cell grows as if it were one more portrait: its flex factor is the
   mean aspect of the four small plates, which is what makes the two big plates and the two
   small rows resolve to the same height with no crop anywhere (see plates.css). */
const mosaicMid = (sp) => sp.aspects.slice(1, 5).reduce((a, b) => a + b, 0) / 4;

/* A plate's share of its row, as a fraction. For a flex row this is exactly aspect ÷ Σ
   once the gaps are taken out; the gaps are left in deliberately, so the number is a
   hair high rather than a hair low. The mosaic is a 12-column grid inside the spread: a
   big plate spans 4 columns and 2 rows, a small one spans 2. */
const share = (sp, i) => (sp.kind === "mosaic"
  ? (i === 0 || i === 5 ? 1 / 3 : 1 / 6)
  : sp.aspects[i] / sp.sum);

/* Which srcset candidates a plate can actually use.

   §7.7 says to drop the 2400w candidate for any plate narrower than half the row. The
   reason generalises — a candidate wider than the widest file a plate can ever want is
   page weight and nothing else — so the cap is computed per plate instead of being a rule
   about one width.

   The two factors are not the same number, and neither is a guess:

   - 1.6 on the desktop width. A 2× display at 1920 would ask a 974px plate for 1948px and
     take the 2400w file, which is about 350KB of AVIF for a photograph that is already
     sharp at 1600w. 1.6× of a 3:2 frame in AVIF is not distinguishable from 2× at this
     size, and the saving is in what the visitor downloads, not in the HTML.
   - 2 on the phone width, where it is not optional: phones are 2× and 3× devices and a
     plate there is the width of the screen, so a candidate under 2× is visibly soft on the
     thing most people hold.

   Everything at or below the cap stays. Those are the candidates a 1× desktop, a narrow
   window and a small phone really pick. */
function candidates(img, sh, phone) {
  const need = Math.max(1.6 * sh * W_MAX, 2 * PHONE_W[phone]);
  const cap = img.widths.find((w) => w >= need) ?? img.widths[img.widths.length - 1];
  return img.widths.filter((w) => w <= cap);
}

/* The `sizes` attribute, per §7.7. Two branches and no more: the wrapped phone layout, and
   everything above it where the plate is its share of a row that grows with the window
   until the grid's own cap stops it. */
function sizesAttr(sh, phone) {
  const vw = (sh * 90).toFixed(1).replace(/\.0$/, "");
  const px = Math.round(sh * W_MAX);
  return `(max-width:599px) ${phone === "full" ? "100vw" : "50vw"}, min(${vw}vw, ${px}px)`;
}

/* ---- derivation and checking -------------------------------------------- */

/* Resolves SEQUENCE against the image manifest and refuses to return anything it cannot
   vouch for. This is §8.2 gate 6, and it is a gate rather than a review note for the
   reason trap 15 records: a loader that returns empty when its input is missing will ship.
   An unknown slug, a chapter with no spreads, a frame the Proof or the run already used,
   or a mix §7.3 does not list all stop the build with the chapter and the slug named.

   `spokenFor` is the set of "<cat>/<slug>" the rest of the page has already spent —
   page.mjs builds it from the Proof's pair and the run's slots, so this check and gate 5
   on the built HTML cannot disagree about what is in use. */
export function loadPlates(manifest, { spokenFor = new Set() } = {}) {
  const errs = [];
  const images = manifest.images || [];
  const find = (cat, slug) => images.find((i) => i.category === cat && i.slug === slug);
  const used = new Map();
  let n = 0;

  if (!SEQUENCE.length) throw new Error("src/plates.mjs: SEQUENCE is empty — the portfolio would render three empty chapters");

  const chapters = SEQUENCE.map((ch, ci) => {
    const where = `chapter ${ci + 1} (${ch.cat})`;
    if (!ch.spreads || !ch.spreads.length) errs.push(`${where} has no spreads — §7.4 never renders an empty chapter`);

    const spreads = (ch.spreads || []).map((sp, si) => {
      const at = si === 0 ? "first" : si === ch.spreads.length - 1 ? "last" : "mid";
      const imgs = sp.plates.map((slug) => {
        const img = find(ch.cat, slug);
        if (!img) errs.push(`${where}: ${ch.cat}/${slug} is not in assets/web/manifest.json`);
        const key = `${ch.cat}/${slug}`;
        used.set(key, (used.get(key) || 0) + 1);
        if (spokenFor.has(key) && !REPEAT_ALLOW.has(key))
          errs.push(`${where}: ${key} is already used elsewhere on the page`
            + " — one frame, one place (§7.6). Choose another frame or allowlist it.");
        return img;
      });
      if (imgs.some((i) => !i)) return null;

      const pattern = sp.kind === "mosaic" ? "mosaic"
        : imgs.map((i) => (i.orientation === "landscape" ? "L" : "P")).join("");
      const aspects = imgs.map((i) => i.orig.w / i.orig.h);
      /* Σaspect is the number that sets the row's height, so for the mosaic it is the
         three-cell sum — two big portraits and the middle column, which grows as one more
         portrait — and not the sum of all six frames. */
      const mid = sp.kind === "mosaic" ? mosaicMid({ aspects }) : 0;
      const sum = sp.kind === "mosaic"
        ? aspects[0] + mid + aspects[5]
        : aspects.reduce((a, b) => a + b, 0);

      if (sp.kind === "mosaic" && imgs.some((i) => i.orientation !== "portrait"))
        errs.push(`${where} spread ${si + 1}: the mosaic takes six portraits (§7.3)`);
      if (sp.kind === "mosaic" && imgs.length !== 6)
        errs.push(`${where} spread ${si + 1}: the mosaic takes exactly six plates, not ${imgs.length}`);

      const recipe = RECIPES[pattern];
      if (!recipe) {
        errs.push(`${where} spread ${si + 1}: ${REFUSED[pattern] ? `${pattern} is ${REFUSED[pattern]}` : `"${pattern}" is not a recipe`}`
          + ` — §7.3 allows ${Object.keys(RECIPES).join(", ")}`);
      } else if (recipe.at !== "any" && recipe.at !== at) {
        errs.push(`${where} spread ${si + 1}: "${pattern}" (${recipe.note}) may only be a`
          + ` chapter's ${recipe.at} spread (§7.3), and it is ${at === "mid" ? "in the middle" : `the ${at} of ${ch.spreads.length}`}`);
      }
      if (sum > SUM_MAX + 1e-9)
        errs.push(`${where} spread ${si + 1}: Σaspect is ${sum.toFixed(2)}, over ${SUM_MAX} (§7.3)`);

      const out = { kind: sp.kind, pattern, sum, mid, aspects, plates: [] };
      out.plates = imgs.map((img, i) => {
        const sh = share(out, i);
        const phone = phoneWidth(pattern, sp.kind, i);
        return {
          img, n: ++n, i, aspect: aspects[i], share: sh, phone,
          big: sp.kind === "mosaic" && (i === 0 || i === 5),
          widths: candidates(img, sh, phone),
          sizes: sizesAttr(sh, phone),
        };
      });
      out.height1440 = rowHeight(out);
      return out;
    });

    return { cat: ch.cat, n: ci + 1, spreads };
  });

  for (const [key, count] of used)
    if (count > 1) errs.push(`${key} appears ${count} times in SEQUENCE — one frame, one place (§7.6)`);

  if (errs.length) {
    console.error("\ngate 6, spread recipes failed:");
    errs.forEach((e) => console.error("  " + e));
    process.exit(1);
  }
  return { chapters, count: n };
}
