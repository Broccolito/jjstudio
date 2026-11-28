# Dark and type — an amendment to the equipment specification

Written 2026-11-28, the same day as
[`equipment-and-scenarios.md`](equipment-and-scenarios.md), which it amends and does not
replace. Where the two disagree, this one wins. Where this one is silent, that one stands.

Two things changed after that document was written.

1. **The owner set a site-wide dark palette** (commit `4c56ec4`). `--paper` is now
   `#14120E` on every page. That is authoritative and nothing here reverts it.
2. **The commissioner asked for the type to follow nationalgeographic.com** "instead of the
   current serif fonts". The verbatim line is: *"also for font , use the same font from
   this website : https://www.nationalgeographic.com/. isntead of the current sarif fonts"*.
   It still has to be appended to `docs/brief/raw/` before anyone acts on it (build order,
   step 0).

Nothing in this document has been rendered. Every contrast figure is computed from hex
values with the WCAG formula; every font size is an estimate until `tools/build-fonts.py`
runs. What was checked and what was not is said in each place.

## Contents

1. [The typeface decision](#1-the-typeface-decision)
2. [The specimen: showing it before committing to it](#2-the-specimen)
3. [The section amendment](#3-the-section-amendment)
4. [What this does to the rest of the page](#4-the-rest-of-the-page)
5. [Build order](#5-build-order)
6. [Open risks](#6-open-risks)

---

## 0. What was decided, in four sentences

- **Type: Plus Jakarta Sans for Latin, Noto Sans SC for Chinese, one family per script
  for every role.** Newsreader (roman and italic), Inter and Noto Serif SC are retired.
  Four files become three, 706 KB becomes 230 KB. **DM Sans, which this document
  originally chose, was eliminated by the specimen**: it has no `tnum` and no `pnum`, so
  prices and the EXIF readout could never align, and it was the worst width match in the
  field. Section 1 has the measurements.
- **Optical sizing is gone, not delegated.** No face that clears the requirements has an
  `opsz` axis, so all six `font-variation-settings` declarations were deleted rather than
  left to clamp silently. One weight moved: the Chinese display weight, 600 → 400, because
  600 was tuned for a serif and reads heavy on a monoline sans.
- **The section stays on the page's own ground and becomes the only place on the page
  where light is made.** It starts dimmer than anything before it and the visitor's scroll
  switches a light on. Rejected: the "day sheet", a linen-coloured plate crossing the plan
  for the daylight scenes.
- **The stage gets its own tone ramp and a brighter honey, scoped to the stage.** The
  owner's root tokens are not edited, except that the now-redundant `[data-stock="ink"]`
  block is deleted.

Why the day sheet was rejected: it puts a surface at luminance 0.62 across about a third of
the viewport for roughly 200svh, next to the photographs that are the proof, on the day the
owner chose a night palette; it needs every moving actor drawn twice and kept pixel-aligned
across a moving clip edge; and it leaves the night scenes on the old tones, which are the
actual problem (3.3 below).

---

## 1. The typeface decision


**Latin: Plus Jakarta Sans (roman and italic). Chinese: Noto Sans SC.**
Newsreader, Noto Serif SC and Inter are retired. There is no serif left on the site.

The owner asked for the typography of nationalgeographic.com "instead of the current serif
fonts", and then, when told the face is licensed, "or choose the most similar font (in
style)".

National Geographic sets **Geograph**, a geometric sans by Kris Sowersby (Klim Type
Foundry), commissioned in 2016, through their own `GeoBrand` and `GeoEdit` cuts. **Geograph
is licensed. It is not ours. No Geograph file was downloaded to choose this, and none may
ever be shipped.** Its metrics were read off the live site in the browser with canvas
`TextMetrics` at a 1000px font size, which gives units per 1000 em directly and is
comparable with the candidates' binary metrics.

The full specimen is [`type-specimen.html`](type-specimen.html) in this directory — 21 open
faces, every number recomputed in the reader's own browser rather than asserted, each
candidate setting the site's real copy in both languages. Open it before you reopen any of
this.

### What the measurements settled

**Geograph is circular with a low x-height.** x/cap 0.695, `o` ink 532 × 531 units — a true
circle. Klim classify it "Modern: Lineal/Geometric", drawn from "the idealism of Futura and
the pragmatism of Super-Grotesk". It is *not* narrow and *not* squared, which kills the
intuition that a neo-grotesque like Archivo would be close: Archivo's x/cap is 0.767, the
largest x-height error in the field, and its `a` is spurred.

**Plus Jakarta Sans is the closest face that clears the hard requirements.**

| | Geograph | Plus Jakarta Sans |
|---|---|---|
| set width, the site's cover line | — | **+0.5%**, the closest of the field |
| `O` circularity | 0.981 | 0.970 |
| `o` circularity | 1.002 | 0.973 |
| x/cap | 0.695 | 0.719 |
| `tnum` / `pnum` | yes / — | **yes / yes** |
| axes | wght 200–900 | wght 200–800 |

Letter for letter it carries Geograph's tells: a double-storey `a` with **no spur**, a
single-storey `g` with an open hook, a `t` cut at a slant with a curved foot, a splayed
straight `R` leg, a `Q` tail crossing the bowl, a flagged `1` with no foot, a closed `4`.

Four faces score closer on the specimen's composite distance — Gantari, Albert Sans, Outfit
and Sora — and none of them survives contact with the page. Gantari, Albert Sans and Sora
have no `tnum`; Outfit has no italic cut and only 99 of the 128 codepoints of Latin
Extended-A, and its Latin measures 17% too dark beside Han.

**DM Sans is eliminated, and two earlier design passes had chosen it.** It has **no `tnum`
and no `pnum`** — not in any layout table, and not hidden in a stylistic set (`ss07` only
swaps the *shapes* of 1 3 4 6 9). Its figures are proportional with a `1` less than *half*
the width of its `0` (342 against 656 per 1000 em), so the price column and the EXIF
readout could never be made to line up. It is also the worst width match measured, setting
**11.1% narrower** than Geograph. **Do not reopen this one.** If a future pass reaches for
DM Sans again, it is reaching for a face that cannot set a price list.

**The Chinese face was chosen by measured ink, not by name.** The test is apparent colour:
a Latin word has to carry the same weight inside a Han line or it looks pasted in. The
control is Noto Sans SC's *own* Latin against its own Han — the relationship its designers
intended. Rasterised at 19px and counting ink per unit area:

| Latin face | ratio against Noto Sans SC's Han | vs control |
|---|---|---|
| control — Noto Sans SC's own Latin | 0.807 | — |
| **Plus Jakarta Sans** | **0.826** | **+2.4%** |
| Red Hat Text | 0.819 | +1.5% |
| Figtree | 0.909 | +12.7% |
| Archivo | 0.936 | +16.0% |
| Outfit | 0.945 | +17.2% |

Noto *Sans* SC also subsets smaller than Noto *Serif* SC over the same repertoire: 147.4 KiB
against 212.3 KiB for the same job.

**No surviving face has an `opsz` axis.** Of the 21 measured, DM Sans is the only one that
has one, and it fails on figures. The six `font-variation-settings: "opsz" …` declarations
in `src/styles/base.css` were therefore removed rather than retargeted; there was no
version of this change that could have kept them.

### What changed in the stylesheets

- `src/styles/fonts.css` — three `@font-face` rules: Plus Jakarta Sans roman and italic
  (`wght` 200 800, Latin range), Noto Sans SC (`wght` 100 900, CJK range, no Latin).
  `font-display: swap` throughout.
- `src/styles/tokens.css` — `--font-serif` is now **`--font-sans`**; a token named for a
  serif pointing at a geometric sans is a lie the next reader has to discover. `--font-voice`
  and `--font-label` resolve to it.
- The **pull-quote** keeps its own token but no longer its own family. In English the voice
  is the true italic of Plus Jakarta Sans — the only italic on the page. In Chinese it is
  size, measure and full-strength `--ink` against body copy's `--ink-soft`, because
  `:lang(zh-Hans) .voice` turns italic off: Han has no true italic and a synthesised slant
  on Han is a defect. The kai faces that used to sit in the stack (LXGW WenKai, Kaiti SC,
  STKaiti) are gone deliberately — they are macOS-only, so the Chinese pull-quote was a
  different design on a Mac than anywhere else, and a brush face carries nothing like the
  ink weight this pairing was measured against.
- `--font-switch` is new, and it exists for two characters. The English page's only Han is
  中文 in the language switch; in the normal stack those two glyphs made the whole 147 KiB
  Chinese subset eligible, so every English visit downloaded it. That token puts the system
  Chinese sans faces ahead of the vendored one and keeps the vendored one at the end, so
  the switch is free on every platform that ships a CJK font and still never shows tofu.
- `src/styles/base.css` — all six `opsz` declarations removed; `"cv11"` removed from
  `.u-label`, since it was Inter's single-storey `a` and Plus Jakarta Sans has no character
  variants at all.

### The one weight that had to move

Removing `opsz` changes apparent weight, so the scale was re-checked on the dark ground at
1440×900, by eye and by measuring median stem widths on a canvas at the real rendered
sizes.

- **Chinese display: `--wght-display` 600 → 400.** The 600 dates from Noto *Serif* SC,
  where a serif Han at display size needed the weight to hold against Newsreader's
  high-contrast display cut. Noto Sans SC is monoline, and at 600 the Chinese cover
  measured a 14px stem against the English cover's 9px (Plus Jakarta Sans 300 at 126px) —
  a full step bolder than the page it is supposed to match. Measured at 120px: 300 → 6px,
  400 → 10px, 500 → 13px, 600 → 14px. 400 is the match, and it restores the English page's
  own relationship, where the display size is no heavier than the text and size does the
  work.
- **Everything else stayed.** `h2` and `.svc__title` at 350 were tried at 400; at 57px the
  median stem is 5px either way and the two screenshots are indistinguishable, so the
  change was reverted rather than kept as a decision that does nothing. The English display
  weight stays 300, and no `--fs-*` size, line height, tracking or measure was touched.

### What it weighs

| | Latin | CJK | total |
|---|---|---|---|
| before — Newsreader roman + italic, Inter, Noto Serif SC | 476.9 KiB | 212.3 KiB | **689.2 KiB** (706 KB) |
| after — Plus Jakarta Sans roman + italic, Noto Sans SC | 77.3 KiB | 147.4 KiB | **224.8 KiB** (230 KB) |

A 67% cut, and one fewer file. Measured on the built pages: an English first view fetches
338.1 KiB in all, of which 77.3 KiB is font and none of it is Chinese; a Chinese first
view fetches 445.1 KiB, of which 184.5 KiB is font and none of it is the italic.


---

## 2. The specimen — done

> Built and read. `docs/design/type-specimen.html` measures 21 open faces against Geograph,
> read live from the reference with canvas metrics rather than by downloading a file it has
> no licence to. It is what eliminated DM Sans and chose Plus Jakarta Sans. The plan below
> is kept as written, because the next type change should be made the same way.

### The original plan

The owner publishes to `main` and the type change is site-wide, so he sees it before any
tracked file changes. Two stages, neither pushed.

**Stage A: a specimen sheet, in the scratchpad.**

1. Copy `tools/build-fonts.py` to the scratchpad, point `OUT` at a scratch folder, set
   `FACES` to the two new entries, and run it from the repository root. That downloads two
   OFL files from the commit the project already trusts and prints, in one go, the real
   subset sizes, the feature list and the axis check. Nothing in the repository changes.
2. One static `specimen.html` beside those files, on `#14120E`, linking the real
   `src/styles/tokens.css` and using the site's own strings from `content/en.json` and
   `content/zh.json`: the cover headline, one `h2`, one Services block with three prices
   stacked, a lede, a body paragraph, a label row, a pull-quote, and one real photograph
   beside the text.
3. Three columns, English above Chinese in each:
   - A. current (Newsreader, Noto Serif SC, Inter)
   - B. proposed (DM Sans, Noto Sans SC)
   - C. control (Inter, Noto Sans SC)
4. Four decision strips:
   - cover and `h2` at 400 / 500 / 700;
   - the quote as roman 300 against the real DM Sans italic at 300 (load the upstream
     italic file in the scratch folder only, for this strip);
   - one mixed line, a focal length and a price inside a Chinese sentence, to judge the
     stem match across the script boundary;
   - labels at 11px, Inter against DM Sans under `font-optical-sizing: auto`.
5. Capture at 390px and 1440px, on a normal-density display as well as Retina, in Chrome
   and Safari. Wait for the fonts; trap 1 applies to `font-display: swap` as much as to
   reveals.

**Stage B: the actual site, from an unpushed worktree.**

6. In a throwaway worktree, apply 1.8 in full and run `node src/build.mjs`. Serve `dist/`
   locally and capture, in both locales: the cover, Services, one portfolio chapter head
   with its quote line, About, and the contact block. This is what catches the fit
   divisors, the 34ch cover subhead, and line masks clipping descenders.
7. Send the owner and the commissioner the captures and the specimen file with four
   questions: is the sans approved; which headline weight; is the roman quote acceptable;
   does he want to pay Klim for Geograph. To compare with the real face they can type the
   same headline into Klim's own tester for Geograph. We do not render it.
8. Only after a yes does 1.8 land on `main`. Delete the worktree; no branch is left
   behind.

---

## 3. The section amendment

### 3.1 The premise

The specification called the section "the page's one dark passage: a room where the only
light is the light he brings". The first half of that sentence is dead. The second half is
now the whole idea.

**The page is the dark room. This section is the only place on it where light is made.**

Up to here the only bright things have been type and photographs, and neither responds to
the visitor. Here the stage starts dimmer than anything before it, and the visitor's own
scroll switches a light on. For the first 80% of pin A there is no photograph on screen, so
drawn light has the stage alone for about 170svh; the first photograph then develops out of
the page's own dark. The section ends as it began: the sun leaves, the plan sinks back to
page-black, and three battery flashes bring back exactly the K1 light. On a dark page that
ending is no longer a callback. It is the argument.

The contrast the Paper-to-Ink seam supplied across space is supplied across time, inside
the pin.

### 3.2 A correction to how the problem was stated

The figure tones are **not** light-palette values. The specification designed the stage on
the Ink stock, and the owner's new root `--tone-0…3`, `--paper`, `--paper-deep`, `--ink`
and both rules are byte-identical to the old `[data-stock="ink"]` block. The tones did not
break today.

They were already too weak, and the dark page removes the excuse for not noticing. Against
`#14120E` they are 1.25, 1.44, 1.70 and 2.02:1, and every "ghost at 25%" or "bench at 35%"
built on them composites to between 1.05 and 1.21:1, which is invisible.

Second finding: the leftover `[data-stock="ink"]` block now makes `#light` **dimmer** than
the page. It resets `--ink-faint` to `#8B8273` (4.93:1) where the root has `#A69D8D`
(6.97:1), and `--ink-soft` to `#A69D8D` where the root has `#C4BBAA`. In the section about
light, labels are the dimmest on the site. Deleting the block completes the owner's change;
it does not revert any of it.

### 3.3 Tone values, against `#14120E`

The owner's root tokens stay exactly as he wrote them. The stage overrides them once, on
the `.run` container in `src/styles/scene.css`. Custom properties inherit through the
`<use>` host, so one declaration reaches every glyph. `--sun` is consumed only by
`src/styles/scene.css` and `src/scenes/glyphs.mjs`, so overriding it there changes nothing
he has seen.

| Property | Root (unchanged) | On `.run` | Contrast on `#14120E` | Was |
|---|---|---|---|---|
| `--tone-0` | `#2B2620` | **`#3A342C`** | 1.52:1 | 1.25 |
| `--tone-1` | `#363029` | **`#4A4238`** | 1.90:1 | 1.44 |
| `--tone-2` | `#423B32` | **`#5C5346`** | 2.48:1 | 1.70 |
| `--tone-3` | `#4E463B` | **`#6E6454`** | 3.22:1 | 2.02 |
| `--sun` | `#E0B176` | **`#F4CE8A`** | 12.5:1 | 9.55 |
| `--sun-hi` | — | **`#FFF4DC`** (new) | 17.1:1 | — |
| `--accent` | `#C39A72` | not overridden | 7.29:1 | |
| `--ink` | `#F1ECE1` | not overridden | 15.9:1 | |

Why these values:

- **The ramp** is the owner's hue family (warm umber) lifted, with even steps of about
  1.25–1.30 between faces. It has to sit above every floor the plan can have and below the
  light. Against the brightest daylight floor (ink at 0.10, `#2A2823`) the four faces are
  1.20 / 1.49 / 1.95 / 2.53. Against a 90% pool core (`#DEBB7E`) they are 6.7 / 5.4 / 4.1 /
  3.2, dark silhouettes. Lighter and they vanish in the pools; darker and they vanish in
  the room.
- **`--sun`** moves because the dark palette raised `--accent` from `#9C6F49` to
  `#C39A72`, which is 1.31:1 from the old honey at nearly the same hue. "Honey means light,
  walnut means the decision" cannot be read if both are the same tan. At `#F4CE8A` they are
  1.72:1 apart and the honey is visibly yellower.
- **`--sun-hi`** has luminance 0.91 against the type's 0.84. It is the one drawn value on
  the site above the type and is used only at the source of a light.

Ground: the plan sits on `--paper`, not `--paper-deep`. A `#1D1A15` rectangle on a
`#14120E` page is 1.08:1, which reads as a rendering fault rather than a panel, and costs
the tones 8% of their contrast. The plan has no edge; its lit floor is its frame.

### 3.4 The light rule

One rule, added to 3.3 of the specification and to `src/scenes/CONTRACT.md`:

**Nothing drawn on this page is brighter than the type, except light, and light is only
made here.**

Form backs up colour. Honey is always an **area** (a gradient, a face, a wash). Walnut is
always a **line** (wedge edges, corner ticks, band edges, the disc outline). Where the two
tans meet, one glows and one rules.

Light does four things, all of them opacity on fixed elements:

1. **Pool.** `radial-gradient(ellipse 58% 68% at 50% 100%, var(--sun-hi) 0%, var(--sun)
   16%, transparent 72%)`. Pools sit **under** the actors. That gives legibility at every
   strength: in the dark and the penumbra the ink hairline carries the glyph (ink on a 35%
   pool is 6.3:1); in the hot core the hairline drops to 1.55:1 and the tone fill takes
   over as a silhouette. One of the two is always above 3:1. Overlapping pools add by
   ordinary alpha; no blend mode.
2. **Spill.** One element behind the stage, a wide `--sun` radial centred on the subject
   and reaching across the mat and the text column. 0 when no pool is on; 0.07 at a lit
   hold (the page behind the text becomes `#241F17`, type still 13.9:1, `--ink-faint`
   6.1:1); 0.16 for the 240ms of the first Fire only. It is the one moment on the site
   where light leaves its frame. **Scrub mode only**: not in step mode, not in the plates
   edition.
3. **Lit subject.** Each sitter glyph carries one `--sun-hi` crescent on its key side
   whose opacity is the key's strength. The person in the plan is visibly lit by the light
   that was just moved, which is the decision being shown.
4. **Shadow.** The egg's cast shadow and the lit table under it appear *with* the key. On
   a dark page a shadow is evidence that light arrived, and a shadow that exists before any
   light is on is false.

And one rule for everything that is faded:

**Opacity floor.** Any actor meant to be seen is at whole-element opacity 0.40 or more. At
0.40 the ink hairline is 3.4:1 and carries the glyph; the fills sit at 1.15–1.49:1 and are
allowed to be faint. Nothing meant to be seen may rely on a faded fill. This replaces every
25%, 33%, 35%, 12% and 10% in the specification (list in 3.5).

Refused: a lighter ground for the section (reverts the palette in one place, and honey on
a light ground is 1.2–1.7:1); a glow behind photographs (photographs would emit honey,
which breaks the rule that honey is light he placed, and is the "overly fancy" half of the
brief); `mix-blend-mode` or filters on pools; a honey or walnut rule as a section divider.

### 3.5 Section by section

Sections not listed stand as written.

| § | Stands | Changes |
|---|---|---|
| 0, 1 | All of it. Line 111's "the Ink stock is kept" becomes "the id is kept". | |
| 2 (intro) | Five scenes, keyframes, evidence tags, the table. | `data-stock="ink"` is dropped; `id="light"` stays. "The page's one dark passage" is replaced by 3.1 above. |
| 2.1 | Layout and `data-rise`. | "Ink stock" deleted; the head is on the page ground like any section. |
| 2.2 | Every beat, in order. | **K0 is a designed state**, not just a starting pose: actors at 0.40, grid 0, pools 0, spill 0, the mat holding only the egg's base and shadow-side layers. Text at full strength. It lasts about the first 12% of the first segment, and the actors rise 0.40 → 1 across the modelling-lamp window, so the lamp is what lets the room be seen. |
| 2.3 | The interlude, unchanged in content. | Unlit by design: no honey, no spill. Ruler hairlines `--rule-strong`; main bar `--ink` at 0.85; outline bar and hollow dots `--ink-soft`; the 85 tick stays walnut. |
| 2.4 | Every beat. | Light behaviour in scenes 03–05 as in 3.6. |
| 2.5 | | "`--gap-section` of Ink, then the seam back to Paper" becomes: the pin releases **with K7's lights on**, the kicker rises under a lit stage, then `--gap-section` and About on the same ground. No seam, no rule. |
| 2.6 | Unchanged. | |
| 3.1 | Index, columns, readout, text cell, the mat as a fixed 3:2 box in `--paper-deep` with a `--rule` border. | Plan ground is `--paper`. Grid lines drop from `--rule` to ink at 0.06. "Centred on the linen" becomes "centred in the mat". "The focal length in the serif at `--fs-lede`" becomes the text face at weight 500 with tabular figures. |
| 3.2 | The cast, sizes, drawing notes, separate composited elements. | Ambient wash is `--ink`, not a paper-coloured rectangle (paper on paper is nothing). The bench is at 0.40, not 35%. New elements: one spill, one sun sweep, one lit crescent per sitter, one table-light layer on the egg; about 6 nodes on about 50. |
| 3.3 | The honey and walnut rule, the `<use>` rule. | Add the light rule, area-versus-line, and the opacity floor from 3.4. |
| 3.4 | The egg as the stand-in; K1 = K7. | Eight layers instead of six: (1) wall wash, `--sun` at 0.45, K2 only; (2) table light, a flat `--sun` ellipse under the egg, opacity = key × 0.5; (3) cast shadow, a `--paper` ellipse over the table light on the side away from the key, opacity = key; (4) base, `--tone-1`; (5) shadow side, `--tone-0`; (6) key highlight, `--sun-hi` core into `--sun`; (7) fill, **`--tone-3`** (tone-2 over tone-0 was a 1.36:1 lift; tone-3 over tone-0 is 2.1:1, so the fill visibly opens the shadow); (8) rim crescent, `--sun-hi`. |
| 3.5 | All four quantities. | Out-of-focus actors at 0.40, not 33%. The lens-opening disc is a walnut outline with walnut at 0.25 inside, so it reads as a decision growing, not a light. |
| 4.1–4.3 | Unchanged. | |
| 4.4 | Every position. | Rows in 3.6 below. |
| 4.5 | Every window. | T3: "its paper sheet comes down" becomes "the egg loses its layers in reverse and fades"; footprints at 0.40; swung walls at 0.5 of `--rule-strong`, not 12%. T6: "ambient wash falls 0.10 → 0.03" becomes 0.07 → 0.02 with the sun sweep translating off with the disc. T7: rings stay at ink 0.40. |
| 4.6 | Develop and Kicker. Fire at K1 and K2. | **Fire at K7 is one monotonic rise**, not three pulses: key eases up to 0.90, fill to 0.35 starting 180ms later, rim to 0.60 after that, no overshoot and no dip. Three full flashes in 0.54s over a stage-wide spill on a dark page is too close to the flash threshold. The spill pulses once per pin, at K1 only. |
| 4.7 | Unchanged, subject to `tnum` existing (1.8 step 4). | |
| 4.8 | Unchanged. | No spill in step mode. |
| 5 | All of it. | |
| 6.1 | Unchanged. | |
| 6.2 | The table. | Static plans are composed at full lit strength with pools, crescents and table light drawn in. Every "25% ghost" and "ghost outline" is the glyph at 0.40 joined by a `--rule-strong` hairline. The three-egg strip gains a shadow under each egg. No spill, no K0. |
| 7 | All of it; it names no palette value except through tokens (checked by search). | See 4 below for mats. |
| 8.1 | Unchanged. | The stage's CSS lives in `scene.css`, not `base.css`, so it does not collide with the type change. |
| 8.2 | Gates 1–8. | Gate 9: the build computes the contrast of the stage ramp against `--paper` and of every pose-table opacity marked visible, and fails below 1.5:1 for a fill at full strength or below 0.40 for a faded actor. |
| 8.3 | The order. | Step 2 is run again on the new ramp and the page ground: every glyph on three grounds (page-black, a 35% pool, a 90% pool). The existing `docs/design/glyph-sheet.html` was proven on the old tones and on `--paper-deep` and still carries a light-palette root; it is evidence for the shapes, not for the tones. |
| 8.4 | All checks. | K1 = K7 now compares eight egg layers, plus the sitter crescent and the spill. Add: at K0 the text is at full contrast while the drawing is dim; a dim K0 capture is not a bug (trap 1). |
| 9 | No key is added or removed by this amendment, so parity is untouched. | |
| 10.1 | | Add about 6 nodes and well under 1 KB. |

`src/scenes/CONTRACT.md` changes with it: the Palette paragraph loses "`[data-stock="ink"]`
redefines the four tones" and gains the `.run` override, `--sun-hi` and `--paper` as the
plan's ground; "which is why the stock switch works" becomes "which is why tokens reach a
glyph"; rule 3 gains the light rule, area-versus-line and the opacity floor. The header
comment of `src/styles/scene.css` has the same stale sentence.

### 3.6 Pose-table rows that change (4.4)

| Row | K0 | K1 | K2 | K3 / K3b | K4a / K4b | K5 | K6 | K7 |
|---|---|---|---|---|---|---|---|---|
| Actor opacity (stage-wide) | 0.40 | 1 | 1 | 1 | 1 | 1 | 1 | 1 |
| Ambient wash, `--ink` | 0 | 0 | 0 | 0.06 | 0.10 | 0.07 | 0.02 | 0 |
| Sun sweep, `--sun` (new) | 0 | 0 | 0 | 0 | 0.22 | 0.14 | 0 | 0 |
| Spill (new, scrub only) | 0 | 0.07 | 0.07 | 0 | 0 | 0 | 0 | 0.07 |
| Walls | closed | closed | closed | swung open, 0.5 | off | hedges | room | room |
| Footprints | — | — | — | 0.40 → gone | — | — | — | — |
| Wedge edges | 0.70 wherever a wedge is drawn (was 0.55; they now compete with pools) | | | | | | | |

Pool strengths, positions and everything else in the table are unchanged.

What that does scene by scene:

- **01, studio.** K0 to K1 is the arrival: lamp at 15%, then key; the diffuser face goes
  `--sun-hi`, the pool to 0.90, the sitter gets an edge, the table lights and the egg
  throws a shadow, the spill pulses once. K2 is the largest lit area the visitor has seen
  that is not a photograph.
- **02, a wedding.** A flat grey day: the floor lifts to `#211F1B` and nothing glows. No
  honey in the plan. That absence is the point; outdoors he does not make the light.
- **03 and 04.** Found sun is still honey, as one plan-wide wash that travels with the sun
  disc. It is a pool he did not place.
- **05.** The sun slides off and takes the sweep with it while the ISO strip climbs. K6
  holds on an unlit floor with full-strength hairlines, beside a real photograph taken in
  that light. Then the three flashes.

Do not lift the daylight wash above 0.10. At 0.14 the floor equals the old `--tone-1`
exactly and at 0.20 it sits inside the new ramp, and glyph fills disappear.

---

## 4. The rest of the page

The palette and the type are both site-wide. None of the following has been looked at in a
browser since either change; each is a check, with what to expect.

| Thing | Where | What to check |
|---|---|---|
| **Cover silhouette** | `.jake-figure`, `base.css` 255–272 | The mask is filled with `--ink`, so Jake is now a cream shape on near-black where he was a dark shape on paper. Check that it reads as a person and not as a cut-out hole, and that the flat cut edge is still off-screen at 375px (trap 5). The comment "inverts on the Ink stock for free" is stale. If the figure is too loud beside a weight-500 headline, the fill is the owner's to choose; `--ink-soft` is the nearest quieter value. |
| **Cover headline fit** | `--fs-cover`, `--fs-chapter` | Re-measure the four divisors in both locales at 375, 768, 1440 and 1920. Read the line count from the DOM. |
| **Cover subhead** | `.cover__sub`, 34ch | `ch` is the width of "0" in the new face and is wider. The same applies to `--measure: 60ch` and `--measure-voice: 26ch`. Expect to bring 60 down a few units. |
| **Line masks** | `wireReveals`, `.ln-mask` | `overflow: hidden` at line-height 0.92 with a new face: check descenders (g, y, p) and Han strokes are not clipped on the cover and the kicker. |
| **Develop** | `.develop::after` | Uses `var(--paper)`, so it follows the palette on its own: a photograph now rises out of the page's dark. Check the LQIP does not flash lighter than the sheet before it lifts. |
| **Photograph mats** | `.ph`, `.ph--mat` | `--paper-deep` on `--paper` is 1.08:1. The 6% mat is now invisible and a matted portrait floats in empty space. Either accept it, or give mats the 1px `--rule` border the stage's mat already has. Do not lighten the fill. Owner's palette, owner's call; show him one of each. |
| **Services** | `.svc__title`, `.svc__price`, `.svc__incl` | Titles move from 350 serif to 500 sans and get wider; check wrapping in both locales. Prices need `tnum` to align in a column. `--ink-faint` on `--paper` is 6.97:1, fine. |
| **Portfolio chapter heads** | `.chapter__title`, `.chapter__line` | The quote line is now light roman in `--ink-soft`; check it still reads as a different voice from the title beside it. |
| **Masthead, labels** | `.masthead__*`, `.u-label` | 11–13px tracked uppercase in Plus Jakarta Sans on Windows, where hinting is unverified. |
| **Preloads** | `src/page.mjs` 44–57 | A preload naming a deleted file is a console warning and a wasted request on every visit. |
| **Stale documents** | `docs/design/specification.md`, `assets/fonts/README.md`, `CLAUDE.md` §1 "wood, beige" and §3 "Fonts" and "one dark passage", comments in `tokens.css`, `fonts.css`, `base.css`, `scene.css` | Rewrite in the same commits. `specification.md` gets a superseded note at the top rather than a rewrite. |
| **The agreement** | `legal/` | **Not affected.** The PDFs and `.docx` are rendered by pandoc with Times New Roman and Songti SC (`legal/build-agreement.mjs` line 256) and share no stylesheet, token or font file with the site. A contract set in a serif is correct. Do not regenerate it for this change, and do not hand-edit it ever. |

Found while reading and not part of either change: the theme has no `<meta
name="theme-color">`, so mobile browser chrome stays light above a dark page. Worth one
line in `page.mjs`; it is the owner's palette, so mention it to him rather than slip it in.

---

## 5. Build order

Fetch before every step. The owner pushes to `main`, and `tokens.css` is a file he edited
today; where his work and this touch the same lines, his intent wins.

**Step 0. Record the brief.** Append the commissioner's line (quoted at the top) to
`docs/brief/raw/`, with the date and the fact that the owner set the dark palette himself
in `4c56ec4`.

**Step 1. Clear the stock, one small commit, one agent.** Delete the
`[data-stock="ink"]` block from `tokens.css`; drop `data-stock="ink"` and the inline style
from the section in `src/page.mjs` (line 255); fix the stale sentence in `CONTRACT.md` and
in the header of `scene.css`. Say in the commit message that this makes text in `#light`
match the owner's root values. This goes first so that `tokens.css` and `page.mjs` are
touched once here and the two tracks below do not collide in them.

**Step 2. Two proofs, in parallel, no shared files.**

- **2T, the type specimen** (section 2, stages A and B). Scratchpad and a throwaway
  worktree only. Touches nothing tracked.
- **2S, the glyph sheet on the new ramp.** The `.run` block in `scene.css` (3.3), the pool
  gradient, and a regenerated `docs/design/glyph-sheet.html` showing every glyph on
  page-black, a 35% pool and a 90% pool, with K0 and K1 composed statically side by side.
  Touches `scene.css`, `src/scenes/glyphs.mjs` if a glyph needs redrawing, and the sheet.

**Step 3. The owner sees both.** The specimen's four questions, and the glyph sheet's one:
can he point at the camera, a softbox, a flash and a person, and does K0 read as dark
rather than broken. Nothing below starts without his answer.

**Step 4. The type lands.** Section 1.8, one agent, one commit, pushed. It owns
`tools/build-fonts.py`, `assets/fonts/*`, `fonts.css`, the font and weight tokens in
`tokens.css`, the type lines of `base.css`, the preload block of `page.mjs`, and the three
documents in 1.8 step 10. It lands **before** any new `run.*` copy, because the Chinese
subset is cut from the content files and should be cut once against the new face.

**Step 5. The section, from step 3 of the specification's 8.3 onward,** as amended in 3.5.
Each time copy is added to `content/zh.json`, re-run `tools/build-fonts.py`; the build
says so if it is forgotten.

What can run in parallel, and what cannot:

| Track | Files | Can run beside |
|---|---|---|
| 2T specimen | none tracked | everything |
| 2S glyph sheet | `scene.css`, `src/scenes/*`, `docs/design/glyph-sheet.html` | 2T, and step 4 |
| 4 type | `build-fonts.py`, `assets/fonts/*`, `fonts.css`, `tokens.css`, `base.css`, `page.mjs` (preloads) | 2S only |
| 5 section | `src/scenes/*`, `scene.css`, `page.mjs` (`#light`), `app.js`, `build.mjs`, `content/*.json` | not step 4 |
| P portfolio (spec 8.3) | `src/plates.mjs`, `page.mjs` (`#plates`), `base.css`, `content/*.json` | not step 4; coordinates `content/*.json` with step 5 as the specification already says |

The single-file rules behind that table: only one agent holds `base.css` at a time, and
the type change goes first; only one agent holds `content/*.json` at a time; `CLAUDE.md`
is edited at the end of each step by the agent that finished it. Steps 4 to 7 of the
specification's engine remain one person's work, in order.

---

## 6. Open risks

1. ~~**`tnum` in DM Sans is unverified.**~~ **Resolved, and it changed the answer.** DM Sans
    has neither `tnum` nor `pnum`; the face was dropped for it. Plus Jakarta Sans has both,
    confirmed against the binary. Kept here because the reasoning stands for any future
    face: if it is absent, prices and the readout strips
   lose their columns and the type decision reopens. This is settled by the first line of
   the build printout; nothing else should be built on the face before it.
2. **The owner did not ask for the type change; the commissioner did.** The owner chose
   the palette himself the same day. He may want the serif, or the real Geograph. The
   specimen exists so that this costs an afternoon and not a revert on `main`.
3. **Plus Jakarta Sans is less common than DM Sans was**, which cuts both ways: it is
    less likely to read as a default, and less battle-tested on the web. On a dark warm
    ground at the weights used, with a walnut accent, it should read as a deliberate
    choice rather than a template — but that is a judgement, not a measurement, and the
    owner has not seen it on a real device yet.


4. **Chinese tone.** Songti to heiti changes the Chinese page more than sans changes the
   English one. A Chinese reader should look at the specimen, not only the commissioner.
5. **Latin and Han stem weight at equal `font-weight`** may not match. Fix with a
   per-locale weight token.
6. **`font-optical-sizing: auto` across engines.** Safari and Chrome have differed on how
   size maps to the axis. Compare both on the specimen; the explicit fallback is in 1.6.
7. **Subtle is fragile.** A spill at 0.07 and a ramp topping out at 3.2:1 will look
   different on an OLED phone, a matte laptop at half brightness and a calibrated desktop.
   Look at K0, K1 and K6 on a real phone at low brightness before trusting any number in
   section 3. If K0 reads as broken, raise its actor opacity from 0.40 toward 0.55 before
   touching the ramp.
8. **K0 will be reported as a failed render**, by visitors and by reviewers (trap 1, twice
   already). The design's answer is that text is never dimmed, the lamp starts within the
   first 12% of the segment and the index row is at full strength.
9. **Honey and walnut are still neighbours** at 1.72:1 on a warm dark ground. If the glyph
   sheet shows people reading wedge edges as light, drop the wedge's 0.08 walnut fill and
   keep walnut to lines only. Do not move the owner's accent.
10. **The stage's tones differ from the root tokens the owner wrote.** Same hue family,
    and nothing else consumes the root tones, but it is his palette. Say so in the commit
    message. If he objects, the alternative is to change the root values, which is his
    call.
11. **Pools under actors rely on the hairline.** Around a 35% pool the tone fills merge
    with the floor (1.0–1.7:1) and only the hairline carries the glyph. A glyph with large
    unstroked fill areas loses its shape there. That is what the three-ground glyph sheet
    is for.
12. **Daylight is drawn with almost nothing.** A visitor may not read scenes 02–04 as
    outdoors from tone alone. The horizon, arch, guests, street and hedges carry it and
    the photograph settles it. Do not solve it by lifting the wash (3.6).
13. **Photosensitivity.** The amendment removes the three-pulse K7 and limits the spill to
    one pulse per pin. Reduced motion and the plates edition have no Fire at all. If Fire
    is ever re-timed, re-check this.
14. **The spill is a large composited layer.** It animates opacity only and is scrub-mode
    only. If it janks on a mid-range laptop in Safari, drop it; the pools, the crescent
    and the shadow carry the idea without it.
15. **Type is moving under the section.** The stage's stacked text cell takes its
    `min-block-size` from the tallest block in the taller locale; re-measure it after
    step 4, in both locales.
16. **Nothing here was rendered.** Ratios from the WCAG formula are reliable as ratios and
    say nothing about how a 1.5:1 edge feels at 1px.
