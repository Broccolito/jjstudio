# Vendored typefaces

The two faces `src/styles/tokens.css` asks for, self-hosted. The site makes **no
third-party request**: there is no Google Fonts link and never should be.

Both are under the SIL Open Font License 1.1. The licence files travel with the subsets
into `dist/` — redistributing an OFL face without its licence is not permitted — and the
OFL notice (name IDs 13/14) is kept inside each `.woff2`.

Regenerate with `tools/build-fonts.py`, which also writes `fonts.json`. Output is
deterministic: re-running on unchanged content reproduces the same bytes, which was
checked by cutting the subsets twice around a content change and comparing sha256.

## Why these faces

The owner asked for the typography of nationalgeographic.com. That is **Geograph**, by
Kris Sowersby (Klim Type Foundry), commissioned in 2016 and licensed — **not ours, and no
Geograph file may be downloaded or shipped here.** Its metrics were read off the live site
with canvas `TextMetrics` instead, and 21 open faces were measured against them in
`docs/design/type-specimen.html`, which recomputes every number in the reader's browser.

**Plus Jakarta Sans** is the closest face that clears the hard requirements: set width
+0.5% on the site's own cover line, `O` circularity 0.970 against Geograph's 0.981, and it
carries Geograph's letterform tells (spurless double-storey `a`, single-storey `g`,
slant-cut `t`, splayed `R` leg, flagged `1`, closed `4`). **Noto Sans SC** is the Chinese
companion, chosen by measured ink density rather than by name: at 19px its Han sits against
Plus Jakarta Sans' Latin at a ratio of 0.826, where Noto Sans SC's *own* Latin scores
0.807 — 2.4% off the relationship Noto's designers set. Faces that scored 13–17% darker
would read as pasted into a Han line.

The full reasoning, including why DM Sans was rejected after two earlier passes chose it,
is in [`docs/design/dark-and-type.md`](../../docs/design/dark-and-type.md).

## What is here

| file | family | version | axes kept | glyphs | size |
|---|---|---|---|---|---|
| `plus-jakarta-sans-latin-roman.woff2` | Plus Jakarta Sans, roman | 2.071 | `wght` 200–800 | 450 | 37.1 KiB |
| `plus-jakarta-sans-latin-italic.woff2` | Plus Jakarta Sans, italic | 2.071 | `wght` 200–800 | 450 | 40.3 KiB |
| `noto-sans-sc-subset.woff2` | Noto Sans SC | 2.004-H2 | `wght` 100–900 | 870 (316 Han) | 147.4 KiB |

**224.8 KiB in all (230 KB), down from 689.2 KiB (706 KB)** for the retired Newsreader
roman + italic, Inter and Noto Serif SC — a 67% cut, and one fewer file. No page loads all
three: measured on the built pages, an English first view fetches 77.3 KiB of font (roman,
then the italic when the pull-quote comes into the DOM) and never touches the Chinese file;
a Chinese first view fetches 184.5 KiB (the CJK subset and the roman) and never touches the
italic.

Neither face has an `opsz` axis — no candidate that cleared the figure-set requirement had
one — so `base.css` carries no `font-variation-settings` at all. The axes that are here are
not merely present in `fvar`: the script verifies `gvar` still carries a non-zero delta
along each one after subsetting, because an axis whose deltas were pruned still reports
itself and still does nothing.

## Sources

Upstream variable TTFs from `google/fonts`, pinned per family to the commit that last
touched that family's directory rather than to `main`:

```
Plus Jakarta Sans  google/fonts@25a276f3bd3151971e8af3d56f43c9f9a168ee07   (2026-11-14)
                   ofl/plusjakartasans/PlusJakartaSans[wght].ttf
                       sha256 89b3fb38aa0d275d7a731d0d817a4f1622b316b4d7fbdedcf02ee9099ff68bc8
                   ofl/plusjakartasans/PlusJakartaSans-Italic[wght].ttf
                       sha256 9529eb888668b6a3c6dd75b6341a2fc5263fb6c9e788822e6117c29dd9e8b115
Noto Sans SC       google/fonts@a85815a42757630ce188fdad368c2dfc444d4773   (2026-03-25)
                   ofl/notosanssc/NotoSansSC[wght].ttf
                       sha256 a3041811a78c361b1de50f953c805e0244951c21c5bd412f7232ef0d899af0da
```

They land in `source/`, which is **git-ignored** — 18 MB, of which 17 MB is Noto Sans SC's
full 30,890-codepoint set. Same trade as `assets/photos/`: originals on disk, derivatives
in git. `tools/build-fonts.py` re-downloads anything missing. The retired Newsreader, Inter
and Noto Serif SC TTFs may still be sitting in that directory on an older checkout; nothing
reads them any more and they can be deleted.

## The subsets

