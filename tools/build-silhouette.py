#!/usr/bin/env python3
"""
Turn the source silhouette of Jake into a design element.

The source is a photograph: a photographer in profile, bent over a long lens, rendered as
a near-black shape against a bright hazy sky. Because it is already a silhouette, it can
become something better than a photograph on the page — an alpha mask. The page then fills
it with `--ink` via `mask-image`, so the figure is drawn in the same colour as the type and
the figure strokes, and it inverts correctly on the Ink stock without a second asset.

Two artefacts in the source are removed here:
  * a ledge at the bottom left, which is architecture rather than Jake;
  * nothing else — the flat right edge, where the frame cut off his back, is KEPT, because
    the page bleeds the figure off a container edge so that edge is never seen.

Run: python3 tools/build-silhouette.py
"""
import numpy as np
from PIL import Image

SRC = "assets/brand/source/jake-silhouette.avif"
CROP = (0, 96, 500, 566)      # above the railing, below the empty sky
LEDGE = (0, 150, 436, 470)    # x0, x1, y0, y1 of the ledge, in CROP coordinates
WIDTHS = (600, 1000)


def smoothstep(e0, e1, x):
    t = np.clip((x - e0) / (e1 - e0), 0, 1)
    return t * t * (3 - 2 * t)


def main():
    src = Image.open(SRC).convert("RGB").crop(CROP)
    a = np.asarray(src).astype(np.float32) / 255.0
    lum = 0.2126 * a[..., 0] + 0.7152 * a[..., 1] + 0.0722 * a[..., 2]

    # Solid where dark, transparent where sky, with a soft couple of pixels between so the
    # edge does not alias when the mask is scaled.
    alpha = np.clip((1.0 - smoothstep(0.16, 0.46, lum) - 0.04) / 0.96, 0, 1)

    x0, x1, y0, y1 = LEDGE
    alpha[y0:y1, x0:x1] = 0.0

    h, w = alpha.shape
    out = np.zeros((h, w, 4), dtype=np.uint8)      # RGB stays black; alpha carries the shape
    out[..., 3] = (alpha * 255).astype(np.uint8)
    fig = Image.fromarray(out, "RGBA")
    fig = fig.crop(fig.getbbox())                   # tight to the shape

    for width in WIDTHS:
        height = round(width * fig.height / fig.width)
        path = f"assets/brand/jake-figure-{width}.png"
        fig.resize((width, height), Image.LANCZOS).save(path, optimize=True)
        kb = len(open(path, "rb").read()) / 1024
        print(f"  {path}  {width}x{height}  {kb:.0f} KB")
    print(f"\naspect {fig.width}:{fig.height} = {fig.width/fig.height:.4f}")


if __name__ == "__main__":
    main()
