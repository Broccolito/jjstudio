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
src/scenes/            CONTRACT.md for the replacement equipment section (not built yet)
assets/web/            responsive images + manifest.json
assets/fonts/          subset woff2 + a codepoint manifest
```

`node src/build.mjs` writes `dist/`. Root `index.html` is the hreflang `x-default` and the
only page that redirects; `/en/` and `/zh/` are real pages.

**Base path.** This is a GitHub Pages *project* site, so everything is served under
`/jjstudio`. That lives once, in `content/shared.json` as `site.base`. Any new URL you emit
must go through the existing prefixing — a path that works locally and 404s in production is
almost always this.

### The scroll runtime

`src/app.js` is IntersectionObserver + sticky positioning + a single rAF loop, animating
**transform and opacity only**. Wirings: `wireDevelop`, `wireReveals` (splits lines into
overflow masks), `wireParallax`, `wireProgress`, `wireMotionToggle`, `wireLangSwitch`. There is a motion toggle and `prefers-reduced-motion`
is respected; if you add motion, add it to both paths.

### The equipment section — deleted, being replaced

There is no equipment section right now. `#light` renders a heading and nothing else, on
purpose and temporarily.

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

Two leftovers a rebuild must deal with, neither urgent:
`src/scenes/CONTRACT.md` is still the old figure contract verbatim and needs rewriting for
flat glyphs; and the `gear` block in `content/shared.json` is currently referenced by no
source file, because the figure modules were its only consumer — the rebuild reads
equipment names from it again, so leave the data alone.

### Images

`tools/build-images.py` — AVIF and WebP at five widths, Lanczos resize then unsharp mask
(that order), quality stepped *down* as width goes up because detail hides compression, plus
LQIP data URIs. 205MB of originals became 55MB of web images; 107KB median at 1200px.

Originals live in Google Drive and are **git-ignored** (`assets/photos/`). Only derivatives
are committed. Same trade for `assets/fonts/source/`.

### Fonts

Self-hosted, no third-party requests: **Plus Jakarta Sans** (roman + italic, variable
`wght` 200-800) for Latin and **Noto Sans SC** (variable `wght` 100-900) for Chinese. Built
by `tools/build-fonts.py`. 224.8 KiB in all, where the retired Newsreader + Noto Serif SC +
Inter were 689.2 KiB.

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
- A real photograph of Jake to replace the stand-in silhouette.
- Portfolio photograph selection, and the booking/contact copy — both deferred by the owner
  to a later brief.

---

## 9. Keeping this file current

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

*Last substantive update: 2026-11-28 — single-source bilingual contract, self-hosted fonts,
GitHub Pages enabled and deploying; typography moved from the Newsreader / Noto Serif SC /
Inter serif system to Plus Jakarta Sans + Noto Sans SC.*
