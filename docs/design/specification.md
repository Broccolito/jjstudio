# Design specification — JJ Studio landing page

> Produced 2026-11-27 by a three-concept design panel: three independent directions, each
> judged on three lenses (professionalism, charisma, survivability), then synthesized.
> Raw panel output including all concepts and verdicts: [`_raw-design-panel.json`](_raw-design-panel.json)

**Ranking:** The Proof Sheet — JJ Studio as a printed photo book, Volume One 6.5/10 · The Instrument — follow the light 6.0/10 · As Shot / Developed (原片 / 成片) 5.7/10

## Chosen direction

**The Proof Book — "The Proof Sheet" rebuilt as a working photographer's proof book: Ink stock, one serif family, real plates from Jake's existing 38 frames, first-person marginalia, and light-toned type throughout. The "Volume One" monograph framing is dropped.**

## Rationale

I agree with the ranking but not with the winner as written. The Proof Sheet is the right base because it is the only direction whose still form (contact sheet, plate, caption, margin) is already a complete design, so mobile, reduced motion and no-JS are the book itself and not a degraded copy. Its type system and Chinese handling were also the most complete.

All three directions shared one fatal flaw, and every survivability critic named it: the central mechanic was welded to a shoot that has not happened. None of the three used what is already in the repository. I read docs/assets/photographs.md and looked at all 38 derivatives in assets/web/. They are finished frames from real jobs with EXIF, including sequences from single sessions. That changes the design:

1. The Proof launches today in a mode I call "seen": the plain place and the photograph made in it, from one real session (provisionally wedding frames 7n1a2345, a 36mm wide of a lifeguard hut on a grey beach, and 7n1a2352, the picture made on that hut seven frame numbers later). That is the owner's sentence shown literally: a simple visual artifact turned into a photograph by where Jake stood and what he framed. It needs no registration and no new export. The registered raw-to-graded version ("developed" mode) is kept as a per-photo upgrade on the same three DOM nodes.
2. Every equipment figure now ends in a real photograph with its true capture line from EXIF (24mm, 85mm f/2, 118mm, 277mm). This answers the professionalism critics: drawings explain, photographs prove.
3. The wedding-trust gap is answered with facts already confirmed by EXIF: two cameras were working at the same wedding, and one frame was made at 277mm.

Fatal flaws solved visibly: (a) asset coupling: every slot has a launchable state from existing frames, a declared upgrade, and a content contract (aspect, focal point, safe-for-circle); (b) "a book with one plate": plate chapters are seeded from real frames and the monograph furniture is reduced to captions, a margin and a short colophon; (c) "no person": Jake speaks in the first person in a dedicated type voice, signs a note directly after the Proof, and gets a six-column lit portrait; (d) double build: two layout trees only (print tree as default markup, press tree as desktop enhancement); (e) pin fatigue: three pins totalling 8.5svh instead of four at 12.5; (f) fragile precision devices: the two-colour clipped headline is cut, the fixed 56svh legend cell is cut, the whole-book dark mode is cut (the page is Paper in every colour scheme, so the Ink passage keeps its meaning); (g) the SVG "UI orb": the fallback light-build subject is an egg drawn in the same four-tone diagram language and labelled as a diagram, so it never pretends to be a photograph.

One thing I checked and must flag: I judged the candidate frames from 400px thumbnails. The pairing of 2345 and 2352 rests on adjacent file numbers and matching scene; the implementer must confirm the timestamps in docs/assets/exif-raw.json (field "dt") before the caption "seven frames later" is printed, and Jake must approve the frame choices.

## Ideas grafted from the runners-up

1. From The Instrument: the registered light-build plate set as real photographs (ambient, +key, +fill, +rim) is the DEFAULT content of the 'What the camera sees' inset; a drawing is only the fallback.
2. From The Instrument: the cause-then-effect rule. The figure changes first, the photograph answers 120ms later (in scrubbed scenes, a 0.012 progress offset). Figure and photograph never change in the same window.
3. From The Instrument: two typographic voices with the hierarchy inverted as its charisma critic asked. Jake's sentence is the large line; the instrument designation is the small footnote.
4. From The Instrument: true capture lines from EXIF on real job frames (focal length and aperture), and the 277mm Sony frame used as evidence that the second kit does a job the main kit cannot.
5. From The Instrument: the 'unexposed plate' as the dev-only placeholder (paper-deep fill, corner ticks, slot id), stamped PLACEHOLDER, which fails a production build.
6. From The Instrument: mains cables drawn in the studio figure and retracted at the turn to the field, as the honest mark of mains power.
7. From As Shot / Developed: the native vocabulary 原片 / 成片 for the developed-mode toggle, implemented as one text toggle button (aria-pressed), with event.code === 'Backslash' as an undocumented shortcut when the plate has focus. No slider, no handle.
8. From As Shot / Developed: the egg as the fallback light-build subject (native in both languages, no gloss needed), but drawn in four-tone diagram language and labelled Diagram / 示意图, never as a rendered fake photograph.
9. From As Shot / Developed: the plateau rule (0-0.12 rest, change, then the result holds for at least 25 percent of the scene) and at least 100svh of unanimated page between pins.
10. From As Shot / Developed: 'positions are the constant, equipment is the variable'. The field stage reuses the studio's key and rim positions; studio lights sink to 10 percent ghost footprints labelled 'Stays in the studio / 留在棚里'.
11. From As Shot / Developed: Jake lit in the same order and with the same labels the visitor has just learned (background only, +rim, +key, +fill) as the About upgrade slot.
12. From As Shot / Developed: figure labels are HTML positioned from data-x/data-y anchors on SVG parts, so no drawing is language-specific; a focusable 'Skip this scene' link on every pin; the pin gate on width AND height AND pointer; explicit teardown and rebuild for the motion toggle; two allowed aspect ratios per plate slot.
13. From The Proof Sheet's own critics: the triptych is the canonical Proof and the scrub is the enhancement; the red circle's position is computed from a cell index in the content file; equal-size panels for the before and after; first-person reasons beside the circle; a sticky figure-plus-legend unit on phones so tap-to-highlight is visible.

