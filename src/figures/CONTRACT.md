# Figure module contract

Every file in this directory is a **build-time** module. It runs under Node during
`node src/build.mjs`, emits an SVG string, and is never shipped to the browser.

## Export

```js
export function build(opts = {}) {
  return {
    viewBox: "0 0 600 380",     // objects: 600x380. the stage figure: 800x520
    svg: "<g>...</g>",          // CHILDREN of <svg> only — do NOT emit the <svg> wrapper
    legend: [                   // at most 5 rows
      { id: "sensor", labelKey: "kit.fig1.legend.sensor", x: 412, y: 196 }
    ],
    parts: ["hood", "frontGroup", ...]   // data-piece ids in explode order, outermost first
  }
}
```

`x` / `y` are in viewBox coordinates and mark where that part sits. The page positions an
**HTML** label at that point as a percentage of the figure box. This is why no text may
appear in the SVG: one drawing has to serve both the English and the Chinese build, and a
label baked into the drawing could not be translated.

## Hard rules

1. **No `<text>`, no `<title>`, no words of any kind inside the SVG.** Labels are HTML.
2. **No colour literals.** Fills come from these classes only:
   `t0 t1 t2 t3` (the four tones, darkest face to lightest) and `lit` / `lit-side` /
   `lit-top` for the single accent part. Strokes use class `ln` (outline, 1px) or
   `cr` (crease, 0.75px). The stylesheet already defines all of them.
3. **Exactly one lit part per figure.** It is named in the brief for that figure.
4. Every movable assembly is a group:
   `<g class="pc" data-piece="hood" data-m="dx,dy,dz">…</g>`
   `data-m` is the explode translation in **world** units. The runtime projects it and
   applies a transform scaled by scroll progress, so emit the part at its **rest**
   position and let `data-m` describe where it travels.
5. **No logos, badges, brand marks or engraved text on any solid.**
6. `vector-effect="non-scaling-stroke"` on every stroked path, so hairlines stay 1px at
   any rendered size.
7. Deterministic output: no `Math.random()`, no `Date`. The same input must always give
   byte-identical SVG, because the build output is committed.

## The kit

`vendor/anatomy/kit/` — vendored from https://github.com/wheresryan22/anatomy (MIT).

- `iso-kit.mjs` — camera/projection, `fitProjection`, `slabOf`, `cylinder`, `extrude`,
  and the SVG emitters. Read this first.
- `lathe.mjs` — bodies of revolution. This is most of a lens: barrels, rings, flanges,
  filter threads, reflectors.
- `tube.mjs` — pipes and cables as depth-sortable chunks: light stands, mains cables.
- `audit.mjs` — `recorder` / `settle` / `auditOrExit`, which proves no part passes
  through another and sets painter's-order keys by measurement instead of by eye.

**Read the kit source before using it.** Do not guess API signatures.

## Projection

- Object figures: azimuth 45°, elevation 30°, viewBox 600×380.
- The stage figure: azimuth 45°, elevation 38°, viewBox 800×520.

## Quality bar

Parts sit **on** other parts. Every line ends on something — a face, another line, or a
terminal dot. No floating leader lines, no dimension arrows, no dashed hidden edges, no
see-through wireframe. Detail comes from parts that belong to the mechanism: seams,
bevels, screw dots at plate corners, knurling on a focus ring, ribs on a mount. A bare
face is unfinished work.
