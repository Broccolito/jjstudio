# Vendored typefaces

The three faces `src/styles/tokens.css` asks for, self-hosted. The site makes **no
third-party request**: there is no Google Fonts link and never should be. Before this,
nothing loaded the fonts at all and every page fell back to the system serif.

All three are under the SIL Open Font License 1.1. The licence files travel with the
subsets into `dist/` — redistributing an OFL face without its licence is not permitted —
and the OFL notice (name IDs 13/14) is kept inside each `.woff2`.

Regenerate with `tools/build-fonts.py`, which also writes `fonts.json`. Output is
deterministic: re-running on unchanged content reproduces the same bytes.

## What is here

| file | family | version | axes kept | glyphs | size |
|---|---|---|---|---|---|
| `newsreader-latin-roman.woff2` | Newsreader, roman | 1.003 | `opsz` 6–72, `wght` 200–800 | 403 | 174.2 KB |
| `newsreader-latin-italic.woff2` | Newsreader, italic | 1.003 | `opsz` 6–72, `wght` 200–800 | 403 | 196.5 KB |
| `inter-latin.woff2` | Inter | 4.001 (`git-66647c0bb`) | `opsz` 14–32, `wght` 100–900 | 506 | 106.3 KB |
| `noto-serif-sc-subset.woff2` | Noto Serif SC | 2.003-H1 | `wght` 200–900 | 917 (363 Han) | 212.7 KB |

689.6 KB in all, but no page loads all four: English pulls roman + Inter above the fold and
the italic on scroll; Chinese pulls the CJK face + Inter and reaches the roman only at the
equipment names. The axes are not just present in `fvar` — the script verifies `gvar` still
carries a non-zero delta along each one, and the shipped files were checked by
instantiating them at the extremes `base.css` uses (`opsz` 16→72 moves all 28 points of
`H` and its advance 1600→1649; `wght` 300→600 moves them again).

## Sources

Upstream variable TTFs from `google/fonts`, pinned to a commit rather than `main`:

```
Newsreader       google/fonts@8b0a1d0f5983c89bc2b93f1b5fb55f9e252744b5
                 ofl/newsreader/Newsreader[opsz,wght].ttf          sha256 8a08d13f…54d7c1
                 ofl/newsreader/Newsreader-Italic[opsz,wght].ttf   sha256 79666861…364792
Noto Serif SC    google/fonts@8b0a1d0f5983c89bc2b93f1b5fb55f9e252744b5
                 ofl/notoserifsc/NotoSerifSC[wght].ttf             sha256 050080d9…0c66f9
Inter            google/fonts@0b58fb370093f9a9f4ff785d94405710b79de67c
                 ofl/inter/Inter[opsz,wght].ttf                    sha256 29160a80…559031
```

They land in `source/`, which is **git-ignored** — 26 MB, of which 24 MB is Noto Serif SC's
full 30,928-glyph CJK set. Same trade as `assets/photos/`: originals on disk, derivatives
in git. `tools/build-fonts.py` re-downloads anything missing.

## The subsets

**Latin** (`LATIN` in the script) is a fixed repertoire, not derived from the content:
Basic Latin, Latin-1, Latin Extended-A, the general punctuation the copy uses, currency,
a few maths signs, `fi`/`fl`. An English page gains words far more often than a Chinese
one gains characters, so a face that covers Latin properly never needs re-cutting for a
typo fix. Latin Extended-A costs ~46 KB and earns it on pinyin macrons (ā ē ī ō ū) and
European client names. One file per style instead of Google's latin / latin-ext split:
Google serves Newsreader as 128 KB + 84 KB, this is 174 KB for the same coverage.

**Chinese** is exactly the characters `content/*.json` uses — 363 Han — plus CJK
punctuation, the fullwidth and vertical forms, and ASCII digits and punctuation so a mixed
run such as a price or a focal length does not drop out of the face mid-line. 25 MB → 213 KB.

That cut is what makes the **coverage gate** in `src/build.mjs` necessary. Add a Chinese
character to `content/zh.json` and it has no glyph here, so the browser walks on to Songti
SC and the page shows one character in a different typeface — invisible in review. The gate
reads `fonts.json` and fails the build:

```
font coverage lint failed:
  U+9F49 "齉" at zh.nav.work is in no vendored face — it would fall back to a system typeface
  fix: python3 tools/build-fonts.py   (re-cuts the subsets and the manifest)
```

It runs in CI too, because CI runs `node src/build.mjs` and the subsets are committed —
no Python needed on the runner.

## fonts.json

Generated; do not edit. `covered` is the union, per face, of the codepoints that are **both**
in the file's `cmap` **and** inside the `unicode-range` its `@font-face` rule declares —
what a browser will really set in a vendored face. Each face's `unicode_range` is the exact
string `src/styles/fonts.css` must declare, so the stylesheet and the gate cannot drift.

The CJK rule declares `U+4E00-9FFF` whole while carrying only 363 of those characters. That
is deliberate: the face has to be *eligible* for a Han character nobody has typed yet, or
the browser would never consult it. Eligible-but-absent degrades to Songti SC rather than
tofu, and the gate turns it into a build failure.

## Measured and rejected

* Clipping Newsreader's `opsz` to the 16–72 the stylesheet uses: saves 9 KB, silently
  clamps any future value below 16.
* Pinning Inter's `opsz` at 16 (the only value the site sets): saves 28 KB, removes an axis
  a reader would expect to find in `fvar`.
* Narrowing Noto Serif SC's `wght` to 300–700: makes the file **bigger** (263 KB).
  Instancing a sub-range has to synthesise new intermediate deltas.

## One upstream surprise

`base.css` asks for `font-feature-settings: "onum","pnum"` in body copy and
`"lnum","tnum","cv11"` in labels. **Neither Newsreader nor Inter has `onum` or `lnum` at
all** — Newsreader has no `cv11` either. Those declarations have never done anything and
cannot: the features are not in the upstream fonts. `pnum`, `tnum` and Inter's `cv11` do
exist and are retained. The script prints the absent ones on every run.

Retaining them took care: fontTools' default feature set contains none of the figure-set
features, so a plain subset would leave `font-feature-settings` with nothing to switch to;
but *replacing* the default set with the figure features drops `kern` and `liga`, which is
far worse. The script unions the two.
