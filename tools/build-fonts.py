#!/usr/bin/env python3
"""
Subset the self-hosted typefaces into web faces, and record what they cover.

The site sets Plus Jakarta Sans for Latin (roman and italic) and Noto Sans SC for Chinese.
Nothing is loaded from a third party at runtime — no Google Fonts link — so the faces are
vendored here. Sources are the variable TTFs from google/fonts, pinned to a commit so a
re-run produces the same bytes; they are downloaded into assets/fonts/source/ (git-ignored,
18 MB) and only the subsets are committed.

Why these two faces: docs/design/dark-and-type.md records the decision, and
docs/design/type-specimen.html is the measured specimen behind it. In short — the
commissioner asked for the typography of nationalgeographic.com, which sets Geograph (Kris
Sowersby / Klim). Geograph is licensed, is not ours, and must never be downloaded or
shipped; its metrics were read off the live site with canvas TextMetrics instead. Of 21
open faces measured against it, Plus Jakarta Sans is the closest that also clears the hard
requirements (set width +0.5%, O circularity 0.970 against 0.981, and real `tnum`/`pnum`),
and Noto Sans SC is the Chinese companion whose measured ink density it matches.

Quality decisions:

  * Variable, not instanced. base.css drives weights from 300 to 600 off one file per
    style. Pinning the axis would snap the whole scale to one weight, which is invisible
    in a diff and obvious on the page, so after subsetting the script checks each required
    axis twice: that it is still named in `fvar`, and that `gvar` still carries a non-zero
    delta along it. The second check is the one that matters — an `fvar` entry whose deltas
    were pruned is a dead axis that still reports itself as present.

  * Neither face has an `opsz` axis, and of the 21 candidates measured only DM Sans did —
    which failed the figure-set requirement. That is why base.css no longer carries a
    single `font-variation-settings` declaration: six of them asked for "opsz" on faces
    that have never had one. Trap 11 in CLAUDE.md is the same mistake with features.

  * Plus Jakarta Sans keeps the default fontTools feature set PLUS the figure-set features
    base.css asks for: "pnum" in body copy, "tnum" in labels, captions and prices. The
    default set includes neither, so a plain subset leaves `font-feature-settings` with
    nothing to switch to and the figures silently revert. Replacing the default set instead
    of adding to it is the other half of the trap: that drops `kern` and `liga`, which is
    far worse. (Plus Jakarta Sans has no "onum", "lnum" or "cv11" at all, so nothing in
    base.css asks for them. It does carry "case", "frac" and ss01-ss03, which nothing asks
    for either — adding one would be a design decision, not a fix.)

  * Noto Sans SC keeps only the DEFAULT feature set, which for this face is `ccmp`, `kern`,
    `liga`, `locl`, `palt`, `halt` and the vertical-writing tables. "*" would add `aalt`,
    `dlig`, `hist`, `ruby`, `fwid`, `hwid` and `vkrn`, and glyph closure over those pulls in
    a historical, ruby or width variant of every Han character we kept — several times the
    file for substitutions this site never requests.

  * The CJK repertoire is exactly the characters content/*.json uses, plus CJK punctuation,
    the fullwidth and vertical forms, and ASCII digits and punctuation so a mixed run
    (a price, a focal length) does not drop out of the face mid-line. The content uses 316
    Han characters; the face carries 20,976 of them in a 18 MB file that could never be
    served. (Both numbers are printed on every run — do not trust this comment over them.)

  * Hinting is kept (`prep`, `gasp`, `cvt`). macOS and iOS ignore it, but Windows GDI
    ClearType does not, and the tables are a few hundred bytes next to the outlines.

  * Latin is one face per style rather than Google's latin / latin-ext split. The whole
    repertoire is 37 KiB roman and 40 KiB italic, so splitting it would cost a second
    request per style to save a few KB on an English page. Latin Extended-A is carried
    because pinyin with macrons (ā ē ī ō ū) and European client names live in it; Plus
    Jakarta Sans covers 126 of its 128 codepoints, lacking only U+0149 and U+017F, a
    deprecated letter and a long s.

  * Measured and rejected: clipping "wght" to the 300-600 the stylesheet actually uses.
    On Plus Jakarta Sans it saves 2.4 KB roman and 3.0 KB italic (37.1 -> 34.7 and
    40.3 -> 37.3 KiB) and silently clamps anything outside the clip, so the first person to
    try a 700 masthead gets a synthesised bold and no warning. On Noto Sans SC the same
    clip makes the file BIGGER — 179.7 KiB against 147.4 — because instancing a sub-range
    has to synthesise new intermediate deltas. The retired Noto Serif SC behaved the same
    way, so it is a property of the CJK deltas, not of this release.

The manifest, assets/fonts/fonts.json, is the contract with the build: src/build.mjs reads
the covered codepoints out of it and fails if a content file uses a character no vendored
face carries, because such a character falls back to a system face and shows up as one
glyph in the wrong typeface. Re-run this script whenever content/*.json gains a character.

Needs fontTools and brotli (woff2 compression). The system python3 has no brotli, so:

    python3 -m venv .venv && .venv/bin/pip install fonttools brotli
    .venv/bin/python tools/build-fonts.py

Run: python3 tools/build-fonts.py
"""
import json
import os
import sys
import unicodedata
import urllib.request

