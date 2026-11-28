# Making a photo-heavy, animation-heavy site feel instant (late 2026)

> Research conducted 2026-11-27 to inform the JJ Studio landing page design.
> Group: **inspiration**

## Summary

Ship AVIF (WebP fallback, JPEG last) pre-encoded at build time with sharp, because the best measured same-quality result is AVIF about 50% smaller than MozJPEG and about 30% smaller than WebP at the median. Get the hero painting early by combining a plain <img> with srcset/sizes, fetchpriority="high", explicit width/height, and a tiny inline ThumbHash or dominant-colour placeholder. Lazy-load everything below the fold natively and never lazy-load the LCP image. For Chinese text, split a CJK font into unicode-range chunks with cn-font-split (about 70 KB per chunk by default) and use a system-font fallback so text never blocks. Do the scroll animation on transform and opacity, preferably with CSS animation-timeline (scroll()/view()), which MDN now labels Baseline 2026 Newly available, with an IntersectionObserver or rAF fallback. Keep layers few and avoid large blurs and backdrop-filter over moving photos. Realistic targets on 4G mobile: LCP at or under 2.0 s (threshold 2.5 s at p75), CLS 0.02 or lower (threshold 0.1), INP at or under 200 ms.

## Findings

- Thresholds (web.dev Web Vitals), judged at the 75th percentile: LCP good at or under 2.5 s, CLS good at or under 0.1, INP good at or under 200 ms.
- web.dev optimize-lcp gives the target LCP breakdown: TTFB about 40%, resource load delay under 10%, resource load duration about 40%, element render delay under 10%. For a photo site the two levers you control are load delay (make the image discoverable in initial HTML, fetchpriority high) and load duration (bytes: AVIF, right-sized srcset).
- web.dev guidance: never lazy-load the LCP image; put fetchpriority="high" on the one or two images that will be LCP (more than that makes it useless); fetchpriority="low" for early-in-DOM but offscreen items such as carousel slides; use <link rel=preload as=image fetchpriority=high> only if the image is referenced from CSS or JS rather than a plain <img>. Avoid data-src patterns for the hero because they need JS.
- Format benchmark (ctrl.blog, 600 images, 6 widths 96-1080 px, matched at DSSIM 0.0025 against MozJPEG): WebP median 31.5% smaller than JPEG, AVIF median 50.3% smaller; 85th-percentile reduction was 20% for WebP and 39.6% for AVIF; 2.7% of images were larger as WebP than JPEG, 0% as AVIF; AVIF beat both on every image. Caveat: encoders in that test are from 2020 (cavif, libwebp 1.1.0), and other 2026 blog tests report AVIF about 15-35% smaller than WebP, so expect roughly 20-30% over WebP and test on your own photos.
- AVIF caveats: much slower to encode (so do it at build time, not on request), lower global support than WebP (blog sources cite about 93-94% vs about 97%, unverified), and it can smooth skin texture and grain at low quality, which matters for portraits and retouched skin. Check faces at 100% before choosing a quality.
- sharp options (sharp.pixelplumbing.com/api-output): avif() quality default 50, effort default 4 (range 0-9), chromaSubsampling default 4:4:4; webp() quality default 80, effort default 4 (range 0-6), smartSubsample available. Effort 6-9 for AVIF is slow but only paid once at build.
- Placeholders: ThumbHash (evanw) encodes more detail, more accurate colour, the aspect ratio and alpha in a hash of roughly 25 bytes (third-party figure, README does not state size) versus BlurHash's roughly 28-character string; its one stated drawback is that its parameters are not configurable. Both need JS to decode to a canvas or data URL, so for an image-led page the best cost/benefit is to decode ThumbHash at build time into a tiny inline data-URL (or a 16-20 px blurred AVIF/WebP, roughly 300-500 bytes) and set it as the background of the image container.
- HTMLImageElement.decode() (MDN, Baseline widely available since Jan 2020) returns a promise that resolves once the image is decoded, and can be called before the node is in the DOM, so swapping a placeholder for the full image avoids a blank frame or jank. It rejects with EncodingError if the request fails or src changes mid-call. Use it for swap-in and for pre-decoding the next scene in a scroll sequence; pair with decoding="async" on <img> so the main thread is not blocked.
- CSS scroll-driven animation: MDN's animation-timeline page now shows 'Baseline 2026, Newly available' (since October 2026). Chrome has shipped it since 115 and Safari 26 added it (per Chrome and WebKit docs). The animations can run off the main thread. Scroll-triggered animations (a different feature, time-based, fired at a scroll offset) were announced for Chrome 145. Per-browser versions were not readable in the fetched MDN text, so verify on the live compat table.
- Compositor-only properties (web.dev): only transform and opacity can be animated by the compositor alone. Everything else (width, top, filter animation, box-shadow, clip-path in many cases) triggers layout or paint. FLIP can remap layout changes to transforms. Promote with will-change: transform only on elements about to animate; web.dev warns against promoting everything because each layer costs memory and GPU upload bandwidth. Compositing should cost about 4-5 ms in scrolling or transitions, inside a 16.7 ms frame at 60 fps (8.3 ms at 120 Hz).
- CJK fonts: Google slices CJK fonts into unicode-range subsets so the browser downloads only the slices a page's characters need. cn-font-split (KonghaYao, used by the Chinese Web Font Project) splits TTF/OTF/WOFF2 into content-hashed woff2 chunks with a generated result.css, with a default chunkSize of about 70 KB, a Rust core, and Node and WASM APIs. The font-range npm package does the same for Google Fonts CJK families. I did not find authoritative per-chunk size or font-display benchmark data.

