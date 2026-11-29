# CLAUDE.md — context for anyone working on this repository

**If you are an agent and you have just opened this repository, read this file before you
read code.** It is the accumulated context of everything built here: what the site is for,
the rules it is held to, how it deploys, and the specific mistakes that have already cost
hours so you do not repeat them.

It is also a **living document**. The last section says how to add to it. Do that — the
agent after you will open this file the same way you just did.

- Owner-facing overview: [`README.md`](README.md) · [中文](README.zh.md)
- This file is for whoever is *changing* the site. The READMEs are for Jake, who owns it.

---

## 1. What this is

A website for **JJ Studio**, the photography studio of **Jake Yang**, fifteen years behind
the camera. Based in California, shooting graduation portraits, weddings, bridal, family and
headshots, serving both English- and Chinese-speaking clients.

The owner gave four objectives. Every design decision traces back to one of them, and if you
are weighing a change, weigh it against these:

1. **Present Jake as a person, not a portfolio.** Charismatic and professional. A visitor
   should come away with a sense of who would be holding the camera.
2. **Show the studio is real** — the equipment, the setups, the fact that there is a studio
   behind this and not a hobbyist. And give people **something concrete about pricing**.
   Not "contact for a quote": numbers.
3. **Let people see the work**, with visual separation between categories. The owner's word
   for what he wanted was **"smooth"**, used repeatedly — clean presentation, elegant
   transitions, seamless scrolling.
4. **Leave the visitor with a clear action** — how to book, how to reach Jake.

Stated constraints, in the owner's own framing:

- **Visually astonishing but not "overly fancy or avant-garde."** Both halves matter. The
  site should impress and should never look like a design experiment.
- **Natural colours** — wood, beige, simple palettes. Explicitly *not* "complicated
  postmodern" ones. Simplicity and elegance; modern, sleek, smooth.
- **Modern and slightly futuristic**, but simplistic, with smooth transitions and morphing
  between sections.
- **The front page must not lead with a portfolio photograph.** It leads with the Jake
  silhouette. Portfolio work appears further down.

The verbatim briefs are in [`docs/brief/raw/`](docs/brief/raw/) — including the Chinese
equipment and pricing conversations, unedited. The owner asked specifically that the briefs
be recorded **losslessly**, every number that was proposed and dropped included. Honour
that: if you take new direction, append the raw text there before you act on it.

---

## 2. Non-negotiables

These are not style preferences. Each one is either an owner instruction or a rule that
exists because breaking it caused a real problem.

### Bilingual parity, enforced by the build

Every piece of text exists in both `content/en.json` and `content/zh.json`, with the same
key set. **No text in markup, ever.** The build runs an i18n lint and refuses to publish on:

- a key present in one locale and missing from the other
- an empty value
- a Chinese value that contains Latin words and no Han characters (an untranslated string
  left behind)

The untranslated-prose check has a deliberate allowlist in `src/build.mjs` — `meta.og_locale`,
the language switch label, proper nouns like "Instagram" and the handle. Values that are
purely numeric or symbolic (`$999`) are language-neutral and correctly identical; the rule
tests for Latin *letters*, not for the absence of Han, because an early version flagged
`$999` as untranslated.

Chinese is not styled like English. `:lang(zh-Hans)` carries its own type tokens, and no
Latin display treatment (letter-spacing on display sizes, small caps) is applied to Chinese.

**Read every Chinese string for its second meaning, not only for its first.** The owner has
rejected copy three times for this and never for a mistranslation. The pattern is a word
that is correct jargon and wrong when a character is read literally: 打光 is how you say
"light it", but 打 is "hit", and beside a sentence about a person it is the 拍人 problem
again — 照亮 costs nothing. 光 as "merely" is standard and a double take as the first
character of the one section where 光 means light. 主机 is a host computer before it is a
main camera, and it sat in a sentence that called the other one 第二台相机. 图 {n} is the
caption word for a figure, which is the register of the screenshots he rejected; the
English is "Pl. {n}", so the Chinese is 作品 {n}. **The build cannot catch any of these.**
A bilingual reader has to say the string out loud before it ships.

**And read a string against every place it is printed, not only the first.** `run.tag.plan`
is "Plan, not a photograph", and the Chinese was 布光示意，不是照片 — "a lighting layout".
It was true on the three plates that had it, because all three draw lights, and it was one
plate away from being false: that plate arrived the moment pack and leave got a tag, and at
`u = 0.5` of T2 every light lane on the plan is exactly 0. The English says what the
drawing IS; the Chinese was saying what the drawing happened to CONTAIN, which is a claim
the key can outlive. It is 平面图，不是照片 now, which is also the word `run.plan_note` and
`run.a11y.plan` already use, so it costs no new codepoint. The design document's §9.1 still
prints the old line: that table is the record of what was written, not of what ships.

### Never print an equipment brand or model Jake did not confirm

[`docs/brief/equipment-inventory.md`](docs/brief/equipment-inventory.md) has a confidence
column: **Confirmed / Stated / Derived / Unknown**. The site may name a brand or model only
where it says *Stated* or *Derived*. Everything *Unknown* is described by what it does.

A confident guess about someone else's equipment is a lie published under Jake's name. Six
of nine open questions were settled empirically by reading EXIF from his own photographs
(`docs/assets/exif-raw.json`) — that is the standard of evidence to meet, not web research
about what a photographer "probably" uses.

### The contract and the website must agree

The site publishes 底片全给 — all originals handed over. The agreement therefore grants
every original file with no culling right, because a contract that contradicts the published
offer is worse than either. **If you change one, change the other in the same commit.**

### Dependency-free

No framework, no bundler, no `node_modules`. The build is plain Node reading JSON and
writing HTML; the runtime is one file of vanilla JS. Keep it that way — it is why the build
is instant, why CI needs no install step, and why this is still editable in five years.

---

## 3. How the site is built

```
content/{en,zh}.json   every word, both locales
content/shared.json    non-translatable values: brand, URLs, equipment labels, base path
src/build.mjs          renders both locales, runs the i18n lint, writes sitemap + robots
src/page.mjs           makeT / photo() / render() — the page itself
src/app.js             the scroll runtime, no dependencies
src/styles/            tokens.css (palette, type scale), base.css, fonts.css
src/scenes/            the run: CONTRACT.md, glyphs.mjs, frames.mjs, run.mjs, stage.mjs
src/styles/scene.css   the stage's tone ramp, the plan, the plates edition, the scrub
src/plates.mjs         the portfolio sequence and the recipe check (§7.6, gate 6)
src/styles/plates.css  the spreads, the chapters, and why plates have no border
dist/run-table.json    the pose table; fetched only by the scrub and step editions
assets/web/            responsive images + manifest.json
assets/fonts/          subset woff2 + a codepoint manifest
```

`node src/build.mjs` writes `dist/`. Root `index.html` is the hreflang `x-default` and the
only page that redirects; `/en/` and `/zh/` are real pages.

**The build's gates, in the order they run.** Each fails with the key or the file named,
and each guards a claim published under Jake's name. Every one of them was tested by
breaking it on purpose; a gate nobody has seen fail is not a gate.

