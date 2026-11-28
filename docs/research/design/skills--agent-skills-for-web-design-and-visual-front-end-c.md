# Agent skills (SKILL.md) for web design and visual front-end craft, ranked for the JJ Studio photography landing page

> Research conducted 2026-11-27 to inform the JJ Studio landing page design.
> Group: **skills**

## Summary

The strongest fit is a small stack, not one skill. Use wheresryan22/anatomy for the isometric exploded view, greensock/gsap-skills (especially gsap-scrolltrigger, gsap-timeline, gsap-performance) for the scroll-driven morphing between services, and Anthropic's frontend-design skill plus pbakaus/impeccable (critique, typeset, animate, polish, audit) to set taste and review the result. Leonxlnx/taste-skill is popular, but its MOTION and VARIANCE dials and its GSAP push risk the gimmicky look the brief rules out, so run it with those dials turned down. Emil Kowalski's skills are a good motion-quality check. No skill covers photography portfolios, raster image optimisation (AVIF/WebP/srcset), or CSS scroll-driven animation specifically. The web search budget ran out before I could check those gaps or the Three.js skills' star counts. Star counts come from GitHub pages or third-party aggregators and are not all from the same date. Treat them as approximate.

## Findings

- wheresryan22/anatomy: 29.6k stars, 2.5k forks, MIT, 153 commits, 55 open PRs. It builds interactive isometric SVG illustrations of machines and systems, with optional WebGL shaders and a beta 3D mode. It outputs standalone HTML, SVG, or React components, and ships a drawing kit (camera, solids, pipes), eight example figures, headless-Chrome screenshot and line-check scripts, and evals. Install with `npx skills add wheresryan22/anatomy -g`, then run `/anatomy <description>`. It needs Node 20.10+. The README says it is not a charting library and does not cover people or maps. Equipment (cameras, strobes, softboxes) is machine-like, so it fits the exploded view well.
- greensock/gsap-skills (official GSAP authors): 19.2k stars, MIT, 24 commits, 8 skills: gsap-core, gsap-timeline, gsap-scrolltrigger, gsap-plugins, gsap-utils, gsap-react, gsap-performance, gsap-frameworks. gsap-scrolltrigger covers scrub, pinning, markers, timeline integration, and refresh/cleanup. Install with `/plugin marketplace add greensock/gsap-skills` or `npx skills add https://github.com/greensock/gsap-skills`. As the vendor's own repo, it is the safest source of current GSAP API usage.
- anthropics/claude-plugins-official frontend-design skill (also in anthropics/skills): the canonical Claude design skill. Its guidance is concrete. Use one typeface family, or two clearly distinct ones, with a deliberate type scale. Keep lines under about 80 characters. Define a 4-6 colour named-hex palette. Avoid the cream-and-terracotta (#D97757) and near-black-plus-acid-accent palettes, and avoid tinted near-blacks like #0B0B0B. Prefer one orchestrated motion moment over fade-slide-up on every section. Respect prefers-reduced-motion. Avoid accenting one word in a headline and all-caps labels. This matches the brief's call for taste without gimmicks.
- pbakaus/impeccable: about 118k stars per GitHub (one directory says about 86k), Apache-2.0, 3,967 commits, no tagged releases. It builds on Anthropic's frontend-design skill and has 24 commands. Steer: bolder, quieter, distill, colorize, typeset, layout, animate, delight, overdrive. Review: critique (scored UX review) and audit. Finish: polish, harden, adapt, optimize. It also has live, shape, init and document. It is the best candidate for the design-critique and refinement loop. Install with `npx impeccable install` then `/impeccable init`. One aggregator's static scan flagged a medium-severity item: a file that tells the agent to skip permission prompts. Review it before installing.
- Leonxlnx/taste-skill: about 79.8k stars per a search summary. The default skill, design-taste-frontend, is a v2 rewrite marked experimental. It tunes VARIANCE, MOTION and DENSITY dials and reads the brief to infer a design language. Variants include gpt-taste (higher layout variance, stronger GSAP direction) and stitch-design-taste. Tessl reviews rated depth and workflow highly but noted the SKILL.md is about 1,200 lines and the anti-slop wording is jargon. A Snyk scan found no issues. Use with the dials low, since high variance and motion push toward the avant-garde look the brief rejects.
- emilkowalski/skills: a set of motion skills (animate, review-animations, improve-animations, find-animation-opportunities, animation-vocabulary) plus emil-design-eng. Mirror sites report: ease-out for entering and exiting elements, ease-in-out for on-screen movement, no ease-in for UI; transform and opacity only because they skip layout and paint; CSS for predetermined motion and JS for interruptible motion; roughly 100-160ms for button feedback. I could not read the GitHub page. Mirror values may differ from the original, so check the repo.
- nextlevelbuilder/ui-ux-pro-max-skill: very large (140k stars per Enterprise DNA, updated 2026-10-26; 91.4k at 2026-06-14 per Star History), MIT. It is a searchable database of 67 UI styles, palettes, typography pairings and UX rules for SaaS and app UIs. The listed styles (glassmorphism, neumorphism, brutalism, claymorphism) are mostly product-UI trends, so it is a weak fit for an editorial photography site. Treat the star count with caution, since one aggregator shows about 10.9k.
- bergside/awesome-design-skills: 3.8k stars, 49 commits, 67 design skills. Each folder has a SKILL.md (tokens, typography, colour, spacing, WCAG 2.2 AA, do/don't rules) and a DESIGN.md for humans. The page names no photography, portfolio or luxury style, and 'editorial' is the closest. It is useful as a template for writing the project's own DESIGN.md, not as a ready-made look.
- Three.js and WebGL skills are fragmented and low-star. Candidates are cloudai-x/threejs-skills (including a threejs-shaders skill), popey/claude-code-skills (threejs-shaders), dgreenheck/webgpu-claude-skill (WebGPU and TSL, not classic WebGL), samhvw8/dot-claude 3d-graphics (about 10 stars per skills.sh) and mrgoonie/claudekit-skills. I found no star counts for the first three. Only worth using if a shader-based image-morph transition is chosen.
- SVG animation skills are small: iart-ai/web-animation-skills (14 stars, draw-on, path morph, motion path), dvy1987/agent-loom svg-creation (added 2026-09-11, SMIL for img-embedded SVG), EpicenterHQ svg-animations (SMIL and CSS keyframes), SVG Animation Builder (13 stars, GSAP). Marginal next to anatomy and gsap-skills.
- travisvn/awesome-claude-skills lists Anthropic's official skills: frontend-design, web-artifacts-builder (React/Tailwind/shadcn), canvas-design (png/pdf art), algorithmic-art (p5.js), brand-guidelines, plus community items such as zarazhangrui/frontend-slides and alonw0/web-asset-generator. It is a good index but adds nothing beyond the entries above for this project.
- rohitg00/awesome-claude-design (1.3k stars) catalogues DESIGN.md prompts by aesthetic family. For a photographer's site its references are Criterion, A24, Letterboxd and Pitchfork (editorial and cinematic), plus a Cinematic Dark family. It lists no photography-portfolio or WebGL skill. Useful only for mood references.
- Not found: no skill for raster image optimisation (AVIF/WebP/srcset), none for CSS scroll-driven animation or the View Transitions API, none for bilingual/i18n design, and none specific to photography portfolios. The search budget was used up before I could check for these further.

## Concrete techniques

- Install the stack: `npx skills add wheresryan22/anatomy -g`; `/plugin marketplace add greensock/gsap-skills`; `npx impeccable install` followed by `/impeccable init`; and the Anthropic frontend-design plugin.
- Exploded view: invoke `/anatomy` with the full equipment list (R5 and R6 II bodies, RF f/2.8 zooms, 85mm prime, 3 speedlights, 3 strobes, 3 softboxes, 2 LEDs, tripods, Lightroom, retoucher, a6300 kit). Use its output as inline SVG, and scrub the explosion (translate each part along an isometric axis) with a GSAP ScrollTrigger timeline using `scrub: true` and `pin: true`.
- Service morphing: use one pinned ScrollTrigger timeline per transition (graduation to wedding to headshot), animating `clip-path`, `transform` and `opacity` only. Follow gsap-performance and Emil Kowalski's rule of staying on compositor-only properties.
- Apply the frontend-design rules: two distinct typefaces at most, lines of 80 characters or fewer, a named 4-6 hex palette, no tinted #0B0B0B near-black, one orchestrated hero motion, and a `prefers-reduced-motion` fallback.
- Run `/impeccable critique`, `/impeccable typeset`, `/impeccable audit` and `/impeccable polish` as the review loop after each build pass. Use `/impeccable quieter` or `distill` if the page drifts toward gimmicky.
- Use the anatomy `scripts/` headless-Chrome screenshot and line-check tools as a visual regression step for the SVG.
- For bilingual output, keep all copy in one JSON dictionary keyed by language and let a small script verify that the zh and en key sets match. No skill covers this, so write it by hand.

## Named examples

- wheresryan22/anatomy, https://github.com/wheresryan22/anatomy : 29.6k stars; builds working isometric SVG objects with a drawing kit and verification scripts. Best match for the exploded view.
- greensock/gsap-skills, https://github.com/greensock/gsap-skills : official GSAP skills with 8 modules; best match for scroll-driven animation.
- anthropics frontend-design, https://github.com/anthropics/claude-plugins-official/blob/main/plugins/frontend-design/skills/frontend-design/SKILL.md : concrete typography, motion and colour rules that guard against generic output.
- pbakaus/impeccable, https://github.com/pbakaus/impeccable : 24 commands for steering, critique, audit and polish; the review loop.
- Leonxlnx/taste-skill, https://github.com/leonxlnx/taste-skill : anti-slop skill with VARIANCE, MOTION and DENSITY dials; use with the dials low.
- emilkowalski/skills, https://github.com/emilkowalski/skills : motion and animation review skills with easing and timing rules.
- nextlevelbuilder/ui-ux-pro-max-skill, https://github.com/nextlevelbuilder/ui-ux-pro-max-skill : very high stars, but oriented to SaaS and product-UI styles.
- bergside/awesome-design-skills, https://github.com/bergside/awesome-design-skills : 67 paired SKILL.md and DESIGN.md files; template for a project DESIGN.md.
- rohitg00/awesome-claude-design, https://github.com/rohitg00/awesome-claude-design : DESIGN.md prompts by aesthetic family; Criterion, A24 and Letterboxd are the nearest references.
- travisvn/awesome-claude-skills, https://github.com/travisvn/awesome-claude-skills : index of official and community skills.
- cloudai-x/threejs-skills, https://github.com/cloudai-x/threejs-skills : Three.js skill collection including shaders.
- iart-ai/web-animation-skills, https://github.com/iart-ai/web-animation-skills : SVG animation skills (14 stars).

## Recommendations for JJ Studio

- 1. Install wheresryan22/anatomy for the exploded studio and equipment breakdown. It is the only mature skill that does isometric technical illustration, and the equipment list suits it.
- 2. Install greensock/gsap-skills and build all scroll-driven morphing on GSAP ScrollTrigger and timelines. It is the official, maintained source for that API.
- 3. Load Anthropic's frontend-design skill as the baseline taste rules: restrained palette, at most two typefaces, one orchestrated motion moment, reduced-motion support.
- 4. Install pbakaus/impeccable and use critique, typeset, audit and polish as the review loop, and `quieter` or `distill` if the page gets showy. Inspect its install hook first.
- 5. Use Emil Kowalski's motion skills as a motion-quality gate: compositor-only properties, ease-out defaults, and short durations for interactive feedback. Verify against the repo rather than mirrors.
- 6. Use taste-skill only with MOTION and VARIANCE set low, or skip it. Its experimental v2 and gimmick-prone defaults conflict with the brief.
- 7. Skip ui-ux-pro-max and the generic design-system collections for the look. Borrow bergside's SKILL.md plus DESIGN.md structure to write a project DESIGN.md for JJ Studio (palette, type scale, motion rules, zh/en rules).
- 8. Add a Three.js skill (cloudai-x/threejs-skills) only if a WebGL shader image morph is chosen. A GSAP clip-path and crossfade morph is safer.
- 9. Handle image optimisation, scroll-driven CSS, and bilingual text yourself, since no skill covers them: use sharp or squoosh for AVIF/WebP with srcset, and a single i18n JSON with a key-parity check.

## Pitfalls

- Star counts conflict between sources (ui-ux-pro-max shows 140k, 91k and 10.9k; impeccable 118k versus 86k). None are from the same date, so do not treat them as a quality signal.
- anatomy is limited to machines. Its 3D mode is beta, it has 55 open PRs, and it needs headless Chrome for its checks. It will not draw people.
- taste-skill v2 is experimental, its SKILL.md is about 1,200 lines (context cost), and its high-variance and GSAP-heavy settings push toward the avant-garde look the brief rejects.
- ui-ux-pro-max and the 67-style collections favour SaaS trends (glassmorphism, neumorphism, brutalism), which fit a photographer's site badly.
- Third-party mirrors (Tessl, skills.sh, claudeskills.info, mcpservers.org) often host rewrites of skills. Install from the original GitHub repo and read the SKILL.md before running it. One aggregator's scan flagged impeccable for a file instructing the agent to skip permission prompts.
- Emil Kowalski's specific timing values came from mirrors, not the repo, and may be paraphrased.
- The web search budget ran out before I could check CSS scroll-driven animation, View Transitions, Lenis or Motion skills, or raster image optimisation. Those gaps are unverified, not confirmed absent.
- GitHub pages did not show last-commit dates through the fetch tool, so recency is inferred only from aggregator timestamps (for example Enterprise DNA, 2026-10-26).

## Sources

- https://github.com/wheresryan22/anatomy
- https://github.com/greensock/gsap-skills
- https://github.com/anthropics/claude-plugins-official/blob/main/plugins/frontend-design/skills/frontend-design/SKILL.md
- https://github.com/pbakaus/impeccable
- https://github.com/leonxlnx/taste-skill
- https://github.com/emilkowalski/skills
- https://github.com/nextlevelbuilder/ui-ux-pro-max-skill
- https://github.com/bergside/awesome-design-skills
- https://github.com/rohitg00/awesome-claude-design
- https://github.com/travisvn/awesome-claude-skills
- https://github.com/cloudai-x/threejs-skills
- https://github.com/iart-ai/web-animation-skills
- https://github.com/dgreenheck/webgpu-claude-skill
- https://tessl.io/registry/skills/github/Leonxlnx/taste-skill
- https://enterprisedna.co/directories/skills/ui-ux-pro-max
- https://www.star-history.com/nextlevelbuilder/ui-ux-pro-max-skill
- https://tessl.io/registry/skills/github/pbakaus/impeccable
- https://agenticskills.io/skills/emil-design-eng
- https://www.skillsdirectory.com/skills/dvy1987-svg-creation
- https://github.com/composio-community/awesome-claude-plugins/blob/master/frontend-design/skills/frontend-design/SKILL.md
