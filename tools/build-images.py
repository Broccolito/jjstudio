#!/usr/bin/env python3
"""
Generate web-ready derivatives from the full-resolution originals in assets/photos/.

Design notes:
  * AVIF is primary (best quality per byte), WebP is the fallback. Every modern browser
    takes one of the two, so no JPEG is emitted.
  * Downscaling a 45 MP frame to 1600px loses acuity. Lanczos resampling plus a measured
    unsharp mask restores it. The unsharp amount scales with the downscale ratio, because
    a bigger reduction costs more edge definition.
  * ICC profiles are stripped: every original is already sRGB IEC61966-2.1, which is what
    browsers assume, so the profile is dead weight.
  * EXIF is stripped. It carries camera, lens, serial and timestamps that have no business
    being served to the public.
  * A 20px blurred placeholder is inlined as a data URI so a photo never pops in against
    an empty box, and the dominant colour is recorded for the same reason.

Run: python3 tools/build-images.py [--quality N] [--jobs N]
"""
import argparse, base64, io, json, os, sys, glob
from multiprocessing import Pool
from PIL import Image, ImageFilter

SRC = "assets/photos"
OUT = "assets/web"
WIDTHS = [400, 800, 1200, 1600, 2400]
# Quality ladder by width. A larger rendition is viewed at lower magnification per pixel,
# so it tolerates a lower quality setting without visible loss; a small rendition needs a
# higher one because every pixel is scrutinised. Flat quality across widths wastes bytes
# exactly where they are least visible — the hero.
AVIF_Q = {400: 72, 800: 68, 1200: 64, 1600: 60, 2400: 56}
WEBP_Q = {400: 86, 800: 84, 1200: 82, 1600: 79, 2400: 75}
LQIP_W = 20

Image.MAX_IMAGE_PIXELS = None


def slugify(name: str) -> str:
    stem = os.path.splitext(os.path.basename(name))[0]
    stem = stem.replace("_副本", "").replace("副本", "")
    out = []
    for ch in stem.strip().lower():
        out.append(ch if ch.isascii() and (ch.isalnum()) else "-")
    s = "".join(out)
    while "--" in s:
        s = s.replace("--", "-")
    return s.strip("-") or "img"


def sharpen_for(scale: float) -> ImageFilter.UnsharpMask:
    """More downscale -> more lost acuity -> slightly stronger unsharp. Kept conservative
    so edges never halo, which would look worse than softness on a photographer's site."""
    if scale >= 0.85:
        pct = 20
    elif scale >= 0.5:
        pct = 45
    elif scale >= 0.25:
        pct = 65
    else:
        pct = 80
    return ImageFilter.UnsharpMask(radius=0.8, percent=pct, threshold=3)


def one(path: str) -> dict:
    cat = path.split(os.sep)[2]
    slug = slugify(path)
    dest = os.path.join(OUT, cat)
    os.makedirs(dest, exist_ok=True)

    im = Image.open(path)
    im = im.convert("RGB")
    ow, oh = im.size

    rec = {
        "slug": slug, "category": cat, "source": path,
        "orig": {"w": ow, "h": oh, "bytes": os.path.getsize(path)},
        "aspect": round(ow / oh, 5),
        "orientation": "portrait" if oh > ow else ("square" if ow == oh else "landscape"),
        "widths": [], "files": {}, "bytes": {},
    }

    for w in WIDTHS:
        if w > ow:
            continue
        h = max(1, round(w * oh / ow))
        scale = w / ow
        r = im.resize((w, h), Image.LANCZOS).filter(sharpen_for(scale))

        a = os.path.join(dest, f"{slug}-{w}.avif")
        r.save(a, format="AVIF", quality=AVIF_Q[w], speed=4)
        b = os.path.join(dest, f"{slug}-{w}.webp")
        r.save(b, format="WEBP", quality=WEBP_Q[w], method=6)

        rec["widths"].append(w)
        rec["files"][str(w)] = {"avif": a[len("assets/"):], "webp": b[len("assets/"):], "w": w, "h": h}
        rec["bytes"][str(w)] = {"avif": os.path.getsize(a), "webp": os.path.getsize(b)}

    # Always emit at least the native size if the original is smaller than the first width.
    if not rec["widths"]:
        w, h = ow, oh
        a = os.path.join(dest, f"{slug}-{w}.avif")
        im.save(a, format="AVIF", quality=78, speed=4)
        b = os.path.join(dest, f"{slug}-{w}.webp")
        im.save(b, format="WEBP", quality=88, method=6)
        rec["widths"].append(w)
        rec["files"][str(w)] = {"avif": a[len("assets/"):], "webp": b[len("assets/"):], "w": w, "h": h}
        rec["bytes"][str(w)] = {"avif": os.path.getsize(a), "webp": os.path.getsize(b)}

    # Inline placeholder + dominant colour so nothing pops in against a blank box.
    lq = im.resize((LQIP_W, max(1, round(LQIP_W * oh / ow))), Image.LANCZOS).filter(
        ImageFilter.GaussianBlur(0.6))
    buf = io.BytesIO()
    lq.save(buf, format="WEBP", quality=40, method=6)
    rec["lqip"] = "data:image/webp;base64," + base64.b64encode(buf.getvalue()).decode()
    rec["lqip_bytes"] = len(buf.getvalue())
    rec["dominant"] = "#%02x%02x%02x" % im.resize((1, 1), Image.LANCZOS).getpixel((0, 0))
    return rec


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--jobs", type=int, default=max(1, (os.cpu_count() or 4) - 2))
    args = ap.parse_args()

    paths = sorted(p for p in glob.glob(f"{SRC}/*/*") if not os.path.basename(p).startswith("."))
    if not paths:
        sys.exit(f"no originals found under {SRC}/")
    print(f"{len(paths)} originals -> {OUT}/ using {args.jobs} workers")

    with Pool(args.jobs) as pool:
        recs = pool.map(one, paths)

    recs.sort(key=lambda r: (r["category"], r["slug"]))
    by_cat = {}
    for r in recs:
        by_cat.setdefault(r["category"], []).append(r["slug"])

    src_total = sum(r["orig"]["bytes"] for r in recs)
    out_total = sum(sum(v["avif"] + v["webp"] for v in r["bytes"].values()) for r in recs)
    avif_only = sum(sum(v["avif"] for v in r["bytes"].values()) for r in recs)

    manifest = {
        "generated_by": "tools/build-images.py",
        "settings": {"widths": WIDTHS, "avif_quality_by_width": AVIF_Q, "webp_quality_by_width": WEBP_Q,
                     "resample": "LANCZOS", "unsharp": "radius 0.8, percent 20-80 by downscale ratio",
                     "icc": "stripped (all originals already sRGB)", "exif": "stripped"},
        "totals": {"images": len(recs), "source_bytes": src_total,
                   "derivative_bytes": out_total, "avif_bytes": avif_only},
        "categories": by_cat,
        "images": recs,
    }
    os.makedirs(OUT, exist_ok=True)
    with open(f"{OUT}/manifest.json", "w") as fh:
        json.dump(manifest, fh, ensure_ascii=False, indent=1)

    mb = lambda b: f"{b/1048576:.1f} MB"
    print(f"\nsource originals   {mb(src_total)}")
    print(f"all derivatives    {mb(out_total)}  ({out_total/src_total*100:.1f}% of source)")
    print(f"AVIF only (served) {mb(avif_only)}")
    print(f"\nmanifest: {OUT}/manifest.json")


if __name__ == "__main__":
    main()