## Concrete techniques

- Build step with sharp: for each master, emit widths 480, 768, 1080, 1440, 1920, 2560 (2560 only for full-bleed heroes) as AVIF (quality about 50-60, effort 6-9, try chromaSubsampling 4:2:0 for non-skin-critical frames) and WebP (quality about 78-82) plus one JPEG fallback at 1080 and 1920. Lightroom export from the retoucher at sRGB, long edge 2560, JPEG 90 is a sensible master.
- Markup: <picture><source type="image/avif" srcset="... 480w, ... 768w, ... 1080w, ... 1440w, ... 1920w" sizes="(min-width: 1024px) 50vw, 100vw"><source type="image/webp" ...><img src="fallback.jpg" width="1600" height="1067" alt="..." decoding="async" loading="lazy"></picture>, with the hero using loading="eager" and fetchpriority="high" instead of lazy. Always give width and height attributes and set CSS img{max-width:100%;height:auto} or aspect-ratio on the wrapper to reserve space and keep CLS near 0.
- Placeholder: at build time compute ThumbHash (or a 16 px blurred webp) and the dominant colour; inline as background-image / background-color on the figure wrapper (data URL under 1 KB) so the page paints something coherent before any image bytes arrive, then fade the real image in with opacity only after img.decode() resolves.
- Lazy loading: native loading="lazy" for all below-the-fold images (zero JS). Use IntersectionObserver with rootMargin around 200% 0 only to pre-decode or pre-swap the next scroll scene (call img.decode() ahead of time) and to start or pause per-scene animation work, not for basic lazy loading.
- Preload and preconnect: <link rel="preload" as="image" imagesrcset="..." imagesizes="..." fetchpriority="high"> only when the hero is applied via CSS or JS; preload the one critical latin/UI font; <link rel="preconnect" href="https://your-image-or-font-host" crossorigin> only if assets are on a different origin. Self-host everything on one origin behind a CDN with long immutable caching (Cache-Control: public, max-age=31536000, immutable) on content-hashed files.
- Fonts: self-host woff2. For English use one variable font (preload it, font-display: swap, size-adjust and ascent-override on a local fallback to avoid shift). For Chinese run cn-font-split on the chosen Serif/Sans SC font to get about 70 KB unicode-range chunks, serve the generated result.css, use font-display: swap, and specify a system fallback stack such as 'PingFang SC', 'Noto Sans CJK SC', 'Microsoft YaHei' so Chinese text is always readable. Because the site's text is externalised in a dictionary, you can go further and build a custom subset containing only characters that appear in the zh strings (a few hundred glyphs, tens of KB) with pyftsubset or fonttools, and rebuild it whenever the strings change.
- Animation: drive scene morphs with animation-timeline: view() / scroll() on transform and opacity, with @supports (animation-timeline: scroll()) guarding a fallback that uses one passive scroll listener or IntersectionObserver feeding a requestAnimationFrame loop. Read layout (getBoundingClientRect) once per frame before writing styles to avoid thrashing. Add scroll listeners with { passive: true }.
- will-change discipline: set will-change: transform, opacity on only the 1-3 elements animating in the current scene, add it when the scene is about to enter (via IntersectionObserver) and remove it when it leaves; do not leave it on dozens of full-viewport images. Check layer count in Chrome DevTools Layers and Rendering > Layer borders.
- Cross-fading between service categories: stack pre-decoded images in one position:sticky container and animate opacity plus a small transform: scale() on each, never filter: blur() animation on full-size photos. If a blur look is needed, pre-bake blurred variants as separate tiny images and crossfade opacity.
- Measure: Lighthouse (mobile, simulated slow 4G) and WebPageTest for lab, Chrome DevTools Performance panel with CPU 4x slowdown for scroll frames, and the web-vitals JS library for field RUM; track LCP, CLS, INP and long animation frames.