| Gate | Refuses |
|---|---|
| i18n lint | a key in one locale and not the other, an empty value, Latin prose left in a Chinese string |
| capture numbers (§8.2.1) | a typed focal length, f-number or ISO in any `run.*` string — the four lens names and the ruler's constant-aperture wording are the allowlist — and a `{placeholder}` that survived into the page |
| brand denylist (§8.2.2) | a lighting, modifier or support brand in either locale file, Latin or Chinese. 佳能 in `run.kit.mount` is the one allowlisted key |
| flags (§8.2.4) | a missing flag, and prints all four states on every run |
| font coverage | a content codepoint missing from the vendored subsets |
| contrast and the opacity floor (dark-and-type §3.5) | a stage tone under 1.5:1 on `--paper`, or an actor the pose table means to be seen under 0.40 |
| `poseAt` identity (§8.1) | the two copies differing, a copy in `app.js` without the markers, over 60 lines, or DOM and imports in it |
| derived names (§8.2.3) | a `gear.*` label whose confidence is `derived` reaching the page |
| one frame one place (§8.2.5) | the same (category, slug) rendered twice |
| spread recipes (§8.2.6) | a portfolio row whose mix of orientations §7.3 does not list, a strip that is not a chapter's last spread, Σaspect over 4.5, an unknown slug, an empty chapter, or a frame the Proof or the run has already spent |
| no SVG text (§8.2.7) | `<text>` or `<title>` inside any `<svg>` |
| weight (§8.2.8) | a locale page over 120KB uncompressed |
| the pose table | a `dist/run-table.json` missing any of the six things `poseAt` needs, and a page that does not name it in `data-run-table` |

Every one of those was proved by breaking it on purpose, gate 6 included (nine bad
sequences, nine named failures).

**The weight gate has about 1.5KB of headroom and that is the binding constraint on this
page.** `/en/` is 118.5KB against the 120KB limit, and 80.6KB of it is `#light`. The
portfolio re-lay went from 12 plates to 21 and still landed under, but only after the
srcset ladders were cut to what each box can use (105 candidates to 59) and the second
`<source>` in `photo()` was folded into the `<img>`. The interlude, track R, has not landed
yet and has nowhere to go. Before adding anything to a page template, measure.

**Base path.** This is a GitHub Pages *project* site, so everything is served under
`/jjstudio`. That lives once, in `content/shared.json` as `site.base`. Any new URL you emit
must go through the existing prefixing — a path that works locally and 404s in production is
almost always this.

### The scroll runtime

`src/app.js` is IntersectionObserver + sticky positioning + a single rAF loop, animating
**transform and opacity only**. Wirings: `wireDevelop`, `wireReveals` (splits lines into
overflow masks), `wireParallax`, `wireProgress`, `wireRun`, `wireMotionToggle`,
`wireLangSwitch`. There is a motion toggle and `prefers-reduced-motion`
is respected; if you add motion, add it to both paths.

The loop learned one thing for the run: a scrubber that returns `true` is still settling
and gets another frame, and the loop sleeps again once every one of them is done. That is
what lets the damped follower exist — a scroll-event-driven loop gives one frame per wheel
step, and a wheel step is a 100px jump in every actor at once.

**Assets are stamped.** `app.js` and `scene.css` are linked with `?v=` plus eight hex
characters of their own bytes, computed in `build.mjs`. An ES module is cached hard enough
that three verification loads in a row ran a runtime two edits old; see trap 19.

### The equipment section — the run, plates edition built

`#light` is **the run**: one kit set up five times for five jobs, on a plan seen from
directly above, with every capture number read from `docs/assets/exif-raw.json` at build
time rather than typed. What is built is the **plates edition** — five scene articles in
reading order, eight plates, ten keyframe poses — which §6 of the specification makes the
base HTML, not a fallback: it is what the build writes, what a crawler reads, what a
visitor without JavaScript gets and what `prefers-reduced-motion` gets. The animated
stage applies over the same DOM by adding one class; it is not a second copy that can
drift.

Over that same DOM, `wireRun` adds one class and the section becomes either the **scrub
edition** (≥1100 wide, ≥700 tall, fine pointer: two sticky stages, 310svh and 360svh of
track, a damped follower, about 94 composited hosts per pin) or the **step edition** (the
plan sticky at 42svh with one card per keyframe under it, and an observer that tweens
between holds over 900ms). The photographs and the sentences are *moved* out of the plates
into the stage's cells rather than copied, and both editions compose their drawing by
calling the same `poseAt`.

What was there: two exploded isometric diagrams of a camera and a strobe, and a studio/field
stage, drawn with a vendored anatomy kit. The owner rejected all three — "this is just an
anatomy of a camera… the point is to show professionality" — because they labelled parts
rather than showing decisions. The modules and the vendored kit are gone from the tree; git
history has them.

**Do not rebuild anything isometric, and do not re-vendor the anatomy kit.** The replacement
is specified in [`docs/design/equipment-and-scenarios.md`](docs/design/equipment-and-scenarios.md)
and amended for the dark palette in [`docs/design/dark-and-type.md`](docs/design/dark-and-type.md):
a plan-view stage on which the kit rearranges itself through five real shooting jobs, with
every capture number read from EXIF rather than typed. Read both before touching this.

**The specification is overruled on one thing: the vocabulary of an engineering plate.**
It predates the owner's complaint, and following §3.1 and §3.4 to the letter printed
"Diagram" five times, "Seen from above. Angles of view are true; distances are not to
scale." ten times and "In focus (approximate)" six times, over a graph-paper floor — which
is the register he threw the last version out for, arrived at honestly, one correct label
at a time. The honesty those labels carried is kept and said **once**: `run.plan_note` is
printed a single time, in the section's own lead, as a `.caption` and not a tracked
uppercase `.u-label` (a sentence in label caps *is* a legend); the band on the plan is
labelled "In focus", with "approximate" folded into that one note; `run.tag.diagram` is
deleted, because the three plan plates already say "Plan, not a photograph" a few inches
away and the egg's `aria-label` now says it is drawn rather than photographed. **"Plan"
versus "From the file" stays on every plate** — a drawn scene must still be
distinguishable from a photograph — and so does "Lens opening, to scale", which is how
f/5 and f/2 are compared. **Before adding a label to this section, count how many times
the build will print it.**

**The same register survives in marks as well as in words, and the marks were the second
round.** The copy above passed; a verifier reading the drawing as the owner named three
things that still said "technical plate", and all three are now drawn differently and say
exactly what they said before.

- **The floor.** It was two repeating 1px gradients at a four-unit pitch, full bleed to
  all four edges: a square lattice of ruled lines is graph paper, whatever it is meant to
  be. (An earlier pass looked at it and left it, on the grounds that it is a lane in the
  pose table and its opacity is specified — both still true, and neither was the
  objection.) It is a stipple now: one soft `--ink` dot at each node of a five-unit
  lattice, so the regular spacing that gives the room its scale is unchanged and the
  ruling is gone. The spacing is still not a measure of anything.
- **The ambient wash.** `background: var(--ink)` on a box that is `inset: 0` of the plan
  draws a flat rectangle exactly the size of the plan, so from K3 to K6 the plan carried a
  lighter panel with a visible border — against dark-and-type §3.3, which ends "The plan
  has no edge; its lit floor is its frame". It is one broad ellipse of the same `--ink` at
  the same lane opacity now. The PEAK is what §3.6's 0.10 ceiling governs and the peak did
  not move.
- **The three mains cables.** A 1px full-`--ink` hairline is the highest-contrast line in
  the drawing, which is what a dimension line is; two of the three ran exactly level with
  their own lights and the third plumb above its own, because each socket had been given
  its light's own x or y; and each ended in a dot, which is a terminator. Now: the sockets
  are off every light's axis at both studio keyframes, the cord is `cd` (`--tone-3` at
  1.7px — the thickest stroke on the plan and the quietest), and the plug is a moulded
  body turned to the cord's heading. The cable still says the one thing it is there to
  say: mains power is why the strobes stay and the battery flashes travel.

**Both vignettes are the ellipse inscribed in the plan box, and that is measured, not
chosen.** `rx 50% ry 50% at 50% 50%` is at normalised distance exactly 1 at all four edge
midpoints and 1.414 at the corners, so nothing survives anywhere on the boundary. Move the
centre to where the light would come from — 40% down, which reads better — and the top
edge lands at 0.84, which leaves a fifth of the mark in a straight line across the top of
the box. That is the rectangle back, fainter. If you re-tune either gradient, check the
boundary, not the middle.

