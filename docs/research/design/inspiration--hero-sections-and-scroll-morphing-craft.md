# Hero sections and scroll morphing craft (late 2026)

> Research conducted 2026-11-27 to inform the JJ Studio landing page design.
> Group: **inspiration**

## Summary

For a portrait studio the best-value stack is one full-bleed hero photograph revealed by a CSS or GSAP clip-path/mask wipe, then a few pinned sections where service categories morph into each other. Do the morph as a WebGL cross-dissolve driven by a scroll-progress uniform (OGL, ~29 KB gz, or a ~6 KB gz wrapper) or, more cheaply, as stacked layers with CSS mask/clip-path and native scroll-driven animations. Native `animation-timeline` is now Baseline Newly available (Firefox 159, Safari 26, Chrome 115), and same-document View Transitions are cross-browser (Firefox 144, Safari 18). Scroll-scrubbed image sequences work, but a measured example was ~10 MB for 244 frames at 1280x720, so use them for one short sequence at most. Anything beyond 2D should be gated by device class and `prefers-reduced-motion`, with a static fallback. My web-search budget ran out mid-task, so the named-site examples, cutout-over-type techniques and byte figures for WebGL are not source-verified. Items marked UNVERIFIED are from my background knowledge only.

## Findings

- Native scroll-driven animations (`animation-timeline: scroll()` / `view()`, `animation-range`) are Baseline Newly available: Chrome/Edge 115, Safari 26, Firefox 159 enabled by default (web.dev, Oct 2026). Cost: 0 KB JS, runs off the main thread for transform/opacity; clip-path and mask animations still repaint. Degrades to a static state without it when wrapped in `@supports (animation-timeline: view())`.
- WebKit's guide stresses that `animation-timeline` must be declared AFTER the `animation` shorthand or it is reset, and recommends wrapping scroll animations in `@media not (prefers-reduced-motion)`.
- Same-document View Transitions: Chrome 111, Safari 18 (18.4 listed), Firefox 144 (stable 14 Oct 2025) per Chrome's 2025 update; Baseline Newly available since Oct 2025. Firefox's first implementation lacks view transition types. Nested view-transition groups are Chrome/Edge 140 only; scoped transitions are Chrome/Edge 147 only. Cross-document support in desktop Firefox could not be confirmed (caniuse snapshots conflicted), so use it as progressive enhancement only.
- View Transitions are time-based, not scroll-scrubbed: good for tab/language switches and gallery-to-detail morphs, not for scrubbing a morph with the scrollbar. For scroll-scrubbed morphs use scroll-driven animations, GSAP ScrollTrigger scrub, or a WebGL progress uniform.
- GSAP is fully free including formerly paid plugins (SplitText rewritten, ScrollSmoother, MorphSVG) since Webflow's acquisition, so ScrollTrigger, Flip and SplitText carry no licence cost for a studio site (webflow.com/blog/gsap-becomes-free). Caveat: the licence restricts use inside no-code visual-animation builders, not ordinary sites.
- GSAP Flip: `Flip.getState()`, change the DOM, `Flip.from()` animates the offsets away. Giving a thumbnail and a full image the same `data-flip-id` morphs one into the other; `fade: true` cross-fades, `absolute: true` avoids layout disturbance, `scale: true` is faster than animating width/height. Flip does not support 3D transforms. Cost: a few KB on top of GSAP core, GPU-friendly transforms, works on mobile.
- GSAP's official image-sequence scrub helper draws a frame on a 2D canvas only when the rounded frame index changes, uses `scrub: true`, and its demo is 147 frames. It starts loading all frames on load and only guards frame 0, so fast scrolling can hit unloaded frames. Wait for decode before enabling scrub.
- Measured example of a sequence portfolio (dev.to, pratham7711): 244 frames total across clips (61 per clip at 12 fps), 1280x720, WebP via `cwebp -q 68 -m 6` (~20% smaller than JPEG), media 12.8 MB cut to 9.8 MB, canvas DPR capped at 1.5, IntersectionObserver rootMargin 800px, `fetchPriority='low'` for non-hero sequences, immutable cache headers. That is roughly 40 KB per frame, so budget ~4 KB x frames x resolution factor.
- Canvas frame sequences beat scrubbing a `<video>` because video seeks are async, keyframe-dependent and Mobile Safari restricts inline playback; frame draws are deterministic (dev.to source above, plus Codrops OPTIKKA case study titled 'From HTML5 Video to Frame Sequences'). OPTIKKA picks a different frame set by device type (could not fetch the article, HTTP 403).
- Lenis + ScrollTrigger wiring: `lenis.on('scroll', ScrollTrigger.update); gsap.ticker.add(t => lenis.raf(t*1000)); gsap.ticker.lagSmoothing(0)`. Lenis is a few KB, `respectReducedMotion` defaults true, `syncTouch` defaults false (native touch scrolling) and is unstable on iOS < 16. It wraps native scroll so `position: sticky` and anchors keep working.
- Mobile pitfalls reported on the GSAP forum for pinned ScrollTrigger plus heavy images on iPhone: `loading=lazy` images decoding mid-scroll, filters and blend modes, animating layout properties, large repaint areas. Fixes: animate transforms only, remove filters/blend modes on animated layers, decode images ahead of time, shrink the animated area.
- Motion (motion.dev) `scroll()` is a 3.8 KB hybrid function that hands animations to the native ScrollTimeline where available and falls back to JS elsewhere; usable as `scroll(animate(el, {transform: [...]}, {ease:'linear'}))`.
- OGL is ~29 KB gzipped total (core 8 + math 6 + extras 15), zero dependencies, Unlicense, ~4.8k GitHub stars, with Program/Mesh/Texture/RenderTarget. curtains.js is ~122 KB minified (v8.1), turns DOM images into WebGL planes with scroll examples and a displacement-shader slideshow, but showed no maintenance signals on its site; prefer OGL or a raw WebGL quad for a new build.
- A scroll-driven WebGL two-image morph can be tiny: `@vysmo/transitions` + `@vysmo/scroll` total ~6 KB gz (dev.to, thomasdolso) with a 'plateau' easing (morph 0-0.3, hold 0.3-0.7, return 0.7-1.0) so the destination image rests on screen. Gotchas: `await img.decode()` before upload or you get a black first frame, size canvas to CSS size x min(DPR,2), and iOS Low Power Mode throttles rAF.
- Scroll-velocity distortion: Codrops July 2024 tutorial 'distortion and grain effects on scroll with shaders in Three.js' syncs HTML images to WebGL planes and feeds scroll delta/velocity into the shader; the same per-frame `scrollY - lastScrollY` -> uniform pattern works in OGL. Cost: one WebGL context, texture memory per image (~width x height x 4 bytes, e.g. a 2048x1365 image is ~11 MB on the GPU), runs at 60 fps on desktop but is the first thing to drop on low-end phones.
- Codrops also documents displacement-map image transitions (two images plus a displacement texture) and a 2021 shader-transform-on-scroll tutorial; these are the canonical recipes for photo-to-photo morphs.