SRC = "assets/fonts/source"
OUT = "assets/fonts"
CONTENT = "content"

# google/fonts commits. Pinned per family to the commit that last touched that family's
# directory, not to `main`: `main` moves under us and a re-run would then produce different
# bytes from the ones committed here. Checked with
#   curl -s "https://api.github.com/repos/google/fonts/commits?path=ofl/<family>&per_page=1"
PJS_COMMIT = "25a276f3bd3151971e8af3d56f43c9f9a168ee07"        # 2026-11-14
NOTOSANSSC_COMMIT = "a85815a42757630ce188fdad368c2dfc444d4773"  # 2026-03-25
RAW = "https://raw.githubusercontent.com/google/fonts"

# Latin repertoire: Basic Latin and Latin-1, Latin Extended-A for European names, the
# general punctuation the copy uses (en and em dash, curly quotes, ellipsis, bullet,
# middot, non-breaking and hair spaces), currency, the arrows and maths signs a spec sheet
# reaches for, and the fi/fl ligatures. Deliberately a fixed repertoire and not derived
# from the content: an English page gains words far more often than a Chinese one gains
# characters, and a face that covers Latin properly never needs re-cutting for a typo fix.
LATIN = [
    (0x0000, 0x00FF),  # Basic Latin + Latin-1 Supplement (c, middot, degree, fractions)
    (0x0100, 0x017F),  # Latin Extended-A
    (0x0192, 0x0192),  # florin
    (0x01FA, 0x01FF),
    (0x0218, 0x021B),
    (0x0237, 0x0237),
    (0x02BB, 0x02BC),  # okina, turned comma
    (0x02C6, 0x02CC),  # modifier circumflex, caron, stress marks
    (0x02D8, 0x02DD),  # breve, dot above, ring, ogonek, double acute
    (0x0300, 0x0304),  # combining accents
    (0x0306, 0x030C),
    (0x0312, 0x0312),
    (0x0323, 0x0323),
    (0x0326, 0x0328),
    (0x032E, 0x032E),
    (0x0331, 0x0331),
    (0x2000, 0x206F),  # General Punctuation
    (0x2070, 0x2079),  # superscript digits
    (0x2080, 0x2089),  # subscript digits
    (0x20A0, 0x20BF),  # Currency Symbols
    (0x2113, 0x2113),  # litre
    (0x2116, 0x2116),  # numero
    (0x2122, 0x2122),  # trade mark
    (0x2126, 0x2126),  # ohm
    (0x212E, 0x212E),  # estimated
    (0x2190, 0x2193),  # arrows
    (0x2202, 0x2202),
    (0x2206, 0x2206),
    (0x220F, 0x220F),
    (0x2211, 0x2215),  # sum, minus, division slash
    (0x221A, 0x221A),
    (0x221E, 0x221E),
    (0x222B, 0x222B),
    (0x2248, 0x2248),
    (0x2260, 0x2260),
    (0x2264, 0x2265),
    (0x25CA, 0x25CA),
    (0xFB01, 0xFB02),  # fi, fl
    (0xFEFF, 0xFEFF),  # byte order mark
    (0xFFFD, 0xFFFD),  # replacement character
]