**The stage's mat is a panel only while it holds something.** §3.1 gives it a
`--paper-deep` fill and a 1px `--rule` border; that was specified on the light palette,
where an empty mat was a sheet of paper. On `#14120E` an empty one is a dark rectangle
with a hairline round it, and the mat was empty for three deliberate stretches — 484px of
scroll through pack and leave at 1440 × 900, 228px in T5 and 266px in T7 — where it read
as a photograph that failed to load. No PHOTOGRAPH can honestly fill it (there is no
studio frame in the repository, and a frame from another scene is a lie about which scene
it belongs to), so the fill and the border moved off `.mat` onto `.mat__panel`, whose
opacity the runtime writes every frame from the opacity of whatever is in the mat. The 3:2
box stays, so nothing below it moves. Two things to know if you touch it: the panel is
read over a ±0.004-of-pin neighbourhood, because at T6's 0.12 one frame's `hide` ends
exactly where the next frame's `show` begins and taking it at `p` alone blinked the panel
off for 5px of scroll (trap 21's shape); and its CSS opacity is 0, so trap 25 applies —
the runtime owns that number and writes it every frame, 1 included. Measured at 1001
positions in each pin: the panel is never less present than its contents.

**And the mat's paint order is a runtime state, not a selector.** The stylesheet raises
`.kf__ph.is-above`, and nothing in the markup carries that class: `runCues` puts it on the
smaller of the mat's visible frames, every frame, and takes it off again when only one is
left. It is there because a frame's ROLE in a pair changes while its attributes do not —
the frame that ends as the 26% contact print begins as the full-size departing one — so a
rule keyed to the `contact:` window raises it for half a transition in which it is the
thing that should be underneath. Traps 31 and 34 are the two halves of that, and the
second was caused by the fix for the first. If you change how a pair is composed, the test
is in trap 34: step the pin, read both frames' computed opacity and painted rects, and ask
`elementsFromPoint` which one is on top — never a screenshot, because the two frames of a
pair are the same subject seconds apart and look alike at a glance.

**But absence is not the same as a broken-looking box, and pack and leave still had too
much of it.** With the panel fixed, for 355px of pin A the ENTIRE right half of the stage
was nothing — no photograph, no egg, no panel, no sentence — in the hero transition, and
the mat alone was nothing for 484px. Two things answer it, and neither invents content:

- **The egg keeps its form after it loses its light.** Its six light layers still go in
  the first tenth of T2, which is right; its base, its shadow side and the second egg now
  leave at [0.56, 0.70] instead, with the ROOM rather than with the LIGHT. An unlit egg on
  a table is not a stopgap — it is dark-and-type §3.5's own K0 state, "the mat holding
  only the egg's base and shadow-side layers", which is what the first 12% of pin A shows.
  Pack and leave is that state reached from the other side. They are gone before the arch
  and the guests arrive, because an egg on a studio table over a plan of a lawn would be a
  lie about which scene it is in.
- **The pack-and-leave plate carries a tag.** §6.2 already gives that transition its own
  half-width still, composed at `u = 0.5` of T2; it was `plan_only` and was therefore the
  one plate on the page with neither "Plan" nor "From the file" on it, against the rule
  four paragraphs up. In the scrub edition that tag is also what stands in the text cell
  between t2 and t3, and it is true of every inch of the transition.

Measured the same way, at one sample per CSS pixel of travel: the right half of the stage
is now empty for 9px of pin A rather than 355, the text cell for 9px rather than 355, and
the mat for 151px rather than 484. For comparison, pin B — which no verifier has
objected to — has its text cell empty for 140px, 104px and 63px and its mat for 271px and
243px. **Those numbers are the test to re-run if you retime anything in a pin**: freeze
`jjRun.set(pin, p)` one pixel at a time and read the computed opacity of everything in
`[data-mat]` and `[data-text]`, which is also what proves the panel claim above.

What is in `src/scenes/`, all build-time, none of it shipped to the browser:

| File | Holds |
|---|---|
| `CONTRACT.md` | The drawing and pose-table rules. Read it before touching either. |
| `glyphs.mjs` | One function per plan-view glyph, returning the children of a `<symbol>`. |
| `frames.mjs` | The slot table, the join to the EXIF extract, and every formatter. **The only place capture numbers come from.** |
| `run.mjs` | The cast, the ten keyframes, the windows, the segment tables, the two pins, `poseAt`, and the plates renderers. |
| `stage.mjs` | The live stage: the draw list, the cues, the readout's strips, and the compact pose table the runtime fetches. It imports `run.mjs`; `run.mjs` must never import it back — `page.mjs` holds both and hands the stage down, the way it already hands down `photo()`. |

Still to build, in §8.3's order: the interlude and its focal-length ruler (`ruler.mjs`,
track R — it needs only `frames.mjs`). The engine, steps 4 to 7, is built, and track P,
the portfolio re-lay, is built — see below.

### The portfolio — "Spreads", built

`#plates` is §7 of the specification: three chapters, nine spreads, 21 plates. A spread is
one row of plates that **share one exact height and fill all twelve columns flush on both
edges**, which needs no cropping and no JavaScript because every portfolio frame is exactly
3:2 or 2:3 — each figure takes `flex: <aspect> 1 0` and the row height is
(width − gaps) ÷ Σaspect. Measured in the browser: every row is 1296px wide at x=72 at a
1440px window, and the plates in a row agree on height to within 0.1px.

`src/plates.mjs` holds the sequence, so the owner's deferred final selection is a data edit
and not a layout change, and `loadPlates` refuses anything it cannot lay out (gate 6 above).
`src/styles/plates.css` holds the layout.

Two things worth knowing before changing it:

- **What separates one plate from the next is whitespace and alignment, and the stylesheet
  argues the case with measurements.** 19% of the plates' perimeter is under 1.5:1 against
  `--paper`, and the worst frame loses 89% of its bottom edge, so this was not obvious.
  Both hairline weights were tried on screen at 1:1 and rejected — `--rule` cannot be seen,
  `--rule-strong` frames every photograph. The one-line change if the owner wants the edges
  drawn is in that file.
- **The mosaic is nested flex, not §7.3's twelve-column grid**, and it crops nothing where
  the specification accepted a crop it estimated at 2% and which is really 3.1%. Its middle
  cell grows as if it were one more portrait, which makes the two big plates and the two
  small rows resolve to the same height; the gap between the small rows is
  `gutter ÷ aspect − cap-height`, which is why `.plate-cap` has a fixed block size.

### Images

`tools/build-images.py` — AVIF and WebP at five widths, Lanczos resize then unsharp mask
(that order), quality stepped *down* as width goes up because detail hides compression, plus
LQIP data URIs. 205MB of originals became 55MB of web images; 107KB median at 1200px.

Originals live in Google Drive and are **git-ignored** (`assets/photos/`). Only derivatives
are committed. Same trade for `assets/fonts/source/`.

### Fonts

Self-hosted, no third-party requests: **Plus Jakarta Sans** (roman + italic, variable
`wght` 200-800) for Latin and **Noto Sans SC** (variable `wght` 100-900) for Chinese. Built
by `tools/build-fonts.py`. 251.5 KiB in all, where the retired Newsreader + Noto Serif SC +
Inter were 689.2 KiB. The Chinese subset grew from 147.4 to 174.2 KiB when the run's copy
landed — it is cut to exactly the codepoints the content files use, so new Chinese prose
always costs something, and the coverage gate will not let you forget to re-cut it.

**There is no serif on this site, and the token is `--font-sans`.** The owner asked for
National Geographic's typography; that face is Geograph (Klim), which is licensed, is not
ours, and must never be downloaded or shipped. 21 open faces were measured against it —
metrics read off the live site with canvas `TextMetrics`, never from a Geograph file — and
Plus Jakarta Sans won on set width, bowl geometry and letterform, while being one of the
few candidates with real tabular figures. The specimen is
[`docs/design/type-specimen.html`](docs/design/type-specimen.html) and recomputes every
number in your browser; the decision is
[`docs/design/dark-and-type.md`](docs/design/dark-and-type.md). **DM Sans is closed** —
two earlier passes chose it, and it has neither `tnum` nor `pnum`, so it cannot set the
price column. Do not reopen it.