**Latin** (`LATIN` in the script) is a fixed repertoire, not derived from the content:
Basic Latin, Latin-1, Latin Extended-A, the general punctuation the copy uses, currency, a
few maths signs, `fi`/`fl`. An English page gains words far more often than a Chinese one
gains characters, so a face that covers Latin properly never needs re-cutting for a typo
fix. Latin Extended-A earns its place on pinyin macrons (ā ē ī ō ū) and European client
names; Plus Jakarta Sans covers 126 of its 128 codepoints, missing only U+0149 and U+017F —
a deprecated letter and a long s.

The script now **prints every requested codepoint the source does not have**, naming the
letters and counting the rest. That is the one gap the coverage gate cannot see, because
the gate only tests the characters the content uses today. On the current faces the named
gaps are U+0149, U+017F, the okina pair U+02BB–02BC and the IPA stress marks U+02C8–02CC;
none is reachable from the copy, and the general-punctuation and currency blocks are
requested whole on purpose, so no Latin text face carries them in full.

**Chinese** is exactly the characters `content/*.json` uses — 316 Han — plus CJK
punctuation, the fullwidth and vertical forms, and ASCII digits and punctuation so a mixed
run such as a price or a focal length does not drop out of the face mid-line. 18 MB → 147
KiB.

That cut is what makes the **coverage gate** in `src/build.mjs` necessary. Add a Chinese
character to `content/zh.json` and it has no glyph here, so the browser walks on to PingFang
SC and the page shows one character in a different typeface — invisible in review. The gate
reads `fonts.json` and fails the build:

```
font coverage lint failed:
  U+9F49 "齉" at zh.nav.work is in no vendored face — it would fall back to a system typeface
  fix: python3 tools/build-fonts.py   (re-cuts the subsets and the manifest)
```

That is a real run, not an illustration: the whole loop was exercised — inject the
character, watch the build fail and name it, re-cut (870 → 871 glyphs), watch the build
pass, revert, re-cut again and confirm the files came back byte-identical.

It runs in CI too, because CI runs `node src/build.mjs` and the subsets are committed —
no Python needed on the runner.

## fonts.json

Generated; do not edit. `covered` is the union, per face, of the codepoints that are **both**
in the file's `cmap` **and** inside the `unicode-range` its `@font-face` rule declares —
what a browser will really set in a vendored face. Each face's `unicode_range` is the exact
string `src/styles/fonts.css` must declare, so the stylesheet and the gate cannot drift.

The CJK rule declares `U+4E00-9FFF` whole while carrying only 316 of those characters. That
is deliberate: the face has to be *eligible* for a Han character nobody has typed yet, or
the browser would never consult it. Eligible-but-absent degrades to PingFang SC rather than
tofu, and the gate turns it into a build failure.

## One thing the stacks have to do by hand

The English page has exactly two Han characters on it: **中文**, the language switch. In the
normal label stack those two glyphs make the whole 147 KiB Chinese subset eligible, and
every English visit downloaded it for them — the old build did the same for 213 KB.
`--font-switch` in `tokens.css` exists only for that link: it puts the system Chinese sans
faces ahead of the vendored one, so the switch costs nothing on macOS, iOS, Windows and
Android, keeps Plus Jakarta Sans in front so the Chinese page's own `EN` label stays in the
page's Latin face, and still ends in `"Noto Sans SC"` so a machine with no CJK font at all
gets a real face rather than tofu. Verified in the browser: an English load now requests
the roman and the italic and nothing else.

## Measured and rejected

* Clipping `wght` to the 300–600 the stylesheet uses: saves 2.4 KiB roman and 3.0 KiB
  italic, and silently clamps the first value anyone sets outside the clip.
* The same clip on Noto Sans SC makes the file **bigger** — 179.7 KiB against 147.4 —
  because instancing a sub-range has to synthesise new intermediate deltas. The retired
  Noto Serif SC behaved the same way, so this is a property of CJK deltas, not of one
  release.
* Splitting Latin into Google's `latin` / `latin-ext` pair: a second request per style to
  save a few KB on a page that needs Extended-A anyway.

## What the faces do and do not carry

`base.css` asks for `"pnum"` in body copy and `"tnum"` in labels, captions and prices.
Plus Jakarta Sans has both. It has **no `onum`, no `lnum` and no character variants at
all**, so `"cv11"` — which was Inter's single-storey `a` — went when Inter did, and `onum`
stays out for the same reason it always was out. It does carry `case`, `frac` and
`ss01`–`ss03`, which nothing asks for; adding one would be a design decision, not a fix.
The script prints the features each file really has on every run, and a `font-feature-settings`
declaration naming a feature the face lacks fails silently — that is trap 11 in `CLAUDE.md`,
and it is why this section exists.

Retaining the figure features took care: fontTools' default feature set contains neither
`pnum` nor `tnum`, so a plain subset would leave `font-feature-settings` with nothing to
switch to; but *replacing* the default set with the figure features drops `kern` and
`liga`, which is far worse. The script unions the two.