# Added to the content characters for the CJK face. Chinese copy reaches for these whether
# or not today's text happens to contain them, and they are a few dozen glyphs.
CJK_EXTRA = [
    (0x0020, 0x007E),  # ASCII: digits and punctuation keep a mixed run in one face
    (0x00A0, 0x00A0),
    (0x00B7, 0x00B7),  # middot — used as a separator in both locales
    (0x2010, 0x2014),  # hyphens and dashes
    (0x2018, 0x2019),
    (0x201C, 0x201D),
    (0x2026, 0x2027),  # ellipsis, hyphenation point
    (0x2E80, 0x2EFF),  # CJK Radicals Supplement
    (0x3000, 0x303F),  # CJK Symbols and Punctuation (ideographic space, 、。《》「」)
    (0xFE10, 0xFE1F),  # Vertical Forms
    (0xFE30, 0xFE4F),  # CJK Compatibility Forms
    (0xFF00, 0xFFEF),  # Halfwidth and Fullwidth Forms (，：！？（）)
]

# What src/styles/fonts.css declares as the CJK face's `unicode-range`. DELIBERATELY wider
# than the 363 characters actually cut: the rule has to make Noto Sans SC eligible for any
# Han character, including one someone adds tomorrow, or the browser would never even look
# at it. Where the range is eligible and the glyph is absent the browser falls through to
# PingFang SC — one character in the wrong typeface, which is what the coverage gate in
# src/build.mjs exists to catch. Latin is excluded on purpose: Plus Jakarta Sans comes
# first in every stack in tokens.css and covers it, so an English page never requests the
# CJK file at all. The ASCII and punctuation glyphs stay IN the file for a mixed run that
# somehow selects it, they are simply not what makes it eligible.
CJK_CSS = [
    (0x2E80, 0x2EFF),  # CJK Radicals Supplement
    (0x3000, 0x303F),  # CJK Symbols and Punctuation
    (0x3100, 0x312F),  # Bopomofo
    (0x31A0, 0x31BF),  # Bopomofo Extended
    (0x3400, 0x4DBF),  # CJK Unified Ideographs Extension A
    (0x4E00, 0x9FFF),  # CJK Unified Ideographs
    (0xF900, 0xFAFF),  # CJK Compatibility Ideographs
    (0xFE10, 0xFE1F),  # Vertical Forms
    (0xFE30, 0xFE4F),  # CJK Compatibility Forms
    (0xFF00, 0xFFEF),  # Halfwidth and Fullwidth Forms
]

# The figure-set features base.css switches on, kept IN ADDITION to the fontTools default
# set. This list and the `font-feature-settings` declarations in base.css are one decision
# in two files: a feature named here that nothing asks for is dead weight, and a feature
# asked for there that is missing here fails silently (trap 11). Plus Jakarta Sans has no
# "onum", "lnum" or "cv11", so neither list mentions them; build() reports any that are
# absent upstream rather than guessing.
FIGURES = ["pnum", "tnum"]

# Each face: output name, source file, the axes that must survive, the features to retain
# on top of the defaults, the repertoire to cut, and the `unicode-range` fonts.css declares
# for it. `axes` is asserted against the written file, not just the source; `css_range`
# intersected with the written cmap is what the build's coverage gate trusts.
FACES = [
    {
        "out": "plus-jakarta-sans-latin-roman.woff2",
        "src": "PlusJakartaSans[wght].ttf",
        "url": f"{RAW}/{PJS_COMMIT}/ofl/plusjakartasans/PlusJakartaSans%5Bwght%5D.ttf",
        "family": "Plus Jakarta Sans",
        "style": "normal",
        "axes": ["wght"],
        "extra_features": FIGURES,
        "ranges": LATIN,
        "css_range": LATIN,
        "license": (
            "OFL-PlusJakartaSans.txt",
            f"{RAW}/{PJS_COMMIT}/ofl/plusjakartasans/OFL.txt",
        ),
    },
    {
        "out": "plus-jakarta-sans-latin-italic.woff2",
        "src": "PlusJakartaSans-Italic[wght].ttf",
        "url": f"{RAW}/{PJS_COMMIT}/ofl/plusjakartasans/PlusJakartaSans-Italic%5Bwght%5D.ttf",
        "family": "Plus Jakarta Sans",
        "style": "italic",
        "axes": ["wght"],
        "extra_features": FIGURES,
        "ranges": LATIN,
        "css_range": LATIN,
        "license": (
            "OFL-PlusJakartaSans.txt",
            f"{RAW}/{PJS_COMMIT}/ofl/plusjakartasans/OFL.txt",
        ),
    },
    {
        "out": "noto-sans-sc-subset.woff2",
        "src": "NotoSansSC[wght].ttf",
        "url": f"{RAW}/{NOTOSANSSC_COMMIT}/ofl/notosanssc/NotoSansSC%5Bwght%5D.ttf",
        "family": "Noto Sans SC",
        "style": "normal",
        "axes": ["wght"],
        "extra_features": [],  # fontTools defaults only; see the docstring
        "ranges": CJK_EXTRA,
        "css_range": CJK_CSS,
        "from_content": True,
        "license": (
            "OFL-NotoSansSC.txt",
            f"{RAW}/{NOTOSANSSC_COMMIT}/ofl/notosanssc/OFL.txt",
        ),
    },
]