## Concrete techniques

- Hero reveal, CSS only: `.hero img { clip-path: inset(0 0 100% 0); animation: reveal 1.2s cubic-bezier(.77,0,.18,1) forwards } @keyframes reveal { to { clip-path: inset(0) } }`, plus inner `scale(1.15) -> 1` for the settle. Cost 0 KB JS; clip-path repaints, so keep the layer `will-change: clip-path` and under one viewport of pixels. Graceful on mobile.
- Scale-down-on-scroll hero: `@supports (animation-timeline: view()) { .hero img { animation: shrink linear both; animation-timeline: view(); animation-range: exit 0% exit 60% } }` where shrink goes from `scale(1)` to `scale(.82)` with `border-radius: 0 -> 24px`. Transform only, compositor-friendly, no JS.
- Pinned category morph with stacked layers: pin a section (ScrollTrigger `pin: true, scrub: 1`, or CSS `position: sticky; top:0` inside a 300vh wrapper), stack graduation / wedding / headshot images and animate each upper layer's `clip-path: circle(0% at 50% 60%)` -> `circle(150%)` or a `mask-image` gradient position. Cost: one decoded image per category (plan ~150-300 KB each as AVIF/WebP at 1920 px); mobile fine if images are sized to viewport and not lazy-loaded.
- Shader cross-dissolve with displacement: OGL Mesh with a full-screen quad, uniforms `uProgress`, `uTex0`, `uTex1`, `uDisp`; fragment: `vec2 d = texture2D(uDisp, uv).rg - .5; vec4 a = texture2D(uTex0, uv + d*uProgress*.15); vec4 b = texture2D(uTex1, uv - d*(1.-uProgress)*.15); gl_FragColor = mix(a, b, uProgress);`. Drive `uProgress` from ScrollTrigger `onUpdate: self => uProgress = self.progress` with a plateau ease. Cost: ~29 KB gz OGL, 1 WebGL context, ~11 MB GPU per 2K image; clamp DPR to 2 and fall back to the CSS layered version on `navigator.hardwareConcurrency <= 4` or reduced motion.
- Scroll-velocity distortion: in the rAF loop `v += (clamp((scrollY - last)*0.01, -1, 1) - v) * 0.1; last = scrollY;` then pass `uVelocity` and displace `uv.y += sin(uv.x*3.14)*uVelocity*0.05` or do RGB channel offset. Use the Lenis `scroll` event velocity instead of recomputing. Disable on touch devices and under reduced motion.
- Frame sequence budget: 60-120 frames, 1280 px on desktop and 720 px on phones, WebP q~68 (~40 KB/frame at 1280x720 in the measured example), preload in batches with `img.decode()`, draw only when frame index changes, cap canvas DPR at 1.5. Gate by `matchMedia('(min-width: 900px)')` and `navigator.connection.saveData`; fall back to a single poster image.
- Flip morph for service cards: give a thumbnail in the services grid and the full-bleed hero image the same `data-flip-id`; `Flip.getState('[data-flip-id]')`, toggle a class, `Flip.from(state, {duration:.9, ease:'power3.inOut', fade:true, scale:true})`. Fine on mobile because it only animates transforms.
- View Transitions for language and theme switch: `if (document.startViewTransition) document.startViewTransition(() => swapLang(lang)); else swapLang(lang);` with `view-transition-name` on the hero image so it stays put while text cross-fades. Same-document is safe across Chrome, Safari 18 and Firefox 144.
- Person-over-type silhouette (UNVERIFIED, from background knowledge): produce a transparent PNG/WebP cutout of Jake, set the giant headline in the layer behind (`z-index:1`), the cutout in front (`z-index:2`) with the same `position: sticky` frame, and offset the headline by a small parallax via `animation-timeline`. Cutout asset ~100-250 KB as WebP with alpha; zero JS; works on mobile. Keep edge halos clean by retouching rather than relying on auto-mask.
- Smooth scroll hygiene: init Lenis only on `(pointer: fine)`, leave native touch scroll on phones, `lagSmoothing(0)`, call `ScrollTrigger.refresh()` after fonts and images decode, and respect `prefers-reduced-motion` by swapping all scrubs for simple fades.