Neither shipped face has an `opsz` axis, so there is no `font-variation-settings` anywhere
in the stylesheets. One family does display, text, labels and the pull-quote, separated by
size, case, tracking, weight and — for the voice, in English only — a true italic.

Noto Sans SC is subset to **exactly the codepoints used in the content files**, which is
the only way a CJK face is affordable. The risk that creates — someone adds a character
later and it silently falls back to PingFang — is closed by a coverage check in
`src/build.mjs` that fails the build on a content codepoint missing from the subset. **If
you add Chinese text, re-run `tools/build-fonts.py`.** The build will tell you if you
forgot. `assets/fonts/README.md` has the provenance, the pinned commits and what each face
does and does not carry.

---

## 4. The contract

`legal/` holds a bilingual photography services agreement. **It is a draft and must not be
signed before a licensed California attorney reviews it.**

Read [`legal/README.md`](legal/README.md) for the full picture. The one thing to understand
before touching it:

The first pair of drafts was written one language at a time, and a parity review returned
**UNSAFE on 45 findings** — on identical facts the two versions promised different money. So
neither version is written directly any more. Both render from one source
(`legal/src/terms.mjs` + `legal/src/clauses.mjs`), and `legal/build-agreement.mjs` fails if a
clause is missing a language, if a number is typed into prose instead of coming from
`terms.mjs`, or if a cross-reference dangles.

**Do not edit `legal/photography-agreement-*.md`, `.docx` or `.pdf`.** They are generated.
Edit the source and run `node legal/build-agreement.mjs --docs`.

The structural guarantee is that both versions share one set of numbers. It does **not**
prove the Chinese prose means what the English prose means — no build can. That needs a
bilingual reader and the attorney.

---

## 5. Deployment

Push to `main`. `.github/workflows/pages.yml` builds and deploys to GitHub Pages, usually
inside a minute. There is no manual step.

**Owner preference (2026-11-28): publish website changes directly after making them.** Do not
stop at a local-only change or ask for a separate publish approval; build/check the change,
then commit and push it to `main` so GitHub Pages can deploy it. This applies to future site
changes as well.

- Live: <https://broccolito.github.io/jjstudio/>
- Repo: `Broccolito/jjstudio` (public)

CI runs `node src/build.mjs` and `node legal/build-agreement.mjs --check`. The `--check` mode
renders without writing and fails if the committed documents are older than their source, so
a stale agreement cannot sit on main.

`configure-pages` is set to `enablement: true`. **Every deploy before 2026-11-28 failed** —
the workflow was correct but Pages had never been enabled on the repository, so the step had
nothing to configure and died on a 404. Nobody had looked at the Actions tab. If you are
told a deploy works, check `gh run list` rather than believing it.

**Branching:** the owner wants everything on `main` and no other branches left behind. Merge
and delete rather than accumulating.

---

## 6. Traps — mistakes already made here

Each of these cost real time. They are written down so they cost it once.

1. **A screenshot caught a reveal animation mid-transition and looked like a missing
   headline. Twice.** Both times it was chased as a bug and was not one. Text that animates
   in will be invisible in a screenshot taken too early. Before reporting that something
   failed to render, re-capture, or read the DOM instead.

2. **`margin-inline: auto` on a flex item makes it size to its content rather than
   stretching.** `.grid` carries it, so inside the flex cover every one of its twelve columns
   collapsed to 0px and the cover silently rendered at 461px. Fixed with
   `.cover > .grid { inline-size: 100% }`.

3. **`.ph > img` stopped matching when a `<picture>` wrapper was introduced.** The child
   combinator broke, the image fell back to its HTML height attribute, and a portrait hero
   rendered 3598px tall inside a 636px box showing only the top crop. Use descendant
   selectors around `<picture>`.

4. **A figure's explode ran about 10% short** because the runtime applied isometric trig
   without each figure's own fitted scale. The code is deleted, but the lesson is not: the
   error was caught from an agent's *numeric* report, never from looking at the screen,
   because a 10% error in a drawing is invisible. Check geometry by reading numbers.


5. **A stale `flex-direction: column` from an earlier cover silently disabled the new
   cover's horizontal alignment**, exposing the silhouette's flat cut edge on phones. In a
   column flex container `justify-content` becomes a *vertical* control, so the alignment
   rule was valid, applied, and did nothing. When a layout rule seems to have no effect,
   check the axis before you check the rule.

6. **An agent writing a whole figure module died on `max_output_tokens`** (64,000) trying to
   emit ~800 lines in one Write. The fix is the shape of the work, not the model: write a
   short skeleton first, then one part per Edit, checking it still loads every few edits.
   Same brief, same model, succeeded. **Use this pattern for any large generated file.**

7. **The browser does not reload on a hash-only URL change.** Use `?v=N` cache-busters when
   verifying changes in a live page.

8. **The i18n lint's first version flagged `$999` as untranslated Chinese.** It was correctly
   identical in both languages. Test for Latin *letters*, not for the absence of Han.

9. **Images 404'd in production** because the manifest stores paths relative to `assets/` and
   the page emitted them without the prefix. Always check a built page against the live base
   path, not just locally.

10. **Restructuring content silently dropped a term that only existed in prose.** Moving the
    agreement to a single source meant every number had to come from `terms.mjs` — and the
    old refund deadline ("within 14 days") had never been a term, just a phrase. Two
    drafters working in parallel both hit the gap, and both wrote "promptly" rather than
    inventing a number. The result was a rebuild that was *weaker* than what it replaced.
    When you move content into a stricter structure, the things the structure has no slot
    for are the things that vanish. List them before you start.

11. **`font-feature-settings: "onum"` and `"lnum"` were in `base.css` from the beginning and
    had never done anything** — none of the vendored faces has either feature. A CSS
    declaration that names a missing OpenType feature fails silently. `tools/build-fonts.py`
    prints the features each face actually carries; check there before adding one.
    The same trap has an axis form, found on 2026-11-28: six
    `font-variation-settings: "opsz" …` declarations were valid for Newsreader and Inter
    and became no-ops the moment the faces changed, because neither replacement has that
    axis. A dead declaration is worse than a missing one — it reads like a decision. When
    you swap a face, grep the stylesheets for every axis and feature the old one carried.

12. **Two agents reviewing each other's half of one document found more than either found
    alone**, and the most important finding was the one they reported independently. When
    work is split, have each side read the other's output and report on it — the overlap is
    the signal.

13. **`git commit` commits the index, not the path you passed to `git add`.** A subagent had
    staged 82 file deletions with `git rm`; I then ran `git add content/shared.json` and
    committed what I believed was a two-line change. It carried all 24,393 deletions to
    main, and the live site rendered two empty section shells for an hour. Nothing warned
    me, because `loadFigures()` found no directory and returned empty instead of failing.
    **Run `git status` or `git diff --cached --stat` and read it before every commit made
    while a subagent is working in the same tree** — and prefer `git commit <paths>`, which
    commits only those paths, over `git add <paths> && git commit`.

14. **Two Chinese characters pulled a 147 KiB font onto the English page.** The language
    switch is labelled 中文 on `/en/`. It is the only Han there, and in the normal label
    stack — vendored Chinese face ahead of the system ones — those two glyphs made the
    whole CJK subset eligible, so every English visit downloaded it. Nothing looked wrong
    on screen. This one was introduced by the Plus Jakarta Sans switch, which collapsed
    every stack onto one `--font-sans` with the vendored Chinese face second; the previous
    serif system happened to escape it because `--font-label` listed only Inter and the
    system CJK faces, and a clean-tab network check confirmed the English page never
    fetched the 212 KiB serif subset. `unicode-range`
    decides *eligibility*, and one character inside the range is enough to fetch the file.
    Fixed with `--font-switch` in `tokens.css`, which puts the system Chinese faces first
    for that one link. If you add a Han character to an English string, check the network
    panel, not the page.