## Named examples

- sharp - https://sharp.pixelplumbing.com/api-output - libvips-based Node library, build-time AVIF/WebP/JPEG encoding with effort and quality control.
- ThumbHash - https://github.com/evanw/thumbhash - tiny placeholder hash with aspect ratio and accurate colour, demo at https://evanw.github.io/thumbhash/.
- cn-font-split - https://github.com/KonghaYao/cn-font-split - splits Chinese fonts into about 70 KB woff2 chunks with generated @font-face CSS.
- font-range - https://www.github.com/black7375/font-range - generates unicode-range subsets for Google Fonts CJK families.
- ctrl.blog AVIF vs WebP comparison - https://www.ctrl.blog/entry/webp-avif-comparison/ - the most rigorous published matched-quality comparison found.
- web.dev Optimize LCP - https://web.dev/articles/optimize-lcp - official LCP subpart targets and fetchpriority/preload rules.
- web.dev compositor-only properties - https://web.dev/articles/stick-to-compositor-only-properties-and-manage-layer-count - which properties animate on the GPU and the layer-count caveat.
- Josh Comeau scroll-driven animations guide - https://joshwcomeau.com/animation/scroll-driven-animations - practical animation-timeline examples.
- WebKit guide to scroll-driven animations - https://www.webkit.org/blog/17101/a-guide-to-scroll-driven-animations-with-just-css/ - Safari-side syntax and examples.
- Mux blog on blurry placeholders - https://www.mux.com/blog/blurry-image-placeholders-on-the-web - overview of LQIP, BlurHash and ThumbHash approaches (not fetched in full).

## Recommendations for JJ Studio