## Named examples

- GSAP imageSequence scrub helper, https://gsap.com/docs/v3/HelperFunctions/helpers/imageSequenceScrub : canonical canvas scrub code, uses Apple's AirPods Pro frame set as the demo.
- Lenis, https://github.com/darkroomengineering/lenis : smooth scroll that preserves native sticky and a11y; the ScrollTrigger snippet is in the README.
- OGL, https://github.com/oframe/ogl : 29 KB WebGL library, the right tool for a single displacement-shader quad.
- curtains.js, https://www.curtainsjs.com/ : DOM-to-WebGL plane library with scroll and slideshow demos; heavier, maintenance unclear.
- Motion scroll(), https://motion.dev/docs/scroll : 3.8 KB scroll-linked animation using native ScrollTimeline when available.
- GSAP Flip, https://gsap.com/docs/v3/Plugins/Flip/ : shared-element morphs with data-flip-id.
- Codrops scroll distortion tutorial, https://tympanus.net/codrops/2024/07/18/how-to-create-distortion-and-grain-effects-on-scroll-with-shaders-in-three-js/ : scroll-velocity shader distortion with images synced from the DOM.
- Codrops OPTIKKA case study, https://tympanus.net/codrops/2025/10/16/creating-smooth-scroll-synchronized-animation-for-optikka-from-html5-video-to-frame-sequences/ : video-to-frame-sequence workflow (not fetched, HTTP 403).
- Scroll-scrubbed video portfolio write-up with byte counts, https://dev.to/pratham7711/how-i-made-a-scroll-scrubbed-video-portfolio-fast-nextjs-15-gsap-canvas-1mj6
- Scroll-driven WebGL hero in 30 lines, https://dev.to/thomasdolso/build-a-scroll-driven-webgl-hero-in-30-lines-njo : plateau-eased image morph.
- UNVERIFIED (background knowledge, not checked this session, no URLs confirmed): Apple product pages (frame-sequence scrubbing), Locomotive and Active Theory style WebGL image galleries on Awwwards. Verify before citing.