15. **A loader that returns empty when its input is missing will ship.** `loadFigures()`
    swallowing an absent directory is what let the above reach production. If something is
    required to render, make its absence fail the build — the i18n lint and the font
    coverage gate are the pattern to copy.

16. **A flex item whose only size is an `aspect-ratio` collapses to its content.** The two
    plans compared side by side at the end of the run measured **19 × 29px** as
    `flex: 1 1 0` children; each is 309 × 257 as a grid child, because a grid track gives
    it a definite inline size and an aspect-ratio does not. This is trap 2 with a
    different cause and the same lesson: when a box sizes to nothing, ask what was
    supposed to give it a width, not why the box is wrong. The same shape of bug ate the
    egg panel — `block-size: 80%` on an SVG inside a box whose own height comes from
    `aspect-ratio` fell back to the SVG's intrinsic height and the 3:2 panel rendered
    748px tall instead of 423. **Size the children of an aspect-ratio box by width.**

17. **A screenshot of a 20px glyph proves nothing, and the browser pane can serve a stale
    one.** The sitter in the studio plan is 20 CSS px at a 1440px window and was reported
    here as "missing" from a half-scale JPEG; reading its transform off the DOM put it at
    plan (60.0, 42.5), exactly where the pose table says. Worse, three successive
    screenshots came back byte-identical while JavaScript executed in the page between
    them and `getBoundingClientRect` showed the changes had applied. This is trap 1 and
    trap 4 together: **verify drawings by reading numbers out of the DOM**, and if a
    screenshot looks unchanged after an edit, check a measurement before believing it.
    What numbers caught that no screenshot would have: the view wedge measured 23.91° off
    the rendered element against `2·atan(36/170)` = 23.91°, and a scan of every keyframe
    for overlapping glyph boxes found the second camera sitting across 43% of the main
    one at K3b.

18. **A denylist gate must run before the font gate.** A Chinese brand name in a locale
    file is almost certainly not in the subset, so with the font coverage lint first the
    build reports a missing codepoint and the real problem — a brand nobody confirmed,
    about to be published under Jake's name — is two screens further up. Order gates by
    what the failure *means*, not by what is cheapest to check.

19. **An ES module is cached harder than you will believe, and the stack trace lies about
    it.** Three successive verification loads of `app.js` ran code two edits old. The
    symptom was a `TypeError` pointing at a line that had already been fixed, and the
    first instinct — read the line again — is wasted every time. `?v=` on the *page* does
    not help: the module URL has not changed, so the browser reuses it. This is trap 7
    with a module in place of a hash. Fixed by stamping `app.js` and `scene.css` with
    eight hex characters of their own bytes in `build.mjs`. If a fix seems not to have
    taken, check what the browser actually has (`fetch(url, {cache:'reload'})` and look at
    the text) before you doubt the fix.

20. **A `transform` on the element that carries `overflow: hidden` moves the clip box
    with it.** The readout's strips are a one-line mask with a column of values behind it;
    with the translate on the mask itself, the whole cell slid up the page instead of the
    values sliding behind a fixed window, and at the end of pin B the seven cells sat
    strewn over 140px above where the readout was. A mask and the thing that moves inside
    it have to be two elements. The same shape of error is a scaled border: the lens disc
    is an SVG circle with a non-scaling stroke precisely so it can be scaled instead of
    resized (a width that changed every frame would be a layout property).

21. **A time-based beat has to be held back by the pose table as well, or it plays
    twice.** §4.6's fire at K7 is a staggered rise on entering the hold, and the table
    also brought the pools up at the end of T7 — so the scrub raised them, then the fire
    dropped them to zero and raised them again. dark-and-type §3.5 forbids exactly that
    dip. **The first fix was wrong and shipped anyway**: the windows were narrowed to
    `[0.99, 1]`, the last hundredth of T7, on the reasoning that 0.0015 of pin B is "never
    the thing the visitor watches". It is about 3.5px of scroll, and a trackpad delivers
    steps of 1px. Stepping the scroll 1px at a time and reading `.pool` off the DOM, pk1
    reached 0.889 inside that hundredth and the fire knocked it back to 0.078 — the same
    dip, just narrower and harder to catch. A rise squeezed small is still a rise.
    The windows are now `[1, 1]`: poseAt's own `w[1] > w[0]` branch makes an equal pair a
    STEP, the lane rests at K6 for every u < 1 and takes K7's value on the hold itself,
    where the fire is already scaling it. One mechanism owns the rise and the other is
    silent. **When you add something time-based, check what the scrub is already doing
    with the same lane — and make the other one do nothing at all, not a little.**

22. **Two sticky stages in one section must have the same grid, or the drawing in one is
    a different size from the drawing in the other.** The kicker was put inside pin B's
    stage, where it took 269px of row; pin B's plan came out 286px where pin A's was
    556px, and the whole point of the ending — three battery flashes landing on the three
    floor positions the studio strobes stood on — compares two plans that were at 73% of
    each other. The kicker now sits after both tracks, and `runSize` gives every plan the
    smallest size any of them may have, so a layout change in one pin cannot silently
    resize the other. Content placed *after* a sticky element inside its own track is not
    "under the stage" either: it scrolls past while the stage is still held.

23. **`html[data-motion="reduce"] .js X` has never matched anything, because `.js` is on
    `<html>` itself.** A descendant combinator needs a descendant; `html.js` is not inside
    `html`. Every motion-toggle rule written that way in `base.css` — for `.develop`,
    `[data-rise]`, `[data-draw]` and `[data-split]` — is dead. Nothing looks wrong, which
    is why it survived: the toggle calls `location.reload()`, and after the reload
    `wireDevelop` and `wireReveals` see `reduced()` and put every element in its final
    state from JavaScript before CSS matters. The `prefers-reduced-motion` half of each
    pair is fine. Found by reading computed style with `data-motion` set, not by looking.
    `src/styles/plates.css` writes its own rule without the `.js`; `base.css` is untouched
    because one agent holds it at a time. **Check a dead-selector suspicion by asking the
    DOM whether the selector matches, not by reading the rule.**

24. **A section can be correct and still fail the build on weight.** The portfolio re-lay
    was specified at "+14KB", which was right, and the page had 10KB of headroom under
    gate 8. Three cuts paid for it, in this order of value: the srcset ladders capped per
    plate at what the box can use (105 candidates to 59, which also stops a 2400w file
    being served to a 974px plate), the WebP `<source>` folded into the `<img>`'s own
    `srcset` (one tag less on all 30 photographs, same file to every browser), and the
    aspect ratio moved from an inline style to the `--a` that already carries the flex
    factor. **Measure the page before designing the markup**, and prefer the cut that also
    saves the visitor a download.

25. **Clearing an inline `opacity` at exactly 1 hands the element back to the
    stylesheet, and the stylesheet may say 0.** `runWrite` wrote
    `h.el.style.opacity = oo === 1 ? "" : String(oo)`, which is only safe for a host whose
    CSS opacity is 1. `.egglayer` starts at 0, so the two egg lanes that reach exactly 1 —
    the base and the cast shadow — were cleared to 0 and **had never once been drawn in
    the scrub edition**, at any keyframe, in either pin. The egg was lit layer by layer
    onto nothing. Found while proving trap 21: `eB` read 1.000 out of `jjRun.state` and
    0 out of `getComputedStyle` on the same frame, and at the T7 → K7 boundary the base
    dipped 0.998 → 0 in the frame the ending arrives. The memo on the line above already
    skips the unchanged write, so the shortcut bought nothing. **A value the runtime owns
    every frame should be written every frame; "let CSS have it" is a second author.**
    And when a lane's number and the pixel disagree, the writer is between them.