def require_deps():
    try:
        import brotli  # noqa: F401
        from fontTools import subset  # noqa: F401
    except ImportError as e:
        sys.exit(
            f"missing dependency: {e.name}\n"
            "  python3 -m venv .venv && .venv/bin/pip install fonttools brotli\n"
            "  .venv/bin/python tools/build-fonts.py"
        )


def content_codepoints():
    """Every codepoint in every string in content/*.json.

    No key is skipped, including the "_note" and "_comment" authoring notes. src/build.mjs
    scans the files the same way, and two traversals that must agree are safer identical
    than clever — a translator's note in Chinese costs a handful of glyphs and can never
    be the reason a build fails."""
    cps = set()

    def walk(v):
        if isinstance(v, str):
            cps.update(ord(c) for c in v)
        elif isinstance(v, dict):
            for x in v.values():
                walk(x)
        elif isinstance(v, list):
            for x in v:
                walk(x)

    files = sorted(f for f in os.listdir(CONTENT) if f.endswith(".json"))
    for name in files:
        with open(os.path.join(CONTENT, name), encoding="utf-8") as fh:
            walk(json.load(fh))
    return cps, files


def expand(ranges):
    out = set()
    for lo, hi in ranges:
        out.update(range(lo, hi + 1))
    return out


def compact(cps):
    """Sorted codepoints as inclusive [lo, hi] runs."""
    runs = []
    for c in sorted(cps):
        if runs and c == runs[-1][1] + 1:
            runs[-1][1] = c
        else:
            runs.append([c, c])
    return runs


def css_unicode_range(runs):
    return ", ".join(
        f"U+{lo:04X}" if lo == hi else f"U+{lo:04X}-{hi:04X}" for lo, hi in runs
    )


def fetch(url, path):
    print(f"  fetching {os.path.basename(path)} …", flush=True)
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with urllib.request.urlopen(url, timeout=180) as r, open(path, "wb") as fh:
        fh.write(r.read())


def axes_of(path):
    from fontTools.ttLib import TTFont

    font = TTFont(path, lazy=True)
    try:
        if "fvar" not in font:
            return None
        return {a.axisTag: (a.minValue, a.defaultValue, a.maxValue) for a in font["fvar"].axes}
    finally:
        font.close()


def cmap_of(path):
    from fontTools.ttLib import TTFont

    font = TTFont(path, lazy=True)
    try:
        return set(font.getBestCmap().keys())
    finally:
        font.close()


def version_of(path):
    from fontTools.ttLib import TTFont

    font = TTFont(path, lazy=True)
    try:
        return (font["name"].getDebugName(5) or "").strip()
    finally:
        font.close()


def features_of(path):
    from fontTools.ttLib import TTFont

    font = TTFont(path, lazy=True)
    try:
        tags = set()
        for tag in ("GSUB", "GPOS"):
            if tag in font:
                table = font[tag].table
                if table and table.FeatureList:
                    tags |= {r.FeatureTag for r in table.FeatureList.FeatureRecord}
        return tags
    finally:
        font.close()