## Recommendations for JJ Studio

- Choose a single full-bleed hero photograph of Jake (not a video loop or collage): reveal with a CSS `clip-path` wipe then scroll-down scale-and-radius shrink via native `animation-timeline: view()`. Zero JS and zero extra bytes; fallback is just the static image.
- Build the category morphs (graduation -> wedding -> headshot) as pinned, stacked layers using `clip-path`/`mask-image` driven by GSAP ScrollTrigger scrub (or native `animation-timeline` with `@supports`), with a plateau hold so each image gets a still moment. This is the safest elegant option and works on phones.
- Add one optional WebGL displacement dissolve (OGL, ~29 KB) for the hero-to-first-category transition on desktop only, loaded dynamically after first paint, with the CSS version as the default and as the mobile/reduced-motion path.
- Use Flip for service-card to detail morphs and View Transitions for the CN/EN language switch; both are progressive enhancements that cost almost nothing.
- Use at most one short frame sequence (e.g. the exploded-view equipment build-up), 60-90 frames, WebP, 1280 px desktop / 720 px mobile, lazy-started by IntersectionObserver; otherwise skip it. Bandwidth is the real cost (about 10 MB for a 244-frame example).
- Do the person-over-type cutout with layered DOM and native scroll-linked parallax rather than a shader. It conveys charisma at low byte cost; commission or carefully retouch the cutout.
- Use Lenis desktop-only with the documented ScrollTrigger sync, and treat scroll-velocity distortion as a subtle desktop garnish (small amplitude) so it stays tasteful, not gimmicky.
- Before building, re-run research for named reference sites (Awwwards photographer portfolios, Codrops demos) because search budget ran out here and no named site examples were verified.

## Pitfalls

- Frame sequences without a loading gate show blank or stale frames when users scroll fast; the GSAP helper only handles frame 0's onload.
- Animating `clip-path`, filters or blend modes over large areas repaints every frame and is a known cause of iPhone jank in pinned ScrollTrigger sections.
- Lazy-loaded images decode during scroll and stutter; eager-load and `decode()` anything used in a pinned morph.
- Lenis `syncTouch` is unstable on iOS < 16 and removes native inertia feel; keep native touch scrolling on phones.
- Scroll-driven animations: `animation-timeline` placed before the `animation` shorthand is silently reset; Firefox 159 support is brand new, so still feature-detect.
- View Transition types, nested groups and scoped transitions are not cross-browser; cross-document Firefox status is unconfirmed.
- WebGL textures cost GPU memory (~4 bytes per pixel), and iOS Low Power Mode throttles rAF; cap DPR at 2 and load textures lazily.
- Cutout-over-type fails visibly with rough mask edges, and Chinese glyph headlines have different weight and density than Latin, so test the layering in both languages.
- curtains.js showed no maintenance signal and is 122 KB min; avoid for new builds.
- Reduced-motion users must get a non-scrubbed version, not a broken layout.

## Sources

- https://web.dev/blog/web-platform-10-2026
- https://developer.chrome.com/blog/view-transitions-in-2025
- https://web.dev/blog/same-document-view-transitions-are-now-baseline-newly-available
- https://webkit.org/blog/17101/a-guide-to-scroll-driven-animations-with-just-css/
- https://gsap.com/docs/v3/HelperFunctions/helpers/imageSequenceScrub
- https://gsap.com/docs/v3/Plugins/Flip/
- https://webflow.com/blog/gsap-becomes-free
- https://github.com/darkroomengineering/lenis
- https://github.com/oframe/ogl
- https://www.curtainsjs.com/
- https://motion.dev/docs/scroll
- https://dev.to/pratham7711/how-i-made-a-scroll-scrubbed-video-portfolio-fast-nextjs-15-gsap-canvas-1mj6
- https://dev.to/thomasdolso/build-a-scroll-driven-webgl-hero-in-30-lines-njo
- https://gsap.com/community/forums/topic/45355-iphone-scroll-performance-issues-%E2%80%93-pinned-scrolltrigger-motionpath-heavy-images/
- https://tympanus.net/codrops/2024/07/18/how-to-create-distortion-and-grain-effects-on-scroll-with-shaders-in-three-js/
- https://tympanus.net/codrops/2025/10/16/creating-smooth-scroll-synchronized-animation-for-optikka-from-html5-video-to-frame-sequences/