26. **One window cannot hold two durations.** A cue's `show` drove both the opacity and
    the grow-from-the-ticks transform of the second frame of a pair, and §4.5's T4 asks
    for a frame that "fades in over the first fifth of its window, and grows to fill the
    mat" — a 0.019-of-pin fade inside a 0.096-of-pin growth. Sharing the window made the
    fade as long as the growth, and the family sat on screen as two semi-transparent
    copies of itself at two sizes for 225px of scroll. Split into `show` and `grow`. The
    same shape of error, one transition earlier, gave scene 03's two sentences their
    photographs' windows: the frames of a pair are *meant* to overlap, the sentences are
    not, and two of them were legible through each other for 206px — which is the
    "crossfade, not a transformation" the owner rejected the old section for. **Before
    you reuse a window, ask whether the two things it will drive are meant to last the
    same length of time.**

27. **A runtime that MOVES nodes between two editions has to leave something behind, and
    `display: none` on what is left takes the whole section out of the accessibility
    tree.** The scrub edition hid the plates with `display: none` and `runMove` moved the
    seven photographs and the seven blocks of sentences into a stage that was
    `aria-hidden="true"`, so in the edition most desktop visitors get, **every word and
    every photograph of `#light` was unreachable**: a DOM walk honouring display,
    visibility and aria-hidden found 14 reachable strings and 376 characters, against 153
    and 4,231 now. Nothing looked wrong, and the comment above `renderStage` asserted the
    opposite ("screen readers get the five articles, in reading order, in every mode") —
    the code and its own documentation had drifted apart. The fix is three things that
    belong together: `runMove` inserts a clone where each node stood before moving the
    original, the plates are hidden by clipping (`block-size: 1px; overflow: hidden;
    clip-path: inset(50%)`) rather than removed, and the stage aria-hides only the three
    cells that now hold a duplicate, so its index stays reachable and its plan is one
    `role="img"` with `run.a11y.stage` as its label. **When you move a node out of the
    copy that is the accessible one, ask what is left in it — and prove it by walking the
    DOM and counting, in every mode.** Clipping costs one layout of the plates per resize
    (2.7ms at 1440px, none per frame) and nothing in page weight; the clones' photographs
    are the same lazy `<img>` at the same URL and never load.