## Page structure

1. 0. MASTHEAD (sticky, 56px). Purpose: identity, language switch, an enquiry link that is always reachable, motion toggle. STILL: never animates except the 0.3s colour change at the Ink seam.
2. 1. COVER (#top, 100svh minus masthead, no pin). Content: one photograph bleeding off the top and right edges, inline-size derived from its aspect at block-size 88svh (provisional slot: graduation/7n1a8230, graduate against the arches, 2:3). Text cell is columns 1-7 on paper, never over the photograph, bottom-anchored to a baseline at 82svh: headline 'Fifteen years / behind / the camera.' (three authored lines) / '拍人十五年。' (one line, nowrap), then the second approved sentence at lede size (zh: at h2 size in Noto Serif SC 400 so the block has equal mass). A full-width 1px ground rule at 90svh. Jake's figure stands on it in columns 1-2, block-size clamp(160px, 26svh, 300px), with the label 'Jake Yang, photographer / Jake Yang · 摄影师'. Caption under the photograph: 'Pl. 1' and its capture line. Animation: the time-based develop (signature moment 1), once. Scroll does nothing.
3. 2. THE PROOF (#proof, press: pin 2.5svh; print: a three-panel spread). Purpose: the transformation claim. Content: a proof sheet of one real session, the red circle, the place as found, the finished plate, with Jake's first-person reasons in the margin. Section label in the margin 'The proof / 样片'. Animation: signature moment 2.
4. 3. A NOTE FROM JAKE (#note, about 80svh, STILL, no animation at all). Purpose: a person before any equipment. Columns 3-8: the approved two-line intro rewritten in first person at h2 size (needs approval; fallback is the approved third-person text), signed 'Jake' in the voice face. Columns 10-12: a small 4:5 working photograph of Jake (slot jake.working; if absent the columns stay empty paper, which is acceptable). This is the near-empty page: 40svh of paper above and below.
5. 4. SERVICES MORPH (#services, press: pin 3.0svh; print: three or four chapter openers in sequence). Purpose: the owner's 'images and artifacts morph into one another'. One frame changes into the object each service delivers: framed print, album spread, profile circle. Chapter word, italic numeral and the approved service line at bottom left. Driven by the services array, so a fourth service (family) is a content change. Animation: signature moment 3.
6. 5. PLATES (#plates, no pin). Purpose: a body of work, and the wedding-trust passage. Three chapters, each a small set of slots (3 to 5) laid out by orientation, not fixed order: a portrait frame takes 5 columns, a landscape frame takes 8 or bleeds both sides, pairs are offset by 16svh. Seeded provisionally from the existing frames; final selection is the owner's next brief. After the weddings chapter, the reliability passage: three plates in a row from one wedding with capture lines (24 mm, 118 mm, 277 mm) and one sentence at lede size, 'Two cameras worked this wedding. One stayed wide. One reached across the lawn.' / '这场婚礼用了两台相机：一台拍全景，一台从草坪另一头拍过来。' (EXIF-true; needs approval). Dual-card and second-body claims stay blocked until Jake confirms. Animation: each photograph develops once (paper overlay 1 to 0, 0.9s) at 25 percent visible, then never moves.
7. 6. THE KIT (#kit, no pin). Purpose: the anatomical breakdown, as reading pages. Fig. 1 camera and standard zoom (view-scrubbed explode, signature moment 5), Fig. 2 three lenses over a focal scale, Fig. 3 strobe and softbox (view-scrubbed explode). Layout per figure: plate mark, numeral and Jake's one-sentence title top left, figure columns 3-8, legend columns 9-12 with min-block-size (never a fixed height), and beneath or beside each figure one real photograph with its capture line under the label 'Made with it / 用它拍的'. STILL except the two explodes and the scale bar draw.
8. 7. THE LIGHT (#light, Ink stock, press: pin 3.0svh; print: two facing figures each with a four-step strip). Purpose: equipment synergy, studio versus field. The page background is a hard seam with a 1px accent hairline, no colour tween. Fig. 4 Studio and Fig. 5 Field are one stage in two states; the inset 'What the camera sees / 相机看到的' answers each light. Ends with the approved bridge line 'On location it shrinks to what fits in a bag and still lights a room.' Animation: signature moment 4.
9. 8. ABOUT JAKE (#jake, Paper, no pin). Portrait in columns 1-6 (4:5, at least six columns), blurb in columns 8-12, the approved text unchanged. The closing line 'Good equipment is the easy part. Knowing where to put the light is the rest.' is set as a pull quote in the voice face at h2 size with a hanging quote. Animation: if the four registered frames J0-J3 exist, they play once on entry as 4 x 0.6s opacity dissolves with margin labels rim / key / fill ticking in; otherwise the single lit portrait develops once. Text is STILL.
10. 9. ENQUIRE AND COLOPHON (#enquire, STILL). Enquire: one sentence, the contact method(s) Jake supplies, and one factual line per service on what is delivered (blocked until supplied; the block ships with contact only). Colophon in label type: typefaces, the kit in one approved sentence, 'Developed in Adobe Lightroom Classic', language link, motion toggle. No animation.

## Signature moments

1. 1. COVER DEVELOP. Trigger: page load, once per session (sessionStorage; never replays on language switch). No pin. All text and the image are in the DOM and opaque at t=0. t=0-0.8s the ground rule draws left to right (scaleX from 0, transform-origin left, power2.inOut). t=0.1-1.5s the photograph develops: a paper-coloured div above the fully opaque image fades 1 to 0 (power1.out); the image is never transparent and never scaled, so LCP is not delayed. t=0.4-1.5s headline lines rise from line masks (SplitText lines only, yPercent 100 to 0, 0.9s, cubic-bezier(0.22,1,0.36,1), stagger 0.12s); the headline rise runs on a fixed timer and does not wait for image decode. t=1.0-1.6s Jake's figure fades in, opacity only. t=1.3-1.9s lede and captions fade. At rest by 2.0s. Fallback (print tree, reduced motion, no JS): everything simply present.
2. 2. THE PROOF. Trigger: section top reaches masthead bottom; pin 2.5svh; scrub 0.6; master ease none; a focusable 'Skip this scene' link. DOM is the print triptych: panel A the proof sheet (the session's frames in a 3-column grid, file numbers beneath in tabular labels), panel B 'the place', panel C the plate. Mode 'seen' (launch): 0-0.12 hold, sheet centred in columns 3-10, Jake's note 1 in the margin. 0.12-0.24 the circle draws around the chosen cell (DrawSVG 0-100%, power2.inOut); other cells go to 45 percent opacity; note 2 gives his reason. 0.24-0.44 the wide frame of the place moves from its cell to plate position, columns 3-9 (positions computed with Flip.fit inside the timeline builder, rebuilt on refresh); sheet fades; label 'As found. / 原景。'. 0.44-0.56 four crop ticks draw around the region where the picture will be made (rect from content JSON); note 3. 0.56-0.78 the wide frame moves to columns 1-3 at proof size and the chosen photograph develops at plate position columns 5-10 (paper overlay 1 to 0); label 'The photograph. / 成片。'. 0.78-1.0 hold: plate mark settles, file number becomes 'Pl. 2', capture lines for both frames, note 4 'Seven frames later.' Mode 'developed' (upgrade, when a registered as-shot and graded export exist): steps 3-5 become as-shot lifts to plate, ticks draw and clip-path inset tightens to the crop, a 1px vertical rule sweeps the graded layer in (stacked image, clip-path inset); a toggle button '原片 / As shot' sits under the plate. Rule for developed mode: the as-shot frame must be level, sharp and correctly exposed; no straightening beat. Fallback: the triptych, three equal panels (columns 1-4, 5-8, 9-12; stacked on phones), circle and ticks already drawn; on phones the circle draws once on entry (0.8s).
3. 3. SERVICES MORPH. Trigger: section top at masthead bottom; pin 3.0svh; scrub 0.6. One union box anchored top right (max 60vw by 72svh) holds all service images absolutely positioned; a single clip-path inset(... round R) on the box and a matching mat box animate between states: Graduation = 4:5 with a 6 percent paper-deep mat and hairline (the framed print); Weddings = 3:2 at 60vw with a second sheet edge offset 6px below and right (the album), no line over the image; Portraits = 1:1 whose round goes 0 to 50% (the profile picture, the only round shape on the page). With N services: N plateaus of equal length and N-1 transitions, plateau:transition = 22:17. In each transition, in order and never overlapping: clip-path morph (power2.inOut), incoming image revealed by its own clip from the bottom edge with both images scaling 1.04 to 1.00, then the chapter word swaps by masked line. Chapter word in its own container, columns 1-7, one line guaranteed by the cqi cap. Fallback: chapter openers in sequence, each with its own static frame shape, each developing once.
4. 4. THE LIGHT: STUDIO TO FIELD. Trigger: section top at masthead bottom; pin 3.0svh on Ink; scrub 0.6. Stage in columns 1-8; inset 3:4 in columns 10-12; three key lines under the inset. Fixed throughout: camera on tripod, the sitter's mark, Jake's figure at the camera. 0-0.08 hold, empty stage, inset state L0. 0.08-0.20 KEY: strobe and softbox slide in along the floor vector to 45 degrees camera-left, its mains cable draws to the plate edge, a hairline fan draws to the sitter, the softbox face is the lit part; then inset L0 to L1. 0.20-0.31 FILL: second unit camera-right, accent hands over; inset L2. 0.31-0.42 RIM: third unit behind, opposite the key; inset L3. 0.42-0.54 HOLD, title 'Studio. Nothing left to chance.' 0.54-0.68 THE TURN: cables retract (DrawSVG 100 to 0), the three studio units sink to 10 percent ghost footprints with one label 'Stays in the studio / 留在棚里', the far floor edge redraws as a horizon, a sun disc (#F2B36B) rises behind camera-right with a dashed ray; the title becomes Fig. 5 'Field. What fits in a bag, and the sun.'; the open bag is already drawn at Jake's feet with both LED lights in it. 0.68-0.78 a bare speedlight on a compact stand takes the key position (lit part). 0.78-0.86 a second speedlight takes fill, turned down; key lines read Key: speedlight / Fill: speedlight / Rim: the sun. 0.86-1.0 HOLD; the inset develops to a real location photograph. Every move power2.inOut; the inset always answers 0.012 progress after the figure. Fallback: Fig. 4 and Fig. 5 as facing pages (stacked under 900px), each fully lit, each with a four-step strip of the inset states beneath it; on phones a sticky unit (46svh: simplified stage 55 percent, inset 45 percent) with four caption cards scrolling beneath and an IntersectionObserver stepping the state in 0.4s.
5. 5. FIG. 1, THE CAMERA OPENS. No pin. View-scrubbed: explode progress maps 0 to 1 between the figure's top reaching 80 percent of the viewport and its centre reaching 45 percent, scrub 0.6, then stays open. Parts translate along the optical axis (lower left to upper right), outermost first, 0.04 stagger, power3.out per part; leader lines draw in order over the last 30 percent; the sensor warms to the accent last. Hover or focus on a legend row raises that part's stroke to 1.5px and dims the rest to 60 percent. Directly beneath, a real 85 mm f/2 graduation plate develops once. Fallback: printed open with all leaders; on phones it opens once, time-based, 1.2s at 40 percent visible, inside a sticky figure with the legend scrolling under it.

## Anatomy figures

1. Shared rules: built with the anatomy kit (iso-kit, lathe for barrels and glass, slabs for bodies and housings), inline SVG. Objects at azimuth 45, elevation 30, viewBox 600x380; the stage at azimuth 45, elevation 38, viewBox 800x520. Four tones only plus exactly one lit part in the three accent values. Drawn directly on the stock inside a plate mark, no card. No logos, badges or engraved text on any solid. All labels are HTML positioned from data-x/data-y anchors. Maximum five legend rows per figure, each at most 12 English words or 20 Han glyphs. Every figure is paired with one real photograph. Phone variants are separate simplified crops with fewer parts.
2. Fig. 1 — Camera and standard zoom. Explodes along the optical axis: hood, front group, zoom ring and barrel, rear group, mount ring, body shell, sensor, twin card door with two cards, battery. Lit part: the sensor. Readout: none live; legend rows are consequences. Names allowed: Canon EOS R5 (Confirmed), RF 24-70mm f/2.8 (Confirmed). The second body is one legend row only, printed as Canon EOS R6 Mark II (Stated), not drawn, until Jake confirms it is in service. The 'every frame is written twice' row is blocked copy; neutral fallback 'Two card slots.' Scroll: view-scrubbed, no pin. Paired photograph: an 85 mm or 70 mm graduation frame.
3. Fig. 2 — Three lenses, standing assembled in a row over a hairline focal scale. Nothing explodes. Lit part: the front element of the 85 mm prime. Readout: the scale itself, ticked 24 / 70 / 85 / 200 with a second, fainter row for the travel zoom reaching 300; three small real frames hang from the scale at their true focal lengths (24 mm, 85 mm, 277 mm) with capture lines. The 70-200 segment and its lens are drawn in tone only and named generically ('70-200mm f/2.8 zoom') behind a content flag until Jake confirms it. Scroll: the scale bar draws once (DrawSVG, 1.0s) at 40 percent visible; the frames develop once.
4. Fig. 3 — Studio strobe and softbox. Explodes along the light's axis: strobe body, flash tube, speed ring, four rods, inner diffusion, front diffusion. Square softbox only. Lit part: the flash tube. Readout: none; legend says 'Three of these.' with no brand. Scroll: view-scrubbed like Fig. 1, stays open.
5. Fig. 4 and Fig. 5 — The stage, studio then field (one drawing, two states). 1 m hairline floor grid, 5 m by 6 m. Fixed: camera on tripod, sitter's mark, Jake's figure. Studio state: three identical strobe-and-softbox units on stands with mains cables. Field state: studio units as ghost footprints, horizon line, sun disc, two bare speedlights on compact stands, the open bag with two LED lights and the third speedlight. No trigger, backdrop, laptop, umbrella or strip box is drawn, since none is in the inventory. Lit part: whichever light is being added (softbox face; then the key speedlight head). Live readout: the inset 'What the camera sees' plus three key lines (Key / Fill / Rim) that ink in as each light arrives. Inset content priority: (1) four registered photographs of a real sitter made with the three strobes, L0 ambient with exposure reset and labelled so, L1 key, L2 key and fill, L3 key, fill and rim; (2) fallback, launchable: an egg drawn in four-tone diagram bands with a cast shadow, labelled 'Diagram / 示意图'. Field inset: one real location photograph (provisional: graduation/7n1a8850, the sun behind her), captioned only with what Jake confirms. Scroll: the 3.0svh pin.

## Motion contract

1. Easings, by name: time-based entrances use cubic-bezier(0.22, 1, 0.36, 1); scrubbed master timelines use ease 'none' with scrub 0.6; moves inside them use power2.inOut (frames, lights, clip-paths) or power3.out (exploding parts); develops use power1.out. Forbidden: back, elastic, bounce, springs, any overshoot.
2. Durations: 0.3s interactive state changes; 0.6s opacity; 0.9s masked line rises and photograph develops; 1.4s the cover develop. Nothing time-based runs longer than 1.5s. Stagger 0.12s, at most four items.
3. Pin budget: exactly three pins, 2.5 + 3.0 + 3.0 = 8.5svh. No pin over 3.0svh. At least 100svh of unpinned page between pins. No snap. Every pin has a 'Skip this scene' link and a plateau: the first 8-12 percent and the last 14-25 percent are holds, and no state gets less than 10 percent at rest.
4. Press tree gate: (min-width: 1100px) and (min-height: 700px) and (hover: hover) and (pointer: fine) and no reduced motion. Everything else, including tablets and short laptops, gets the print tree with once-only time-based reveals.
5. Lenis only inside the press tree: lerp 0.09, smoothWheel true, syncTouch false, driven from gsap.ticker with lagSmoothing(0).
6. Photographs: after developing once they never move. No parallax, Ken Burns, skew, tilt, hover zoom or velocity effect. The only scale ever applied to a photograph is 1.04 to 1.00 inside the services morph. Position changes happen only in the Proof.
7. Cause, then effect: where a figure and a photograph are linked, the figure changes first and the photograph answers 120ms later (0.012 progress in scrubs).
8. One thing moves at a time. Text waits for the frame beside it to finish.
9. Text animates by line only, in both languages; never per character or per word. Body paragraphs, captions, legends and the masthead never animate.
10. Animated properties: transform, opacity, clip-path only. Forbidden: filter, blur, blend modes, box-shadow, background-color tweens, WebGL, canvas, custom cursors, loaders, page-transition curtains, horizontal scroll, sound.
11. Robustness: hidden initial states exist only under html.js and not under [data-motion=reduce]; pins are sized in svh with function-based start and end and invalidateOnRefresh; ScrollTrigger.refresh(true) after document.fonts.ready; all work inside one gsap.matchMedia; the Motion toggle does a full teardown (ScrollTrigger kill, context revert, Lenis destroy) and rebuild, and persists in localStorage inside try/catch.
12. Performance check before committing to SVG scrubs: prototype the Fig. 1 explode in Safari on a mid-range laptop; if group transforms stutter, each assembly becomes its own positioned SVG so transforms are composited.

## Bilingual contract

1. Both editions build from one content file to /en/ and /zh/; no string, alt text, aria-label or caption is written in markup. Section ids are English in both.
2. Per-language tokens (all under :root:lang(zh-Hans), listed in the design system): --fs-label, --fs-body, --fs-voice, --fs-lede, --fs-h2, --fs-cover, --fs-chapter, every --lh-*, every --tr-*, --measure, --measure-voice, --wght-display, --wght-lede.
3. Chinese never receives Latin display treatment: text-transform none, font-style normal, letter-spacing 0 except labels at 0.1em. Where English uses Newsreader Italic (Jake's voice, figure titles, the pull quote, numerals I-III), Chinese uses LXGW WenKai upright.
4. Cover: en is three authored lines capped at 100cqi / 5.9; zh is one nowrap line capped at 100cqi / 6.2. The zh second sentence is promoted to --fs-h2 so both text blocks have similar mass; both are bottom-anchored to the same baseline. A build check measures both headlines at 375, 900, 1100, 1280, 1440 and 1920 and fails on any wrap or overflow.
5. Chapter words use a short display key per service (Graduation / Weddings / Portraits; 毕业照 / 婚礼摄影 / 形象照). The full zh title '形象照 · 个人写真' moves to the lede line. One line guaranteed by the cqi cap (zh divisor 4.3 for four glyphs).
6. Pinned scenes are height-independent: 100svh, fixed grid areas, all step labels and notes for a scene stacked in one grid cell whose min-block-size is set by the taller language. Scroll lengths are functions of innerHeight only.
7. Legends use min-block-size, never a fixed height; the figure scales to the remaining space. Limits enforced by the content schema: five rows, 12 English words or 20 Han glyphs each; captions 9 English words or 16 Han glyphs.
8. Plate numbering: 'Pl. 7' in en, '图 7' in zh; figures 'Fig. 1' / '图解 1'. Roman numerals appear only as the service numerals I-III.
9. One feature only the Chinese edition has, at 900px and up: the margin section label is set vertically (writing-mode: vertical-rl, Han-only strings). On phones it is horizontal in both.
10. Fonts: Noto Serif SC 400 and 600 and LXGW WenKai are subset at build from the zh strings (WenKai from voice strings only, 60 KB cap). zh labels use the system gothic stack. Budget: zh adds at most 220 KB. font-display swap with metric-override fallbacks; refresh ScrollTrigger after fonts are ready.
11. Mixed runs: Latin names and capture lines inside Chinese are wrapped in lang='en' nowrap spans and take the Latin face from the stack; no typed spaces; text-autospace normal.
12. Build test: Playwright at 375, 768, 1100, 1440 and 1920 wide (and 1440x700) in both languages fails on any overflow above 2px or any broken line contract.

## Copy direction

Two voices, kept visibly apart.

The studio voice is the approved copy in docs/content/about-jake.md, unchanged: short sentences, plain words, no adjectives about Jake, unbranded equipment. It is set in the roman serif and in labels.

Jake's voice is first person, set only in the voice face (Newsreader Italic / LXGW WenKai). It appears in a fixed, small number of places: the four margin notes of the Proof, the signed note after it, one sentence as each figure's title, the three or four captions of the light build, and the pull quote. Each note is a decision, a reason or a refusal, never a property or a specification, and is at most 14 English words or 24 Han glyphs. Chinese is written natively first, then English; neither is a translation of the other.

Every Jake-voice string I supply is a draft carrying approved: false and a neutral fallback in the studio voice. Nothing may put words in his mouth at launch. Examples of the register (drafts): Proof note 1, 'A grey morning. A lifeguard hut nobody looks at twice.' / '阴天的早晨，一间没人多看一眼的救生屋。' (fallback: 'One session.' / '同一场拍摄。'); note 2, 'This one. They stopped posing.' / '就这张。他们不摆了。' (fallback: 'The frame chosen.' / '选中的一张。'); Fig. 3 title, 'Big and close. That is all soft light is.' / '够大，够近。柔光就这么回事。'; field caption, 'Same positions. Smaller lights.' / '还是那几个位置，灯小了。'

Labels state facts only: plate numbers, file numbers, focal length and aperture, part names. No megapixels, watts, prices or guide numbers anywhere. The only numbers are ones a client can feel: fifteen, two, three, 24 to 200, 277.

Do not use: 'capture', 'moments', 'passion', 'storytelling', 'timeless', 'bespoke', the word AI, or any sentence that says Jake has taste. 'Fifteen years' appears twice only: the cover and About.

## Implementation order

1. 1. Scaffold: content/site.json with the string and slot schemas, the build script that renders /en/ and /zh/ from one template set, tokens.css exactly as specified, the 12-column grid, masthead and language anchor. Viewable result: both editions with real text on paper.
2. 2. Print tree, top to bottom, with no JavaScript: cover, Proof triptych, note, service chapter openers, plates, kit figures as placeholders with legends, Light as facing pages, About, enquire and colophon. Wire the plate component to assets/web/manifest.json with the provisional slot assignments. This is the reduced-motion, no-JS and phone base and must look finished on its own.
3. 3. Fonts: subset pipeline for Noto Serif SC and LXGW WenKai from zh content, metric-override fallbacks, font budget check. Then the Playwright overflow and line-contract matrix in both languages.
4. 4. Cover develop and the once-only photograph develop (IntersectionObserver), gated on html.js. Motion toggle with teardown and rebuild.
5. 5. The Proof press tree (pin 2.5svh) on the existing triptych nodes, mode 'seen', after confirming the two frames' timestamps in docs/assets/exif-raw.json.
6. 6. Services morph (pin 3.0svh), array-driven.
7. 7. Figures: Fig. 3 strobe and softbox first (simplest, proves the kit and the stroke rules), then Fig. 1 camera with the view-scrubbed explode and the Safari performance check, then Fig. 2 with the focal scale and its three real frames.
8. 8. The stage (Fig. 4 and 5) as a static drawing in both states, then the diagram egg inset states, then the 3.0svh pin and the phone sticky stepper.
9. 9. Lenis, the Ink seam and masthead stock switch, skip links, keyboard and focus pass, About sequence slot.
10. 10. Verification passes (visual checks at every breakpoint in both languages, reduced motion, no JS) and the production gates: no unexposed placeholders, no unapproved Jake-voice strings without fallback, no brand outside the inventory rule. Per the owner's stated tiers: implementation on Opus, these routine visual checks on Sonnet.

## Open design questions

1. Jake's image. assets/web/jake-silhouette is a Pexels stock photograph, not Jake. It may be used as a dev placeholder only and must not ship as him. The cover figure, the working photograph for the note, and the About portrait all need real frames. Best case, one 40-minute tripod session: a cover figure frame, four registered frames J0-J3 (background only, +rim, +key, +fill), and the sitter light build L0-L3. If none arrive, should the page launch with no figure on the cover, or wait?
2. Frame choices are provisional and were judged from 400px thumbnails: cover graduation/7n1a8230; Proof pair wedding/7n1a2345 and 7n1a2352 (confirm from EXIF timestamps that they are the same sequence before printing 'seven frames later'); field inset graduation/7n1a8850; reliability trio lu-joe84 (24 mm), lu-joe83 (118 mm), dsc04309 (277 mm). Jake should approve or replace each.
3. Does Jake want the Proof upgraded to 'developed' mode? It needs one as-shot export and one graded export of the same frame at identical pixel dimensions, plus the crop rect.
4. Is family portraiture (18 frames, the largest set) a fourth service? The morph and chapters are array-driven and accept it. Until answered, there are no profile or headshot frames at all, so the Portraits state provisionally uses a family frame (20250101-38) cropped to the circle, which needs explicit approval.
5. Weddings in Chinese: 婚纱摄影, 婚礼跟拍, or both? The display key is 婚礼摄影 for now.
6. Blocked claims: is the R6 Mark II in service, does he record to both cards, is the 70-200 in use? These decide whether the second body is drawn and whether 'every frame is written twice' can be printed.
7. How was graduation/7n1a8850 lit (sun only, or sun plus flash)? The field key lines 'Key: speedlight / Rim: the sun' describe the diagram; they may only be attached to that photograph if true.
8. How do the speedlights fire off camera? No trigger is in the inventory, so none is drawn. One sentence from Jake settles whether to add a generic one.
9. Printing the Tamron name: the 18-300 is Confirmed by EXIF but Jake never said the brand. I default to the generic 'travel zoom' in copy and print only focal length in capture lines. Confirm if he wants the model named.
10. Contact: method (WeChat, email, phone), city, and one factual line per service on what is delivered and when. The Enquire block cannot be finished without them.
11. All Jake-voice strings are drafts. The preferred route is a 20-minute recorded walk through the Proof session and the light build, transcribed in Chinese first.
12. Should year captions be printed on plates to evidence the fifteen years? Only the family set carries an obvious date; EXIF dates exist for the rest if Jake agrees to show them.

---

# JJ Studio design system — The Proof Book

The owner has since requested a dark palette site-wide. Tokens live in `src/styles/tokens.css`; the page does not consult `prefers-color-scheme`, so it remains consistently dark in every system appearance. The Ink passage remains the dedicated equipment/light-build section, while all other sections use the same dark ground and light type.

## 1. Colour

### Night stock (default, `:root`)
| Token | Hex | Use |
|---|---|---|
| `--paper` | `#14120E` | Page background |
| `--paper-deep` | `#1D1A15` | Mats, proof-sheet ground, image placeholders (LQIP sits on this) |
| `--ink` | `#F1ECE1` | Text, figure strokes |
| `--ink-soft` | `#C4BBAA` | Secondary text, legends |
| `--ink-faint` | `#A69D8D` | Captions, folios, labels |
| `--rule` | `rgba(241,236,225,0.16)` | Hairlines, plate marks, ground rule |
| `--rule-strong` | `rgba(241,236,225,0.40)` | Crop ticks' rest state, focus-adjacent rules |
| `--accent` | `#C39A72` | Warm walnut accent: lines, crop ticks, lit part, link underline, active legend numeral |
| `--accent-lo` | `#A77B55` | Lit part, side face |
| `--accent-hi` | `#D4AD85` | Lit part, top face |
| `--tone-0` | `#2B2620` | Figure face away from light |
| `--tone-1` | `#363029` | Figure second shade |
| `--tone-2` | `#423B32` | Figure third shade |
| `--tone-3` | `#4E463B` | Figure face toward light |
| `--focus` | `#F1ECE1` | Focus ring: 2px solid, offset 3px |

### Ink stock (`[data-stock="ink"]`, the Light passage only)
| Token | Hex | Use |
|---|---|---|
| `--paper` | `#0E0D0B` | Section background |
| `--paper-deep` | `#171613` | Inset mat, placeholder |
| `--ink` | `#ECE7DC` | Text (bone) |
| `--ink-soft` | `#A8A297` | Secondary text |
| `--ink-faint` | `#8A8479` | Captions, labels |
| `--rule` | `rgba(236,231,220,0.14)` | Hairlines |
| `--rule-strong` | `rgba(236,231,220,0.36)` | |
| `--accent` | `#E2683F` | Ember (same hue lifted) |
| `--accent-lo` | `#C4552F` | |
| `--accent-hi` | `#F08A63` | |
| `--tone-0..3` | `#1D1B18` `#262420` `#302D28` `#3A3731` | Figure tones |
| `--focus` | `#ECE7DC` | |

### Light-build only (never elsewhere)
`--key-white: #FFF4E2` (diagram egg highlight band), `--sun: #F2B36B` (sun disc and its ray), `--ghost: 0.10` (opacity of studio footprints in the field state).

### Colour rules
- The accent never touches, overlaps or sits behind a photograph except as the 1.5px proof circle and the 1px crop ticks.
- At most one accent solid (a lit part) per viewport.
- Photographs sit on `--paper` or `--paper-deep` only. No overlays, tints, gradients or shadows on photographs.
- No pure black, no pure white anywhere.

## 2. Typefaces (all OFL, self-hosted, woff2)

**Superseded 2026-11-28. This section as originally written specified Newsreader, Noto
Serif SC, Inter and LXGW WenKai. The owner then asked for National Geographic's typography
"instead of the current serif fonts"; the faces below are what shipped, and the measured
reasoning is in [`dark-and-type.md`](dark-and-type.md) and the specimen
[`type-specimen.html`](type-specimen.html). There is no serif on the site any more.**

| Role | Latin | Chinese |
|---|---|---|
| Display and text | Plus Jakarta Sans variable (wght 200-800), roman | Noto Sans SC variable (wght 100-900), subset from zh content |
| Jake's voice | Plus Jakarta Sans variable italic | Noto Sans SC upright; the voice is carried by size, measure and `--ink` instead of by a second face |
| Labels | Plus Jakarta Sans, wght 500 | Noto Sans SC, wght 500, then the system gothic stack |

Stacks (`src/styles/tokens.css`):
```css
--font-sans:  "Plus Jakarta Sans","Noto Sans SC","PingFang SC","Hiragino Sans GB","Microsoft YaHei",sans-serif;
--font-voice: var(--font-sans);   /* italic in en, upright in zh */
--font-label: var(--font-sans);
--font-switch: "Plus Jakarta Sans","PingFang SC","Hiragino Sans GB","Microsoft YaHei",
               "Noto Sans CJK SC","Source Han Sans SC","Noto Sans SC",sans-serif;
```
Latin is first in every stack, so digits and Latin names inside Chinese take Plus Jakarta
Sans. `--font-switch` is the one exception and applies to the language switch alone: its
English label 中文 is the only Han on the English page, and with the vendored Chinese face
first those two characters pulled the whole 147 KiB subset down with them.

Weight: the shipped faces vary on `wght` only. Neither has an `opsz` axis and no candidate
that could set a price column did, so there is no `font-variation-settings` in the
stylesheets at all.

Font budget: en 77.3 KiB of font, zh 184.5 KiB, 224.8 KiB vendored in all — against 689.2
KiB before. There is no automated budget check; the coverage gate in `src/build.mjs` is the
check that exists. Preload only Plus Jakarta Sans roman on en, and the CJK subset plus the
roman on zh — both are genuinely first-screen there. Everything else `font-display: swap`.
The metric-override fallback faces this section once specified were never built.

## 3. Type scale
```css
:root {
  --fs-label:   clamp(0.6875rem, 0.66rem + 0.12vw, 0.75rem);
  --fs-body:    clamp(1.0625rem, 1rem + 0.25vw, 1.1875rem);
  --fs-voice:   clamp(1.25rem, 1.1rem + 0.6vw, 1.625rem);
  --fs-lede:    clamp(1.375rem, 1.1rem + 0.9vw, 1.875rem);
  --fs-h2:      clamp(2rem, 1.2rem + 2.6vw, 3.75rem);
  --fs-cover:   min(clamp(3.25rem, 1rem + 8vw, 8.5rem), calc(100cqi / 5.9));
  --fs-chapter: min(clamp(4rem, 1rem + 11vw, 12rem), calc(100cqi / 5.6));

  --lh-label: 1.4;  --lh-body: 1.55; --lh-voice: 1.3; --lh-lede: 1.3;
  --lh-h2: 1.02;    --lh-cover: 0.92; --lh-chapter: 0.88;

  --tr-label: 0.12em; --tr-body: 0; --tr-lede: -0.005em;
  --tr-h2: -0.02em;   --tr-cover: -0.035em; --tr-chapter: -0.04em;

  --measure: 60ch;  --measure-voice: 26ch;
  --wght-display: 300; --wght-text: 400; --wght-lede: 350;
}
:root:lang(zh-Hans) {
  --fs-label:   clamp(0.75rem, 0.72rem + 0.12vw, 0.8125rem);
  --fs-body:    clamp(1.0625rem, 1rem + 0.2vw, 1.125rem);
  --fs-voice:   clamp(1.25rem, 1.1rem + 0.55vw, 1.5rem);
  --fs-lede:    clamp(1.3125rem, 1.1rem + 0.8vw, 1.75rem);
  --fs-h2:      clamp(2rem, 1.2rem + 2.8vw, 4rem);
  --fs-cover:   min(clamp(3.5rem, 1rem + 9.5vw, 10rem), calc(100cqi / 6.2));
  --fs-chapter: min(clamp(4.5rem, 1rem + 13vw, 14rem), calc(100cqi / 4.3));

  --lh-label: 1.5;  --lh-body: 1.9;  --lh-voice: 1.6; --lh-lede: 1.6;
  --lh-h2: 1.25;    --lh-cover: 1.12; --lh-chapter: 1.05;

  --tr-label: 0.1em; --tr-body: 0; --tr-lede: 0;
  --tr-h2: 0; --tr-cover: 0; --tr-chapter: 0;

  --measure: 30em;  --measure-voice: 16em;
  --wght-display: 600; --wght-text: 400; --wght-lede: 400;
}
```
- `cqi` is measured against the headline's own container (`container-type: inline-size` on the cover text cell and on the chapter-word cell). This is what guarantees the six-glyph Chinese cover line and the four-glyph chapter word never wrap at any width; the divisors are glyph counts plus slack and are verified by the build check, not trusted.
- Weights (superseded 2026-11-28 with the faces): cover wght 300, h2 350, lede 350, body
  400, voice italic 400, labels 500 — all off one variable file per style, with no `opsz`
  because no shipped face has that axis. zh `--wght-display` is **400**, not the 600 this
  spec first set: that figure was for Noto *Serif* SC, and on monoline Noto Sans SC it made
  the Chinese cover a 14px stem against the English cover's 9px. See `dark-and-type.md`.
- Features: body `"pnum"`; labels, captions and prices `"tnum"`. Not `"onum"`, `"lnum"` or
  `"cv11"` — Plus Jakarta Sans has none of them, and a declaration naming a missing feature
  fails silently (trap 11).
- Labels are uppercase in Latin only.
- The scale has a deliberate hole between lede (30px max) and h2 at desktop (60px). Nothing is set in between.
- `text-wrap: balance` on headings and voice lines, `pretty` on body.
- Under `:lang(zh-Hans)`: `text-transform: none; font-style: normal; letter-spacing` only from the tokens above; `line-break: strict; overflow-wrap: anywhere; text-autospace: normal;` no typed spaces between Han and Latin; Latin names wrapped in `<span lang="en" class="nw">` with `white-space: nowrap`.

## 4. Spacing
4px base. `--s-1: 4px; --s-2: 8px; --s-3: 12px; --s-4: 16px; --s-5: 24px; --s-6: 32px; --s-7: 48px; --s-8: 72px; --s-9: 112px; --s-10: 168px;`
`--gap-section: clamp(96px, 18svh, 200px);` between sections. `--gap-rest: clamp(120px, 40svh, 420px);` above and below the near-empty page. Caption sits `--s-3` below its photograph. Legend rows are `--s-5` apart.

## 5. Grid
```css
.grid { display: grid; grid-template-columns: repeat(12, minmax(0,1fr));
  column-gap: var(--gutter); max-inline-size: 1600px; margin-inline: auto;
  padding-inline: var(--margin); }
--gutter: clamp(16px, 2vw, 32px);
--margin: clamp(20px, 5vw, 96px);
```
- Columns 1-2 are the margin column on every section at 900px and up: folios, section labels, Jake's notes.
- Below 900px: 4 columns, 16px gutter, 20px margin. Marginalia moves inline above its block as a label.
- Breakpoints: 600, 900, 1100, 1440. The press tree (pins, Lenis) needs `(min-width: 1100px) and (min-height: 700px) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)` and `html:not([data-motion="reduce"])`.
- Viewport units: `svh` for every section and pin size. Never `vh` or `dvh`.

## 6. Radii, hairlines, elevation
- Radius: `0` everywhere. One exception: the Portraits frame in the services morph reaches `50%`. Buttons and inputs are square.
- Hairlines: `1px solid var(--rule)`. Plate mark: 1px rule inset 24px (16px under 900px), no fill.
- Ground rule: 1px, full grid width.
- Crop ticks: 1px accent, 14px arms, 6px outside the corner.
- Proof circle: one stored hand-drawn SVG path, stroke 1.5px accent, `vector-effect: non-scaling-stroke`, normalised to a unit box and positioned over a cell by index.
- Figure strokes: outlines 1px, creases 0.75px, all `vector-effect: non-scaling-stroke`, at every size. Leader lines 1px `--rule-strong`. Terminal dots r=2.5 (r=3 under 900px).
- Elevation: none. No `box-shadow`, no `filter`, no blur, no glow anywhere on the page. Depth is expressed only by the mat (`--paper-deep` border of 6 percent of the frame width) and the plate mark.

## 7. Components
- Masthead: 56px, `position: sticky; top: 0`, background `var(--paper)`, bottom hairline. Left: "JJ Studio" in label style. Right: Enquire anchor, language anchor (`中文` / `EN`, sibling URL plus current hash), Motion toggle (`aria-pressed`). Takes its colours from `html[data-stock]`, which is set to `ink` while the Light section covers the masthead line; colour transition 0.3s, the only property that animates on it.
- Plate (photograph slot): `<figure class="plate" data-slot data-aspect="2/3|4/5|3/2|1/1">`, `<picture>` with AVIF then WebP from `assets/web/manifest.json`, explicit width and height, LQIP background, `object-position` from the slot's focal point. Caption below: label style, `Pl. 7` then title, then capture line (`85 mm · f/2`) in tabular figures. zh prints `图 7`.
- Voice note: `--font-voice`, `--fs-voice`, max `--measure-voice`, preceded by a 24px accent hairline. Only strings with `voice: "jake"` may use it.
- Label: `--font-label`, `--fs-label`, `--ink-faint`.
- Legend row: a `<button>`; numeral (voice face) in a 2em column, part name as label, one sentence in body. Active numeral in accent.
- Toggle button (As shot / Plate): label style, 44px min hit area, 1px rule border, `aria-pressed`.
- Link: ink, 1px accent underline offset 0.2em; hover thickens to 2px in 0.2s.

## 8. Content source and slot contract
One file, `content/site.json` (or YAML), keyed identically for `en` and `zh`. Every string: `{ en, zh, voice?: "jake"|"studio", approved?: boolean, fallback?: {en, zh} }`. A production build fails on any `voice: "jake"` string with `approved: false` that has no `fallback`; with a fallback it prints the neutral fallback in the label voice.
Every photo slot: `{ slug, aspect, focal: [x,y], safeCircle: boolean, capture: { focal, aperture, body? }, title, year?, provisional: boolean }`. A production build fails if any slot renders the unexposed placeholder.
