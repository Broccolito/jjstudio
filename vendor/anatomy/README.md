# Vendored: the `anatomy` isometric drawing kit

Source: https://github.com/wheresryan22/anatomy (MIT, © its authors — see `LICENSE`).
Vendored 2026-11-27 at `main`.

Only `kit/` and `scripts/` are copied. The upstream repository also ships eight worked
examples and ~39 MB of example PDFs, which are not needed to build figures and are not
included; read them upstream.

## What it is

A framework-free isometric drawing kit. Geometry is built in world units, projected, and
emitted as depth-sorted solid SVG with four-tone shading. Used here for the equipment
figures — camera bodies, lenses, softboxes, and the studio and field lighting plans.

## Why the kit rather than hand-rolled SVG

Three things it does that are tedious and error-prone by hand: painter's-order depth
sorting for overlapping solids, consistent four-tone shading by face normal, and round
bodies of revolution (`lathe.mjs`) — which is most of a lens barrel.

## Key entry points

| File | Use |
|---|---|
| `kit/iso-kit.mjs` | Core: camera, `fitProjection`, solids, `slabOf`, `cylinder`, `extrude`, SVG emitters |
| `kit/lathe.mjs` | Bodies of revolution: lens barrels, rings, flanges, reflectors |
| `kit/tube.mjs` | Pipes and cables as depth-sortable chunks: light stands, cables |
| `kit/audit.mjs` | `recorder`/`settle`/`auditOrExit` — proves no part passes through another |
| `kit/iso.css` | The four-tone CSS. Overridden by our own tokens. |

## Local deviations

- **Palette.** We do not use the default. The figure tones are driven by our own
  `--tone-0..3` and `--accent*` tokens so the figures sit inside the JJ Studio design
  system rather than looking like a borrowed diagram.
- **Scroll.** Upstream drives the explode from hover and an idle tour. We drive it from
  `ScrollTrigger` progress instead, keeping keyboard control as the accessible path.
- **Labels.** Upstream puts at most one engraved label in the drawing. We keep *all* text
  out of the SVG and position HTML labels from `data-x`/`data-y` anchors on the parts, so
  one drawing serves both the English and Chinese builds.