def live_axes(path):
    """Axis tags that `gvar` still carries a non-zero outline delta along.

    An axis can survive in `fvar` with every delta pruned out from under it. The font then
    reports the axis, the browser happily sets it, and nothing moves — which is exactly the
    failure that is invisible in a diff and obvious on the page."""
    from fontTools.ttLib import TTFont

    font = TTFont(path, lazy=True)
    try:
        if "gvar" not in font:
            return set()
        live = set()
        for variations in font["gvar"].variations.values():
            for var in variations:
                if not any(d for d in var.coordinates if d):
                    continue
                for tag, (start, peak, end) in var.axes.items():
                    if peak or start or end:
                        live.add(tag)
        return live
    finally:
        font.close()


def build(face, extra_cps):
    from fontTools import subset

    src = os.path.join(SRC, face["src"])
    dst = os.path.join(OUT, face["out"])

    if not os.path.exists(src):
        fetch(face["url"], src)

    # A static TTF named like a variable one is the classic trap here, so the source is
    # checked before a single glyph is dropped.
    src_axes = axes_of(src)
    if src_axes is None:
        sys.exit(f"{face['src']} has no fvar table — not a variable font")
    for tag in face["axes"]:
        if tag not in src_axes:
            sys.exit(f"{face['src']} is missing the {tag!r} axis (has {sorted(src_axes)})")

    want = expand(face["ranges"])
    if face.get("from_content"):
        want |= extra_cps
    src_cmap = cmap_of(src)
    # A codepoint the source never had is the build's problem, not ours — but it is worth
    # SAYING, because this is the one gap the coverage gate in src/build.mjs cannot see: it
    # only tests the characters the content uses TODAY. A face missing part of Latin
    # Extended-A looks perfect in a specimen and drops a pinyin macron into a system
    # fallback the day someone writes one. Letters and marks are named, since those are the
    # ones a line of copy can hit; the rest is counted, because the declared repertoire
    # deliberately asks for whole blocks (General Punctuation, Currency) that no Latin text
    # face carries in full and listing 100 reversed primes buries the signal.
    missing = sorted(c for c in want if c not in src_cmap)
    letters = [c for c in missing if unicodedata.category(chr(c))[0] in ("L", "M")]
    if letters:
        print(f"  note: {face['src']} has no glyph for "
              + ", ".join(f"U+{c:04X} {chr(c)}" for c in letters)
              + f"  ({len(missing) - len(letters)} requested punctuation/symbol/format "
                "codepoints are absent too)")
    elif missing:
        print(f"  note: {face['src']} covers every requested letter; "
              f"{len(missing)} requested punctuation/symbol/format codepoints are absent")
    want &= src_cmap

    opts = subset.Options()
    opts.flavor = "woff2"
    opts.with_zopfli = False
    opts.desubroutinize = False
    opts.hinting = True
    opts.legacy_kern = False
    opts.notdef_outline = False
    opts.name_IDs = [0, 1, 2, 3, 4, 5, 6, 13, 14, 16, 17]  # 13/14 keep the OFL notice in the file
    opts.name_languages = [0x0409]
    opts.name_legacy = False
    opts.layout_features = sorted(set(opts.layout_features) | set(face["extra_features"]))

    src_features = features_of(src)
    absent = [f for f in face["extra_features"] if f not in src_features]
    if absent:
        print(f"  note: {face['src']} has no {', '.join(absent)} — base.css asks for it in vain")

    font = subset.load_font(src, opts)
    subsetter = subset.Subsetter(options=opts)
    subsetter.populate(unicodes=want)
    subsetter.subset(font)
    os.makedirs(OUT, exist_ok=True)
    subset.save_font(font, dst, opts)
    font.close()

    # The axes have to be in the OUTPUT, and they have to still do something. A subset that
    # quietly lost "wght" still renders — at one weight for every heading on the page, with
    # the browser free to synthesise a fake bold for the rest.
    out_axes = axes_of(dst)
    if out_axes is None:
        sys.exit(f"{face['out']} lost its fvar table during subsetting")
    moving = live_axes(dst)
    for tag in face["axes"]:
        if tag not in out_axes:
            sys.exit(f"{face['out']} lost the {tag!r} axis during subsetting")
        if tag not in moving:
            sys.exit(f"{face['out']} kept the {tag!r} axis in fvar but has no gvar deltas for it")

    # What the browser will actually get from this face: the glyphs that are both in the
    # file and inside the `unicode-range` its @font-face rule declares.
    cmap = cmap_of(dst)
    kept = sorted(cmap)
    reachable = sorted(cmap & expand(face["css_range"]))

    lic_name, lic_url = face["license"]
    lic_path = os.path.join(OUT, lic_name)
    if not os.path.exists(lic_path):
        fetch(lic_url, lic_path)

    return {
        "file": face["out"],
        "family": face["family"],
        "style": face["style"],
        "version": version_of(src),
        "source": face["url"],
        "axes": {t: list(out_axes[t]) for t in sorted(out_axes)},
        "features": sorted(features_of(dst)),
        "glyphs": len(kept),
        "bytes": os.path.getsize(dst),
        "src_bytes": os.path.getsize(src),
        # Only `reachable` is recorded as runs. For the Latin faces it equals the whole
        # cmap; for the CJK face the difference is the ASCII and punctuation kept inside
        # the file but left out of its unicode-range, which the README explains. Dumping
        # both doubled this file for nothing.
        "reachable": compact(reachable),
        "unicode_range": css_unicode_range(compact(expand(face["css_range"]))),
        "license": lic_name,
    }


