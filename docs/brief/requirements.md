# Requirements — JJ Studio landing page

Distilled from [`raw/2026-11-27-owner-briefs.md`](raw/2026-11-27-owner-briefs.md).
Where this file and the raw briefs disagree, **the raw briefs win**.

## The four objectives

Stated by the owner as the governing aims. Everything below serves these; where a design
decision and an objective conflict, the objective wins.

1. **Present Jake as a good character** — charismatic, and professional. A person, not a
   portfolio.
2. **Show JJ Studio's personality, equipment and setups**, and establish it as a genuinely
   professional studio. People must come away with **something concrete to go on about
   pricing** and the next step in the service model.
3. **Let people see the portfolio** — presented in a visually appealing, dynamic and
   astonishing way. **Smooth is the key term**: clean presentation, elegant transitions, a
   seamless scrolling experience, with visual separation between categories so a visitor can
   move through the work and see the studio's range.
4. **Leave the visitor with a clear action** — how to book, how to reach Jake. *(The owner
   is supplying this content next.)*

## What the page has to prove

Two things, in the owner's own framing:

1. **Professional capability** — that Jake produces genuinely beautiful images, with
   professional equipment and studio-quality craft.
2. **Personal charisma and taste** — that Jake himself is charismatic, and has real taste in
   art, photography and visual representation. The page must convey *a person*, not just a
   grid of photographs.

The hardest requirement, stated directly: the page must demonstrate **the ability to turn
simple visual artifacts into astonishing visual representations**. That is a claim about
transformation, so the page has to *show a transformation*, not assert one.

## Visual bar

- **Visually astonishing** — explicitly not merely "visually pleasing".
- **Not overly fancy or avant-garde.** This is the governing constraint. Astonishing through
  craft and restraint, never through novelty.
- Smooth, elegant, aesthetically pleasing scroll animation.

## Required sections

| Section | Requirement |
|---|---|
| Hero | A very well-taken photograph, plus a silhouette or basic image of Jake himself. |
| Service morph | Scroll animation where images and artifacts **morph into one another** to represent the studio's different service categories. |
| Services | Graduation portraits · Weddings · Profile / social-media / personal portraits ("clean, clear, elegant"). |
| Studio anatomy | An **anatomical, surgical breakdown** of the studio and its equipment, in the manner of the [anatomy skill](https://github.com/wheresryan22/anatomy), driven by scroll. |
| Equipment synergy | Scroll animation showing how the equipment **works together synergistically** to produce powerful images. Must cover the **studio setting** and the **field setting** as distinct configurations. |
| About Jake | Simple, plain blurb. 15+ years of experience. |
| Services + pricing | Each service described, carrying a **reference price** so a visitor knows roughly what they are getting into. Per the owner: **not a page called "Pricing"** — it lives inside *Services*. See [`pricing.md`](pricing.md). |
| Portfolio | Photograph **selection** deferred to a later brief; the presentation is in scope now. Smooth, clean, elegant, with visual separation between categories. |
| Booking / contact | **Content deferred** — the owner is supplying it. The slot is built. |

## Service categories

1. **Graduation portraits** — called out as "one of the big things".
2. **Wedding photography.**
3. **Profile / social-media / personal portraits** — for "clean, clear, and elegant visual
   representations".

## Bilingual requirement

- The site ships in **Chinese and English**, and must be easy to translate between them.
- **All textual artifacts must be language-agnostic** — externalised, never hardcoded in
  markup — so the two versions cannot drift.
- Neither language is the afterthought.

## Equipment accuracy

- Focus on **which equipment exists**, not exhaustive technical specs.
- Represent each piece **accurately and precisely**, and **aesthetically pleasingly** — the
  owner ranked *aesthetically pleasing* as most important.
- The inventory and its confidence levels are in
  [`equipment-inventory.md`](equipment-inventory.md). **Never print a brand or model the
  owner did not state.**

## Build decisions

Settled from the research in [`../research/`](../research/). Full reasoning in those files.

| Decision | Choice | Why |
|---|---|---|
| Page type | Hand-built static site, no framework | Deploys anywhere; nothing here needs React. |
| i18n | **Build-time static pages at `/en/` and `/zh/`** from one content source | Text is in the HTML at first paint, so crawlers, link previews and the animation code never wait on a dictionary. Beats client-side swapping. |
| Language switch | Plain anchor to the sibling URL, carrying the `#section` anchor | Works without JS. Section ids stay English in both languages. |
| Root `/` | `hreflang="x-default"`, the only page that redirects | Stored choice first, then `navigator.languages`, then English. Deep URLs never auto-redirect. |
| Animation | **GSAP 3.15** (ScrollTrigger, Flip, MorphSVG, DrawSVG, SplitText) + **Lenis** on one shared ticker | GSAP is free for commercial use including all former Club plugins. Best pinning and scrub control. |
| Progressive layer | Native CSS scroll-driven animations inside `@supports` | Chrome, Safari 26 and Firefox 159 all ship it; use for small reveals, GSAP for pinned chapters. |
| Diagrams | The **anatomy** kit's isometric approach — monochrome solids, four-tone shading, one "lit" accent | Equipment is machine-like, so it is the ideal subject. Explode driven by ScrollTrigger progress. |
| Mobile | A deliberately lighter experience | Native scroll, no Lenis, short or no pins, no WebGL. |
| Reduced motion | A first-class static layout | No pin, no scrub, no smoothing. Plus an on-page toggle. |
| 3D | **No** React Three Fiber, no full 3D scene | Weight and iOS FPS cost, and it distracts from the photographs. |

## Hard constraints

- **Never hide content behind JS.** Gate hidden initial states on a `.js` class so a JS
  failure, a crawler or a reduced-motion visitor still gets a readable page.
- **Pins stay 2-4 viewport heights** and never trap the scroll.
- Pinned scenes are **height-independent** — sized in `svh`, with language variants stacked
  in a shared grid cell — because Chinese and English text differ in height and would
  otherwise break the pin.
- `ScrollTrigger.refresh(true)` after `document.fonts.ready` and after any language switch.
- **No brand or model name on the page** unless the inventory marks it *Stated* or *Derived*.
- CJK fonts are **subset from the zh content at build time**. Never ship a full CJK font.
- No Latin display treatment on Chinese text — no all-caps, no negative tracking, no italics.

## Model tiers for this project

Per the owner's stated preference:

- **Fable 5.2** — ground-level and fundamental design work: visual direction, layout
  groundwork, aesthetics.
- **Opus 5.5** — implementation and execution.
- **Sonnet** — routine systemic visual checks and verification.

## Explicitly deferred

- Portfolio photograph descriptions and their category split — **the owner's next brief**.