28. **`offsetLeft` and `offsetTop` are integers, and that is half a pixel of false
    residual in any §8.4 comparison.** Checking the live plan against the static one, the
    walls came out 0.547px apart and the pools 0.511px — both inside the geometry and both
    wrong, because the untransformed box position was being read off `offsetTop`, which
    rounds. `getComputedStyle(el).left` / `.top` give the used value in subpixels for a
    positioned element, and the same elements then measured 0.025px apart. The sibling
    trap: a 1px hairline is 1px in both renderers, so in PLAN UNITS it is a different
    width in a half-size plan (K7 draws K1's plan beside its own) — compare a hairline on
    its centre line, never on its edges.

29. **An angle is a position at a distance, and a transform-origin scoped to one edition
    is a bug in the other.** Three of a kind, all found by comparing the two renderers
    numerically at every hold: (a) `.stage .floor` carried `transform-origin: 0 0` while
    the base `.floor` rule carried none, so the plates edition — the base HTML, what a
    crawler and a no-JS visitor get — scaled its floor about its centre and put the grid
    221.8 × 184.8px off at every keyframe whose grid scale is not 1; (b) under border-box
    sizing a `block-size: 0` box still keeps its own 1px border, so `50% 100%` is one
    pixel BELOW the line it turns, which is (sin r, 1 − cos r) of error — 0.60px at 35°;
    (c) the writer rounded rotations to 0.1°, which at the end of a 150-unit wedge edge
    (792px) is 1.4px, so §8.4's half-pixel check could not be met by any fix to the
    geometry until `dg()` kept two decimals. **Before trusting a residual, ask what the
    quantisation of the number that produced it is worth in pixels at the far end of the
    longest thing it moves.**

30. **Trap 21's fix was only half an answer, because a step window has two sides.** Making
    T7's ten ending lanes a STEP at `[1, 1]` so the fire owns K7's rise is right going
    forward and leaves nothing at all owning the way back: scroll UP out of the K7 hold and
    no fire runs, so the three flash pools, the sitter's lit crescent, the spill and five
    egg layers all went from their drawn strength to zero **in one frame** at p = 0.92 of
    pin B. Measured at 100fps: pk1 0.900 → 0 between two consecutive frames 10ms apart,
    while the egg's base — which has a real window, `[0.88, 1]` — took a further 830ms and
    0.0175 of the pin to fade. The closing argument of the whole section is three battery
    flashes restoring exactly the K1 light, and it went out like a blown bulb.
    The lesson is general: **a window of no width hands its lane to another mechanism in
    ONE direction. Ask what owns it in the other.** Nothing position-based can fix this —
    give the lanes width and the forward scrub draws the rise the fire then dips, which is
    trap 21 again — so the exit is an event too, and the fade sits in `runFire` beside the
    rise it mirrors. Three things in it are worth keeping. It is ONE multiplier for all ten
    lanes, because what the ending claims is the *ratio* 0.9 / 0.35 / 0.6 and three
    staggered fades would break it on the way out. It ends on `Math.min` of a clock and a
    distance, because time alone leaves light hanging over a drawing that a fast flick has
    already carried back to the lawn, and distance alone never expires. And the distance is
    read off the incoming transition's own window table — the latest window that finishes at
    the keyframe, which is the last thing the scroll itself brings in (at K7, the egg's base
    at 0.018 of pin B) — so the light is always out before the shape it lit begins to go.
    Do not type that number as a constant.

31. **Absolutely positioned siblings paint in document order, and "both are on screen" is
    not something you get by setting two opacities to 1.** The mat's stack carries the three
    pairs' whole argument — a wide and a long lens on one ceremony, 40mm and 64mm on one
    family, the same aperture 1h44 apart — and at all three holds the 26% contact print sat
    *underneath* the later frame, which fills the mat: contact [747, 184, 912, 294] inside
    full [734, 176, 1368, 598], both opaque, and nothing of it visible at any of 25 sample
    points inside its own rectangle. The geometry had been right from the start and nobody
    had looked at the paint order. `scene.css`'s own comment above the rule said "so both
    are on screen at the hold", the specification says it twice (§3.1, and §4.5 T4 "Both
    are on screen throughout") and §4.8 even says which way round — "earlier above later" —
    so this is trap 27's shape with four witnesses: the code had drifted from its own
    documentation and the documentation was the one telling the truth. One declaration fixed
    it, `z-index: 2` on the frames the build stamps a `contact:` window on, scoped to
    `.run--scrub .stage__mat` so the clones trap 27 leaves behind in the plates keep
    `auto`. **When a comment claims two things are visible together, check it with
    `elementsFromPoint`, not with the two opacities.**

32. **A vignette removes an edge only where its gradient has finished, and the place to
    check is the boundary, not the middle.** Two marks on the plan had to stop being
    rectangles — the floor's lattice and the ambient wash — and the obvious fix, a
    generous ellipse centred where the light would be, leaves a straight line of the mark
    along whichever edge the ellipse has not reached. `ellipse 68% 66% at 50% 58%` still
    had 76% of the floor's dots alive along the bottom edge; `ellipse 76% 82% at 50% 40%`
    kept 20% of the wash in a line across the top. The arithmetic is one line — the
    normalised distance from the centre to each boundary point, `hypot((x−cx)/rx,
    (y−cy)/ry)`, has to be ≥ 1 everywhere — and only the inscribed ellipse `50% 50% at
    50% 50%` satisfies it: exactly 1 at the four edge midpoints, 1.414 at the corners.
    Every off-centre or oversized variant fails on the edge it is pulled away from. **An
    edge you can still see at 1.04:1 is still an edge**, and the whole point of removing
    the rectangle was that the plan has none. Run the boundary numbers before you trust a
    gradient to have no edge; the middle always looks right.

33. **A development page that keeps its own copy of a production number becomes evidence
    for a drawing the site does not draw.** `tools/glyph-sheet.mjs` is §8.3 step 2's
    acceptance gate — the page you look at to decide whether a glyph reads — and it is
    deliberately throwaway, with its own small copy of the K1 geometry. Three of those
    numbers were the cable sockets, which also live in `run.mjs`. When the sockets moved
    off the lights' axes the sheet went on drawing the old ones, so the one artefact whose
    job is to show what the drawing looks like showed the exact mark that had just been
    removed, and nothing failed. Throwaway maths may stay throwaway; a number the site
    also holds may not be typed in a tool. It imports `SOCKETS` now. **The contract's own
    line — "a number typed twice is a number that will disagree with itself" — applies to
    the tools that judge the output, not only to the output.**

34. **A paint order pinned to an attribute pins a ROLE that does not hold still, and
    trap 31's fix is what proved it.** That fix raised every frame the build stamps a
    `contact:` window on — `.kf__ph[data-cue*="contact:"] { z-index: 2 }` — and it is
    right at all three holds and wrong for half of T4, the one pair whose second frame
    grows out of the first. The 40mm frame carries the window, so it was raised from the
    first instant of it, while it was still the full-size departing frame and the arriving
    64mm frame was a 55% crop inside it. Measured at one sample per 0.001 of pin B, with
    an opacity-aware `elementsFromPoint` at 50 points in each frame's painted rect: from
    p = 0.109 to 0.146 the arriving frame had **0 of 50 points visible** — its whole
    fade-in and the first two fifths of its growth, 89px of scroll at 1440 × 900 — and the
    wrong frame was on top to p = 0.149, 96px. It looked like a frame emerging from behind
    the shrinking one at 40% size, so the gesture the scene is built on was the one part of
    it nobody could see. Document order broke the hold and left the grow right; the
    attribute fixed the hold and broke the grow. Neither state of the code ever made
    §4.5 T4's "Both are on screen throughout" true.
    The two scales cross at 0.378 of the eased growth, where both frames are 72% of the
    mat, so for the first 38% of that window the arriving frame is the smaller one and
    afterwards the departing one is. **The raise has to follow the size, which is the
    state, and the runtime already computes it**: `runCues` puts `is-above` on the smaller
    of the mat's visible frames and the stylesheet raises that. Smaller above larger is
    also §4.8's "earlier above later" at every hold, and it is the only order under which
    neither frame can be wholly hidden — through a crossover each sticks out of the other,
    and only the smaller one is ever contained. After: 97 + 212 + 105 samples with both
    frames above zero across the three pairs, 0 with the wrong frame on top, 0 wholly
    occluded, 25 of 25 interior points on the contact at every hold; and over both pins at
    0.001, never more than two frames visible at once and never more than one raised.
    **Check a z-order the way trap 31 says to check a comment — with `elementsFromPoint`,
    at every position of the transition and not only at the holds. A fix verified only
    where the bug was found is half a fix, and its other half is the mirror bug.**

35. **`Math.min` of a clock and a distance is monotonic only while both move the same
    way.** Trap 30's K7 exit fade ends on the smaller of a 600ms decay and how far the
    scroll has carried the drawing off the hold, which is right in both of the cases it
    was designed for. Reverse direction *inside* the 600ms and the two disagree: the
    distance recovers as the reader comes back toward the hold while the clock goes on
    draining, so `min` follows the clock and the light dims as the reader scrolls back
    toward it. Measured at 60fps on the same scripted reversal: p rose 0.918403 → 0.919881
    over ten frames while pk1 fell 0.242 → 0 — the pools went out entirely on the way in.
    It self-corrects at the hold, because the rise takes the fade's level as its floor, so
    it is an order of magnitude smaller than the bug trap 21 closed and it had survived.
    The fix is two lines in `runFire`: the clock does not advance on a frame whose `S.p`
    moved toward the hold. Scrolling away and standing still both still advance it, so
    "distance alone never expires" is intact — the clock is only ever held by motion
    toward the hold, and that motion ends at the hold. Proved by A/B on one scripted
    scenario against the same build with the two lines taken out of `dist/app.js`: ten of
    ten approaching frames dimmed before, zero of twelve after; the steady backward fade
    is identical to the last digit over 48 frames, and the forward rise is untouched
    (≤0.009 of rAF jitter on a curve driven by a clock, same code path).
---

## 7. How the owner wants this work done

Recorded because they were explicit instructions, not inferences:

- **Use subagents and workflows aggressively.** The owner asked twice, and noted when they
  were not being used.
- **Model tiers by task.** Ground-level and fundamental design → **Fable**. Implementation
  and execution → **Opus**. Routine systemic visual checks and verification → **Sonnet**.
- **Record everything losslessly.** Raw briefs verbatim in `docs/brief/raw/`, research with
  sources in `docs/research/`, design rationale in `docs/design/`. The reasoning matters as
  much as the conclusion, because whoever changes a decision needs to know what it was
  balanced against.
- **Sync to the remote at milestones.** Commit and push as work lands, not in one batch.
- **Copy must not sound AI-written.** Prose is polished against the `wanjun-writing-skills`
  voice. Avoid the register of marketing filler; short sentences, concrete nouns, no
  tricolons, no "elevate" or "seamless" as adjectives.

---

## 8. What is still open

Keep this current. Items here need the owner or a licensed professional; none of them block
the site, which is live and correct.

- **A California attorney must review the agreement.** Not optional.
- The graduation price for three or more people.
- Whether the family rate stands — $100 per 20 minutes with a one-hour minimum makes an hour
  $300, the figure that was rejected as too expensive for weddings.
- Whether $999 is the wedding price to publish.
- A Venmo business profile, or directing clients to Zelle.
- Equipment still *Unknown*: the brands of the speedlights, strobes, LED panels and softbox
  sets; the model of the f/1.8 Sony prime; how many tripods; whether the R6 Mark II and the
  70-200mm are still in use.
- A real photograph of Jake to replace the stand-in silhouette. **It has a visible defect
  now, not only when it is swapped:** the source frame cut off his back, and `scaleX(-1)` on
  `.jake-figure--hero` mirrors that cut onto the figure's left, where open canvas sits
  behind it. At 1440 the straight edge is at x≈915, mid-cover, in both Chromium and WebKit.
  The phone rule already bleeds it off the margin; desktop does not. Dropping the mirror
  fixes it and turns him to face the headline rather than away from it, but that is a
  composition decision for the owner.
- Portfolio photograph selection, and the booking/contact copy — both deferred by the owner
  to a later brief. The 21 plates now on the page are §7.6's provisional sequence, and they
  live in `src/plates.mjs` precisely so that his selection is a data edit. Two things to put
  in front of him with it: whether plates should have a drawn edge on the near-black ground
  (`src/styles/plates.css` has the one-line change and the measurements both ways), and a
  sentence per plate to replace the three `portfolio.alt.*` templates, which §9.3 calls a
  floor rather than the goal.
- **The run's three plan keyframes.** K1, K2 and K7 are correct practice for this kit and
  nobody has confirmed Jake sets his lights this way. They are tagged "Plan, not a
  photograph", they carry no exposure number and they show an egg rather than a face, but
  he should read the three sentences and look at the three plans. A correction is a
  pose-table edit.
- **Two real studio photographs.** There is no studio frame in the repository. Two would
  replace the egg at K1 and K2, supply real exposure numbers for them and turn the
  section's opening from plan into proof. The single most valuable thing he could send.
- ~~Safari.~~ **Checked 2026-11-28, no differences found.** Driven with Playwright's
  WebKit 27.2 against the installed Safari 27.0 — the same engine generation, so this
  covers engine-level rendering and script behaviour, but not Safari's own chrome or font
  smoothing. Both locales on the live site: zero console errors, zero failed requests, the
  variable axis moves (28.6px between wght 300 and 800), `mask-image` works unprefixed so
  the cover silhouette is intact, both stages resolve to `position: sticky`, the clipped
  accessible copy is 1440x1 as intended, and the ending holds at exactly 0.9 / 0.35 / 0.6
  and fades over ten values with no upward step — identical to Chromium.
  Driving Safari.app itself needs `safaridriver --enable`, which asks for an admin
  password; that remains undone and is the only part of "Safari" not covered.
  measured in the built-in Chromium browser: across a scripted sweep of all of pin A the
  median frame was 10.0ms, the 95th 10.1ms, the worst 11.7ms, and there were no long
  tasks; the per-frame cost of the pose function plus about 94 host writes is 0.02–0.05ms.
  §8.3 step 4 says to check it in Safari on a mid-range laptop, and that has not been
  done. The remedies it names, in order, are fewer simultaneous movers, then `will-change`
  scoped tighter, then merging static environment elements into one layer; today
  `will-change` is on the glyphs, pools and wedge edges of a pin only while that pin is
  on screen, and at most 35 of 94 hosts change in any 2% step of a pin.
- **§4.7's readout strips are per-cell but the held underline is per-pair.** A value that
  spans the two frames of one pair is underlined, as the plates edition does it. A value
  that happens to span three rows across a scene boundary — ISO 100 covers both lawn
  frames *and* the graduation — is not underlined, because "these two frames share it" is
  the claim the underline makes. It still does not move, which is the point.
- **§4.5 T3's second readout row has never been shown in the scrub edition.** `.readout--
  second` is emitted by `renderStage` with `opacity: 0` in `scene.css` and a
  `data-cue="show:…"` the runtime never reads: `runMove` only claims `[data-cue][data-pin]`
  outside the stage, and this element has no `data-pin` and is inside the stage. So the
  second camera's capture line — 24mm f/4 on the a6300, under the first — is in the DOM at
  zero opacity at every scroll position. Trap 25 is its sibling: there a lane the runtime
  owned was handed back to a stylesheet that said 0; here nothing ever owned it. The fix
  is to claim it in `runStage` beside the readout it belongs to (`S.cues.push(cueOf(sec,
  false))`), and it is left here rather than done because it makes something appear on
  screen that nobody has yet seen, which wants the owner's eye and a verification pass of
  its own. Found 2026-11-28 while walking the DOM for trap 27.
- **The live plan draws a far band edge where the static plan draws none.** Past the
  hyperfocal distance the depth of field is unbounded: `run.mjs`'s `band()` omits the far
  edge, `app.js` clamps it to the wedge's own end so a line does not blink off mid-scrub.
  The two therefore disagree about the NUMBER of band elements for the whole of pin A
  after p = 0.722 (the K3 hold, T3 and the K3b hold). It is invisible: sampled every
  0.001 of the pin across that range, the far edge never once intersects the plan's
  120 × 100 clip box, so nothing is drawn either way. Left alone deliberately — both
  behaviours are defensible and the choice belongs with whoever owns the drawing — but a
  §8.4 run will report it as a count mismatch at K3b, so it is written down here.
- **`about.para3` has no new home yet.** §1 of the specification deletes it; its facts —
  two full-frame bodies, constant-aperture zooms, an 85mm prime — move to the kit line in
  the interlude, which is not built. It is still rendered on purpose. Trap 10 is exactly
  this, so delete it when the interlude lands and not before.
- **`@jjstudio.photography` overflows the page at 768px**, by 47px, in `#enquire`. It
  predates the run and is a one-line fix in `base.css`: `.contact-list a` needs the
  `overflow-wrap: anywhere` that only the `mailto:` link has today. Left alone because
  `base.css` is held by one agent at a time.

---

## 9. Keeping this file current

**`AGENTS.md` is a pointer to this file, not a second copy.** Two agents have now written a
full duplicate of this document there; the second was already 21 lines stale within the
session that wrote it, missing exactly the traps recorded that afternoon. If a tool you use
looks for `AGENTS.md`, it will find the pointer and arrive here. Do not expand it.


**This file is the handover. If you learn something here that the next agent would otherwise
have to rediscover, write it down before you finish.**

The owner asked specifically that this document be maintained by each agent in turn, so that
whoever comes next — including Jake's own agent, long after this — can pick the project up
without re-deriving it.

What belongs here:

- **A new trap.** Anything that cost you more than a few minutes and was not obvious. Add it
  to section 6 with the *cause*, not just the symptom. "The selector broke" is useless; "the
  child combinator stopped matching when a wrapper element was introduced" is the thing worth
  knowing.
- **A new rule.** Any constraint a future change could violate without noticing. Say why it
  exists.
- **A structural change.** If you add a directory, a build step or a check, describe it in
  section 3 or 5 and say what it is for.
- **A resolved or new open question.** Keep section 8 honest in both directions — strike what
  is settled, add what has surfaced.
- **New owner direction.** Append the verbatim brief to `docs/brief/raw/` first, then record
  the decision here.

What does not belong here: anything git history, the code or the READMEs already say. This
file is for what you cannot read off the repository.

Write it the way the rest of the repo is written — plainly, with the reasoning, and without
overstating what was actually verified. If you checked something, say so. If you did not,
say that instead.

36. **A staggered rise and a uniform fall cannot hand over through a single number.** The
    ending's rise lights key, fill and rim on three staggered clocks; the fall takes them
    out together, on one, so the 0.9 / 0.35 / 0.6 ratio survives the exit. Both are right
    on their own. But a reversal mid-rise hands from one to the other, and the first two
    attempts both passed a *scalar* across that boundary — first a hard-coded `lvl: 1`,
    then the rise's key-lane level as a cap. Neither can describe a staggered state:
    mid-rise the lanes are nowhere near the finished ratio, so writing the ratio snapped
    them to it. Measured: reversing two frames after the hold sent the rim light from 0 to
    0.566 **in one frame**, the light arriving because the reader scrolled away. The fall
    now carries `from`, a per-lane snapshot of what was actually on screen, and fades that
    to zero. From a settled hold `from` is the hold's own values, so the shipped curve is
    unchanged to the bit.

    The general shape, and the third time this section has shown it: **when two mechanisms
    own the same quantity at different times, the handover state is as real as either
    mechanism, and it has to carry everything the receiving side writes.** Check a handover
    by reversing *during* it, not after it.

*Last substantive update: 2026-11-28 — single-source bilingual contract, self-hosted fonts,
GitHub Pages enabled and deploying; typography moved from the Newsreader / Noto Serif SC /
Inter serif system to Plus Jakarta Sans + Noto Sans SC; `#light` rebuilt as the run,
plates edition, with the §8.2 build gates; then the engine, §8.3 steps 4 to 7 — the
damped follower, the scrub and step editions, the fire pulse and the kicker; then the run
made reachable in every mode (traps 27-29) and the two renderers brought back into
agreement — measured at every hold, worst residual 0.104px against §8.4's 0.5px; then the
run's register pulled back from the engineering plate (§2, §3) and five Chinese second
meanings fixed; then the ending made symmetric and the contact print made visible (traps
30-31) — the fire owns K7's light in both directions now, and the earlier frame of a pair
paints above the later one; then the register pulled out of the MARKS as well as the
words (§3) — the floor is a stipple, the ambient wash has no edge and the three mains
cables are cords with plugs rather than dimension lines with terminators — pack and
leave given back its half of the stage (the unlit egg holds to the end of the room, and
the plate the specification already draws for that transition carries its tag), and
`run.tag.plan` made true in Chinese on a plan with no lights in it; then the mat's paint
order made a state rather than an attribute (trap 34) — the raise follows the smaller
frame, so T4's arriving frame is visible for the whole of its growth and the three
contact prints still sit on top at the holds, checked at every 0.001 of both pins — and
the K7 exit fade made monotonic on a reversal (trap 35).*
