# Award-winning photography sites: Awwwards, Siteinspire and roundups (techniques that read as expensive)

> Research conducted 2026-11-27 to inform the JJ Studio landing page design.
> Group: **inspiration**

## Summary

I surveyed Awwwards' live Photography category (pages 1-2, Sep-Nov 2026) and opened 20+ individual award pages. The winners rarely rely on one big stunt. They pair a near-monochrome palette (two to three colours) and a restrained type system with one signature spatial or transitional device, usually built with GSAP, WebGL/Three.js or Astro/Nuxt/Svelte plus Sanity or Prismic. The recurring devices are image-to-case-study morphs, infinite or draggable grids, contact-sheet and photographic metaphors, and loaders themed on the medium. The most relevant for JJ Studio are Aaron Brimhall (photographic metaphors as UI), Mathilde de Chiara and Diane Desclaux (tile-to-hero morphs), Ethan W (photographer who is also the author) and Madeleine Dalla (negative-inspired dark mode). Coverage limits: the WebSearch budget ran out partway. Godly now redirects to recent.design, the FWA tag URL returned 404, and I did not reach Land-book or Httpster. Most technique descriptions come from Awwwards' own element labels, not hands-on inspection, and are marked as inferred where relevant.

## Findings

- Awwwards Photography page 1 (Nov 2026): PSP Production SOTD Nov 18 (jQuery, GSAP, Webflow; Animations/Transitions jury score 8.60, the highest sub-score seen; palette black #000000 plus hot pink #FF0063; preloader, video hero, mouse-interaction contact page).
- ViV (vivmgmt.com) is an artist-management agency, SOTD Nov 6 2026, score 7.28. Strictly #000 and #fff, sidebar roster filter, swipeable home photo treatment. Awwwards names Figma only. Also on Siteinspire's photography list.
- Aaron Brimhall (aaronbrimhall.com), single photographer, built by BEEM Studio, HM Oct 29 2026. GSAP, Webflow, WebGL. Palette #101010 with accent #FE019A. Elements: 'Exposure: Develop & Burn-Through Loader', 'Through the Lens' scroll, 'WebGL Throttle Gallery', 'Contact Sheet', 'Hero Gallery Card Morph', 'Next Project: Rev to Enter'. Camera and darkroom vocabulary used as UI (inferred from labels).
- Diane Desclaux (dianedesclaux.com), single photographer, Awwwards Nominee Nov 21 2026. WebGL, Nuxt.js, Figma. Infinite WebGL grid you can pan in any direction and filter, continuing inside each project with arrows to neighbours. Tile-to-cover zoom, liquid-glass nav bar, dot icons that morph, line-by-line text reveal.
- Mathilde de Chiara (mathildedechiara.com), designer and interior architect rather than photographer, HM Sep 30 2026. GSAP, TypeScript, Sanity. Loading-stage project mosaic intro, wheel-driven slider distortion, slide-to-project hero morph, category filter that zooms out, infinite draggable grid, 'next project' flight transition. Palette #F7F5F2 and #111111.
- Jon McCormack Photography (jonmccormack.com), single fine-art photographer, HM Oct 29 2026. GSAP, CSS, JS. Immersive gallery entrance, horizontal gallery navigation, fullscreen viewer driven by mouse movement, editorial layout; tags Big Background Images and Infinite Scroll.
- Josue Pichot (jozue.fr), Paris creator and director, HM Nov 1 2026. Astro, GSAP, Vercel. Intro types 'hello' then a hand-drawn 'J'. Project cards expand into case studies and collapse back to the grid, with hover effects and a sort system. Palette #F73326 and #111319.
- Ethan W Photography (ethanwong.photography), single photographer who shot the photos and coded the site, HM Sep 15 2026. Astro, GSAP. Dark menu whose thumbnails flip into a contact sheet; three-typeface editorial About page; pricing page that builds a quote live from questions; contact form of seven cards with one open at a time. Palette #0F0E0C and #EFEDE7. Closest analogue to JJ Studio.
- Per Appelgren (perappelgren.de), single fashion/beauty photographer, built by Shakuro, HM Sep 30 2026. Three.js, Next.js, Sanity. Home-page case transition, home scroll effect, archive list, open-photoset view. Palette #FFFFFF and #2A2A35.
- Mark Clennon (markclennon.com), single photographer and director, SOTD Mar 6 2025 (7.38), by The Blackpepper Studio. Scroll-driven homepage, 'Globe Switch' and 'Diary (Globe View)' navigation, stills gallery and motion section. Palette only #D9D9D9 and #000000.
- Madeleine Dalla, single photographer, SOTM March 2020 (team Marvin Schwaibold, Yael Bienenstock, Jesper Vos). Nuxt.js plus Prismic, static on Netlify, almost all animation in CSS, installable PWA. Title search or infinite carousel navigation. Dark mode inverts the images like analog negatives. Neue Haas with Saol Display. ARIA attributes keep animated titles readable by screen readers.
- Dennis Berti Photography, SOTD Apr 2019 (Animations/Transitions 8.50). HTML5, PixiJS, tween.js, Vue.js, horizontal layout, storytelling. Shows PixiJS WebGL image transitions have long been award-grade.
- Daria Izbash (SOTD Dec 9 2021, 7.62), Danielle Levitt (SOTD Aug 25 2022, Prismic plus CSS, menu changes background colour on hover), Craig Reynolds (SOTD Aug 5 2020, on Squarespace, reactive cursor and rollover). All single photographers or directors with minimal palettes.
- Felix Peault (HM Jan 19 2026; Anime.js, Svelte, Sanity): series gallery with image zoom, About panel that slides in with a push effect, infinite series list. Almira Kho (HM Sep 29 2026; GSAP, Nuxt, Sanity; #FAFAFA and #0A0A0A): dedicated menu-open and page-transition states.
- Atmos Gallery (atmos.gallery), HM Oct 6 2026, by KauStudio. GSAP, Three.js, React. Palette generator that reads the light of an image and extracts five colours; light/dark mode. A concrete 'ordinary image into astonishing result' device.
- Unbelievably Crap (unbelievablycrap.com), SOTD Oct 29 2026, a quirky visual-character studio, not a classic photographer. WebGL, Three.js, BARBA.js page transitions, interactive text scroll, red and white. A counter-example: it won on gimmick-level character.
- Siteinspire photography listing (35 sites, Nov 2026) includes single-photographer sites such as wschupfer.com, samthies.com, aliciadubuis.com, kaiblamey.com, yuriroga.com, tillmannfranzen.com, satoshiwatanabe.org, krisztianeder.com, keithgreenbaum.com, richstapleton.com, plus studios and agencies like heurebleue.studio, studio12.paris, specialproduction.agency, lambert-lambert.com, bureaurouge.com, mmxxartists.com. I did not open these.
- Framer's roundup: Justin Bettman S/M/L grid toggle; Samuel Angibaud split-screen home where a click advances the image like a page turn; Hannah Miles huge fixed all-caps name behind scrolling photos; Elina Kustlyvy flips through several images from a shoot on hover; Keith Greenbaum photos moving behind a split-screen logo that changes colour; Ausra Babiedaite horizontal carousel with fixed name.
- Single photographer vs agency: single-photographer sites are Brimhall, Desclaux, McCormack, Pichot, Ethan W, Appelgren, Clennon, Dalla, Berti, Izbash, Levitt, Reynolds, Peault, Kho. Agencies or production studios are ViV (management), PSP Production (film), Unbelievably Crap (creative studio), Atmos Gallery (tool). The building studio is often separate from the photographer (BEEM for Brimhall, Shakuro for Appelgren, Blackpepper for Clennon).
- Palette discipline: Reynolds, ViV and Clennon use two colours; Brimhall, PSP and Pichot use near-black plus one saturated accent; Ethan W, Kho and de Chiara use off-white with near-black. None use gradient-heavy UI.
- Awwwards weights (design 40%, usability 30%, creativity 20%, content 10%) mean polish and clarity outrank spectacle. SOTD scores cluster at 7.3 to 7.6; Usability is nearly always the weakest sub-score (6.89 to 7.09) and Accessibility the weakest Dev score.

## Concrete techniques

- Image-to-page morph: expand the clicked tile into the hero of the detail page (shared-element transition). Implement with GSAP Flip or the View Transitions API with view-transition-name. Used by de Chiara, Pichot and Desclaux. Maps to a scroll morph between graduation, wedding and headshot.
- Scroll-driven morphing: GSAP ScrollTrigger with scrub: true and pin: true, animating clip-path (inset or circle), transform and object-position on a pinned stack of images. Lighter option: CSS animation-timeline: view() or scroll(), with a ScrollTrigger fallback.
- Smooth scroll: Lenis paired with ScrollTrigger via lenis.on('scroll', ScrollTrigger.update). I did not verify Lenis on specific winners.
- WebGL image distortion on wheel and hover: Three.js or PixiJS plane with displacement or RGB-shift fragment shader driven by scroll velocity (de Chiara wheel distortion; Berti used PixiJS). OGL is a lighter alternative.
- Contact-sheet transition: thumbnails flip into a grid of frames (Ethan W, Brimhall). CSS grid plus GSAP stagger with rotateX flip.
- Photographic metaphors as UI: develop and burn-through loader (Brimhall), negative-inverted dark mode (Dalla; CSS filter or custom property swap on photos only), light-reading palette extraction (Atmos; canvas getImageData plus k-means, five swatches).
- Line-by-line text reveal: GSAP SplitText or split-type, masking lines with overflow: hidden and animating yPercent 100 to 0 (Desclaux). Keep ARIA labels so screen readers read headings normally (Dalla).
- Infinite draggable grid: pointer-driven offset with modular wrapping and inertia (Desclaux, de Chiara). GSAP Draggable plus InertiaPlugin or a WebGL plane grid; add keyboard support.
- Hover image-sequence flip on cards (Kustlyvy) and S/M/L density toggle (Bettman): cheap CSS and JS, gives the visitor control.
- Stacks in 2026 winners: Astro plus GSAP (Pichot, Ethan W), Nuxt plus GSAP plus Sanity (Kho, Desclaux), Next.js plus Three.js plus Sanity (Appelgren), Svelte plus Anime.js (Peault), Webflow plus GSAP (Brimhall, PSP). Astro with islands suits a bilingual, mostly static studio page.

## Named examples

- Aaron Brimhall https://www.aaronbrimhall.com/ - single photographer; photographic metaphors as UI (develop/burn-through loader, contact sheet, card morph); GSAP, Webflow, WebGL.
- Diane Desclaux https://dianedesclaux.com/ - single photographer; infinite WebGL grid and tile-to-cover zoom; spatial project navigation.
- Mathilde de Chiara https://www.mathildedechiara.com/ - designer portfolio; slide-to-hero morph, wheel-driven distortion, draggable grid (GSAP, Sanity).
- Ethan W Photography http://ethanwong.photography - single photographer-developer; contact-sheet menu flip, live quote builder, card-based contact form.
- Josue Pichot https://jozue.fr - hand-drawn intro and card-to-case-study expansion; Astro plus GSAP.
- Jon McCormack https://jonmccormack.com/ - single fine-art photographer; horizontal immersive gallery and fullscreen viewer.
- Per Appelgren https://perappelgren.de/ - single fashion photographer; Three.js scroll effect and case transitions.
- Mark Clennon https://markclennon.com/ - two-colour palette, globe-based diary navigation, scroll-driven home.
- Madeleine Dalla (Awwwards SOTM Mar 2020) https://www.awwwards.com/madeleine-dalla-wins-site-of-the-month-march-2020.html - negative-inspired dark mode, CSS animation, accessible animated titles.
- Dennis Berti https://www.awwwards.com/sites/dennis-berti-photography - PixiJS image transitions, horizontal storytelling.
- Atmos Gallery https://atmos.gallery - image-light palette extraction; GSAP and Three.js.
- PSP Production https://productionportugal.com/ - film studio (agency-type); GSAP animation craft, black plus hot pink, SOTD Nov 18 2026.
- ViV https://vivmgmt.com/ - management agency; pure black and white with swipeable photo treatment, SOTD Nov 6 2026.
- Unbelievably Crap https://www.unbelievablycrap.com/ - studio; WebGL/BARBA.js transitions, SOTD Oct 29 2026, cautionary example.
- Siteinspire photography directory https://www.siteinspire.com/websites?categories=photography - curated reference set of 35 sites.
- Craig Reynolds https://www.awwwards.com/sites/craig-reynolds - Squarespace-built SOTD showing restraint over tech; reactive cursor.

## Recommendations for JJ Studio

- Make the signature device a photographic metaphor, not a gimmick: a darkroom-style develop reveal or contact-sheet flip (as in Brimhall) for the scroll morph between graduation, wedding and headshot. It fits 'turns ordinary material into astonishing results' (a develop or retouch before/after on a plain snapshot).
- Build the scroll narrative as one pinned image stage with GSAP ScrollTrigger scrub, morphing between the three services via clip-path and shared-element transitions (the de Chiara and Desclaux pattern), plus Lenis. Keep each category to about 3 viewport-heights so usability stays high.
- Use a two-colour discipline: near-black (#0F0E0C or #101010) plus off-white (#EFEDE7), with one accent used sparingly. Let the photographs carry the colour.
- Copy the Ethan W model for personality plus utility. For Jake Yang add a short typed or hand-drawn intro (Pichot's 'hello' plus hand-drawn initial) and an About section with his own portrait and voice. A live quote or inquiry builder shows professionalism and converts.
- Build the exploded-view equipment breakdown as an inline SVG isometric diagram with scroll-staggered part separation (GSAP), then hover or tap callouts. No surveyed site did this, so it is a differentiator; keep it to one section.
- Pair an editorial serif with a neo-grotesque (Dalla used Neue Haas plus Saol Display). For Chinese, use Noto Serif SC and Noto Sans SC subsets and tune CJK line height and tracking separately.
- Stack: Astro with a small GSAP island, strings externalised in zh and en JSON. Add Three.js or OGL only for one distortion section if at all.
- Design for usability, the consistently weakest jury score: visible nav, no scroll hijacking that blocks content, prefers-reduced-motion fallback, keyboard access, fast LCP hero (AVIF/WebP with srcset).

## Pitfalls

- Awwwards element labels are not verified implementation details. Several descriptions (Brimhall loader, Clennon globe, McCormack viewer) are inferred, so inspect the live sites before copying.
- Winning on gimmick or character (Unbelievably Crap: 3D, quirky) is not what JJ Studio wants. The brief says astonishing but not avant-garde.
- Usability is the weak spot of nearly every winner (6.89 to 7.09). Pinned scroll, custom cursors and infinite grids hurt accessibility and mobile; provide reduced-motion and touch fallbacks.
- Photography-category scores are modest (7.3 to 7.6 overall), so 'award-winning' means restrained excellence, not maximal effects.
- WebGL on every image bloats pages and fails on low-end phones; limit to one hero or gallery and lazy-load.
- Third-party roundups (Framer, WebCoursesBangkok, DesignRush, Dorik) are vendor blogs and may be stale; one admits most of its original picks went offline. Verify URLs are live.
- Not fully covered: Godly (redirects to recent.design), FWA (tag URL returned 404), Land-book and Httpster were not reached, and the web search budget ran out mid-task. A follow-up pass with more search budget is needed for those.

## Sources

- https://www.awwwards.com/websites/photography/
- https://www.awwwards.com/websites/photography/?page=2
- https://www.awwwards.com/sites/psp-production
- https://www.awwwards.com/sites/viv
- https://www.awwwards.com/sites/aaron-brimhall
- https://www.awwwards.com/sites/diane-desclaux
- https://www.awwwards.com/sites/mathilde-de-chiara-portfolio
- https://www.awwwards.com/sites/jon-mccormack-photography
- https://www.awwwards.com/sites/josue-pichot
- https://www.awwwards.com/sites/ethan-w-photography
- https://www.awwwards.com/sites/per-appelgren
- https://www.awwwards.com/sites/mark-clennon
- https://www.awwwards.com/madeleine-dalla-wins-site-of-the-month-march-2020.html
- https://www.awwwards.com/sites/dennis-berti-photography
- https://www.awwwards.com/sites/daria-izbash
- https://www.awwwards.com/sites/danielle-levitt
- https://www.awwwards.com/sites/craig-reynolds
- https://www.awwwards.com/sites/felix-peault-photographer
- https://www.awwwards.com/sites/almira-kho-photography
- https://www.awwwards.com/sites/atmos-gallery
- https://www.awwwards.com/sites/unbelievably-crap
- https://www.awwwards.com/sites/agnestoth
- https://www.siteinspire.com/websites?categories=photography
- https://www.framer.com/blog/photography-portfolio-websites/
- https://webcoursesbangkok.com/7-photography-websites-for-your-design-inspiration/