- 1. Pre-encode all imagery at build time with sharp to AVIF (primary) and WebP (fallback) with a JPEG safety net; budget the hero under about 150 KB at 1440-1920 wide and each below-fold image under about 100 KB at 1080, and eyeball faces and skin at 100% before locking quality.
- 2. Make the hero a plain <img> in the initial HTML with fetchpriority="high", width/height, srcset/sizes and no lazy loading; this is the single biggest LCP lever. Aim for LCP at or under 2.0 s on throttled 4G mobile to leave margin under the 2.5 s p75 threshold.
- 3. Use build-time ThumbHash or dominant-colour inline placeholders on every figure and reserve space with width/height plus aspect-ratio; target CLS at or under 0.02.
- 4. Use scroll-driven CSS (animation-timeline: view()/scroll()) for the category morphing since it is now Baseline 2026 Newly available and runs off the main thread, but keep a small IntersectionObserver + rAF fallback and test on Safari and Firefox; animate transform and opacity only.
- 5. For Chinese, split the CJK font with cn-font-split (about 70 KB chunks) or build a strings-only subset from the externalised zh dictionary; font-display: swap with a metric-adjusted system fallback so layout does not jump between zh and en.
- 6. Gate expensive effects: limit simultaneously promoted layers, avoid backdrop-filter and big blur radii over moving photos, support prefers-reduced-motion, and add a quality tier (disable heavy scenes on low-memory or low-core devices via navigator.deviceMemory / hardwareConcurrency).

## Pitfalls

- Lazy-loading or JS-injecting (data-src) the hero image delays LCP; web.dev says never lazy-load the LCP image.
- Marking more than one or two images fetchpriority="high" cancels the benefit.
- AVIF quality numbers differ between encoders (cavif, libavif, sharp), so numbers from blog posts do not transfer; and aggressive AVIF can smear skin texture and grain, which is exactly what a portrait retoucher is paid to preserve.
- The AVIF-vs-WebP benchmark I could verify used 2020-era encoders; newer encoders may shift the gap, and other sources report 15-35% over WebP, so do not promise a fixed figure.
- will-change on many large elements, or translateZ(0) hacks everywhere, increases layer count and GPU memory and can make low-memory phones slower, not faster.
- Animating filter: blur(), backdrop-filter, box-shadow, width/height or top/left on full-viewport photos forces paint or layout each frame; I did not find measured per-device costs for backdrop-filter, so profile it rather than trust a number.
- Whole-font CJK downloads are multi-MB; also unicode-range alone can still fetch more slices than expected (caniuse notes partial support), so verify in the Network panel.
- Scroll-driven CSS animations are 'newly available' in Baseline terms, so older iOS and Firefox versions in the wild may lack them; keep a fallback and test. I could not read per-browser version numbers from MDN.
- Decoded large images are held as bitmaps in memory (width x height x 4 bytes), so pre-decoding many 2560 px images in a scroll sequence can exhaust memory on phones; only pre-decode the next scene.
- I did not find an authoritative source for exact realistic CLS/LCP numbers on photo sites or for CJK font-display benchmarks; the 2.0 s and 0.02 targets are my own margins under the official thresholds.

## Sources

- https://web.dev/explore/vitals
- https://web.dev/articles/optimize-lcp
- https://web.dev/articles/top-cwv
- https://web.dev/articles/defining-core-web-vitals-thresholds
- https://www.ctrl.blog/entry/webp-avif-comparison/
- https://dev.to/_544bf5cbd223c35a49756/avif-vs-webp-vs-jpeg-real-benchmarks-2026-44ne
- https://sharp.pixelplumbing.com/api-output
- https://github.com/evanw/thumbhash
- https://evanw.github.io/thumbhash/
- https://datocms.com/blog/introducing-thumbhash-the-compact-placeholder-with-alpha-support
- https://www.mux.com/blog/blurry-image-placeholders-on-the-web
- https://developer.mozilla.org/en-US/docs/Web/API/HTMLImageElement/decode
- https://developer.mozilla.org/en-US/docs/Web/CSS/animation-timeline
- https://web.dev/articles/stick-to-compositor-only-properties-and-manage-layer-count
- https://www.webkit.org/blog/17101/a-guide-to-scroll-driven-animations-with-just-css/
- https://joshwcomeau.com/animation/scroll-driven-animations
- https://developer.chrome.com/blog/scroll-triggered-animations
- https://github.com/KonghaYao/cn-font-split
- https://www.github.com/black7375/font-range
- https://caniuse.com/unicode-range