def main():
    require_deps()
    if not os.path.isdir(CONTENT):
        sys.exit("run this from the repository root")

    content_cps, content_files = content_codepoints()
    print(f"content: {len(content_cps)} unique codepoints in {', '.join(content_files)}")

    faces = [build(f, content_cps) for f in FACES]

    covered = set()
    for f in faces:
        covered |= expand(f["reachable"])
    missing = sorted(c for c in content_cps if c not in covered)
    if missing:
        sys.exit(
            "content uses codepoints no face covers: "
            + " ".join(f"U+{c:04X} {chr(c)}" for c in missing)
        )

    manifest = {
        "_comment": (
            "Written by tools/build-fonts.py — do not edit. `covered` is the union, over "
            "the faces, of the codepoints that are BOTH in a face's cmap and inside the "
            "`unicode-range` its @font-face rule in src/styles/fonts.css declares — i.e. "
            "the characters a browser will really set in a vendored face. src/build.mjs "
            "fails the build when content/*.json uses anything outside it, because such a "
            "character falls through to a system face and shows as one glyph in the wrong "
            "typeface. Runs are sorted and inclusive, [lo, hi]. Each face's "
            "`unicode_range` is the exact string its @font-face rule must declare; "
            "`cmap` is everything in the file, which is wider for the CJK face on purpose."
        ),
        "generated_by": "tools/build-fonts.py",
        "faces": faces,
        "covered": compact(covered),
    }
    with open(os.path.join(OUT, "fonts.json"), "w", encoding="utf-8") as fh:
        json.dump(manifest, fh, ensure_ascii=False, indent=2)
        fh.write("\n")

    w = max(len(f["file"]) for f in faces)
    print()
    print(f"{'face'.ljust(w)}  {'axes (verified live in gvar)':>30}  {'glyphs':>6}  "
          f"{'source':>8}  {'subset':>8}  ratio")
    print("-" * (w + 70))
    for f in faces:
        ax = ", ".join(f"{t} {int(v[0])}-{int(v[2])}" for t, v in f["axes"].items())
        print(
            f"{f['file'].ljust(w)}  {ax:>30}  {f['glyphs']:>6}  "
            f"{f['src_bytes'] / 1024:>7.0f}K  {f['bytes'] / 1024:>7.1f}K  "
            f"{f['bytes'] / f['src_bytes'] * 100:>4.1f}%"
        )
    total = sum(f["bytes"] for f in faces)
    print("-" * (w + 70))
    print(f"{'total'.ljust(w)}  {'':>30}  {'':>6}  {'':>8}  {total / 1024:>7.1f}K")
    print()
    print(f"covered: {len(covered)} codepoints reachable through the declared unicode-ranges")
    print("paste into src/styles/fonts.css if these ever change:")
    for f in faces:
        print(f"  {f['file']}")
        print(f"    unicode-range: {f['unicode_range']};")
    print()
    print(f"manifest → {os.path.join(OUT, 'fonts.json')}")


if __name__ == "__main__":
    main()
