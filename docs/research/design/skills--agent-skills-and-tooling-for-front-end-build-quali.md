# Agent skills and tooling for front-end build quality (JJ Studio photo-heavy, animation-heavy bilingual static landing page)

> Research conducted 2026-11-27 to inform the JJ Studio landing page design.
> Group: **skills**

## Summary

The best-fit public skill is addyosmani/web-quality-skills. It has six skills: web-quality-audit, performance, core-web-vitals, accessibility, seo and best-practices. It installs for Claude Code with `npx skills add addyosmani/web-quality-skills` or as a plugin. Pair it with the official Chrome DevTools MCP server (performance traces, Lighthouse audits, console and network inspection) and the existing browser-driven tools for self-verification. For regression and accessibility gating, use Playwright `toHaveScreenshot` and `@axe-core/playwright`, with Lighthouse CI as the budget gate. For images, Astro's built-in Sharp pipeline or Eleventy Image both produce AVIF/WebP srcset. Use ThumbHash or a tiny inline LQIP for placeholders. The hero image must be eagerly loaded with `fetchpriority="high"`. I could not verify the Playwright-skill, AVIF-settings and Lighthouse CI details because the search budget ran out. Those items are marked unverified.

## Findings

- addyosmani/web-quality-skills (github.com/addyosmani/web-quality-skills) ships six skills: web-quality-audit (orchestrator), performance, core-web-vitals, accessibility (WCAG 2.2), seo and best-practices. Install options: `npx skills add addyosmani/web-quality-skills`, `/plugin marketplace add addyosmani/web-quality-skills`, or copy skills/* into ~/.claude/skills/. It also supports Codex and Gemini CLI.
- Thresholds in that repo: LCP <=2.5s good and >4.0s poor; INP <=200ms good and >500ms poor; CLS <=0.1 good and >0.25 poor, all at p75 for field data. Starting budgets it suggests: page weight <1.5MB, JS <300KB compressed, CSS <100KB, above-the-fold images <500KB, fonts <100KB. Lighthouse guardrails: Performance >=90, Accessibility 100 on automated checks, Best Practices >=95, SEO >=95.
- Its SKILL.md files are capped at 500 lines, with detail in references/. Directories list other CWV skills: tech-leads-club/agent-skills core-web-vitals, mksglu/skills web-perf (audits pages through Chrome DevTools MCP tools), rampstackco/claude-skills performance-optimization, and jgamaraalv/ts-dev-kit core-web-vitals. Third-party directories carry them, so read a skill before installing it.
- Chrome DevTools MCP (ChromeDevTools/chrome-devtools-mcp, run with `npx chrome-devtools-mcp@latest`) exposes performance_start_trace, performance_stop_trace and performance_analyze_insight. These give LCP, INP and CLS breakdowns with estimated savings. It also has a lighthouse_audit tool. Sources disagree on whether that tool includes the Performance category, so use traces for CWV. It needs Node 20.19 or later and Chrome stable.
- Chrome guidance says the LCP image should have fetchpriority="high" and should not have loading="lazy". A CSS background-image hero is invisible to the preload scanner and needs a `<link rel=preload as=image fetchpriority=high>` or should become an `<img>`. The Web Almanac figure cited by corewebvitals.io says 16% of pages still lazy-load their LCP image.
- Arjen Karel's State of Web Vitals field data (corewebvitals.io, Q1 to Nov 2026) found priority hints barely separate passing from failing sites. Pass rates were about 85-87% across variants. In practice, the fetchpriority hint is table stakes. Real LCP wins come from fewer bytes, an early-discoverable image and no JS gating of the hero.
- Astro and Eleventy Image both use Sharp. Astro `<Image>`/`<Picture>` take formats and widths, for example widths={[480,768,1200,1920]} with avif and webp, and emit srcset. @11ty/eleventy-img gives explicit control and generated three formats (AVIF, WebP, JPEG) at three widths, giving nine files per source. The astro-eleventy-img community package is explicitly unsupported. Remote images bypass Sharp unless allow-listed.
- Placeholders: ThumbHash (github.com/evanw/thumbhash) is the usual successor to BlurHash. It is about 25-35 bytes, supports alpha and has better colour. BlurHash has no alpha support and needs non-native decoding. A tiny WebP or inline LQIP is about 150-350 bytes and gives the best blur-up for photos. Sources advise always setting width/height plus a background colour so layout holds if the decoder fails.
- Visual regression: Playwright `expect(page).toHaveScreenshot()` retries until stable and stores baselines per platform. It produces expected, actual and diff images. Use `animations: 'disabled'`, mask dynamic content, run in Docker for consistent baselines, and update baselines deliberately with `--update-snapshots`. Argos (argos-ci.com) is a hosted review layer for Playwright screenshots in CI.
- Accessibility: `@axe-core/playwright` is Deque's official Playwright integration and injects into all frames. pa11y-ci batches URLs and exits non-zero over threshold, but if Playwright is already in use, direct axe is preferred. Lighthouse CI tracks the accessibility score and fails on regression via lhci assertions in lighthouserc.js. Automated tools catch only part of WCAG, so manual keyboard and screen-reader checks are still needed.
- Scroll-driven CSS (`animation-timeline: scroll()/view()`) is supported in Chrome and Edge 115 and Safari 26 per Chrome docs, and runs off the main thread. Firefox is still behind a flag or in preview, so the sources conflict. A GSAP ScrollTrigger fallback or a progressive-enhancement design is needed for Firefox. A Dec 2025 Chrome post said scroll-triggered animations were planned for Chrome 145 (not verified as shipped).

## Concrete techniques

- Install: `npx skills add addyosmani/web-quality-skills --skill core-web-vitals --agent claude-code`, repeated for performance, accessibility and web-quality-audit. This lands in .claude/skills.
- Hero image: `<img src=... fetchpriority="high" decoding="async">` inside `<picture>` with AVIF then WebP then JPEG sources, explicit width/height or aspect-ratio, and no loading="lazy". Every other image gets loading="lazy" decoding="async".
- Responsive srcset at 480/768/1200/1600/1920w with a correct `sizes` attribute. Cap the AVIF count on the first screen to protect the LCP budget. Decode in a worker only for the morph sequences.
- Placeholders: generate ThumbHash (about 30 bytes) per image at build time and store it in a data attribute. Paint it to a canvas or data-URI background and fade out on load. Keep a dominant-colour background-color as the no-JS fallback.
- Animation performance: animate only transform and opacity, use `will-change` sparingly, and use CSS `animation-timeline: view()` where supported with `@supports` plus GSAP ScrollTrigger as fallback. Use IntersectionObserver to pause off-screen work. Wrap all of it in `@media (prefers-reduced-motion: reduce)` with a static alternative. Set `font-display: swap` or optional with preloaded subsetted fonts, including a CJK subset for the Chinese version.
- CI: Lighthouse CI `lhci autorun` with assertions on largest-contentful-paint <=2500, cumulative-layout-shift <=0.1, total-blocking-time and resource-summary budgets, using mobile throttling. Add the Playwright suite for axe on EN and ZH pages, plus toHaveScreenshot at 375, 768 and 1440 widths with animations disabled. Treat the Lighthouse CI and viewport details as my own plan, not verified from a source.
- Self-verification loop: the agent builds, serves locally, then drives Chrome DevTools MCP or the Playwright/Browser tool to take mobile and desktop screenshots, read console errors, trace LCP, and diff EN versus ZH DOM (same key count in the i18n JSON files).

## Named examples

- addyosmani/web-quality-skills, https://github.com/addyosmani/web-quality-skills: the most complete CWV, accessibility, performance and SEO skill set for agents, with explicit thresholds and budgets.
- ChromeDevTools/chrome-devtools-mcp, https://github.com/ChromeDevTools/chrome-devtools-mcp: official Chrome MCP server for traces, CWV insights, Lighthouse audits and console/network inspection by an agent.
- evanw/thumbhash, https://github.com/evanw/thumbhash: compact image placeholder hash with alpha, better than BlurHash for new builds.
- 11ty Image plugin, https://www.11ty.dev/docs/plugins/image/: explicit multi-format, multi-width image generation with full markup control.
- Playwright visual comparisons docs, https://playwright.dev/docs/test-snapshots: authoritative reference for toHaveScreenshot options. Not fetched, cited from general knowledge.
- Argos CI, https://argos-ci.com/blog/playwright-visual-regression-testing-ci: guide to Playwright visual regression in CI.
- @axe-core/playwright, https://www.npmjs.com/package/@axe-core/playwright: Deque's official accessibility testing integration.
- Chrome developer guidance, https://developer.chrome.com/docs/performance/insights/lcp-discovery: authoritative LCP request-discovery guidance (fetchpriority, no lazy on LCP image).
- WebKit blog scroll-driven animations guide, https://webkit.org/blog/17101/a-guide-to-scroll-driven-animations-with-just-css/: Safari-side reference for animation-timeline.
- Core Web Vitals Explorer by corewebvitals.io, https://www.corewebvitals.io/state-of-cwv/explorer/metrics.lcp.hint/all: field data on what actually separates passing LCP.

## Recommendations for JJ Studio

- 1. Install addyosmani/web-quality-skills (core-web-vitals, performance, accessibility, web-quality-audit) for the build. It gives the agent concrete budgets and thresholds. Read the SKILL.md files first.
- 2. Use Chrome DevTools MCP as the main self-verification tool: trace the page on emulated mobile, read LCP/CLS/INP insights, and check console and network for 404s and oversized images. Keep the Browser pane or Playwright for screenshots at 375, 768 and 1440.
- 3. Build the image pipeline at build time with Sharp: AVIF and WebP with JPEG fallback, 5 widths, ThumbHash per image, explicit dimensions. The hero is eager with fetchpriority=high. With no framework, a small Node script using sharp is enough. If you use Astro or Eleventy, use their image tools.
- 4. Prioritise the animation budget: transform and opacity only, CSS scroll-driven animations with a GSAP ScrollTrigger fallback for Firefox, and a reduced-motion path. Test CLS under the morph sections.
- 5. Add Playwright axe tests on both the EN and ZH pages and a script that fails if the two i18n JSON files differ in keys. Add a lang attribute, hreflang links and a CJK font subset.
- 6. Add Lighthouse CI and Playwright screenshot baselines only after the design stabilises, so baselines are not churned. Set Performance >=90 and Accessibility 100 on mobile as the gate.
- 7. Ask for a follow-up search pass, because the budget ran out. It should cover Playwright MCP and playwright-cli skills, AVIF quality and effort settings, Lighthouse CI configuration details and Lenis.

## Pitfalls

- Lazy-loading the LCP image or hiding the hero behind a JS-driven reveal. This is the most common LCP failure on image-heavy sites.
- Using a CSS background-image for the hero, which the preload scanner cannot discover.
- Treating fetchpriority as a cure. Field data shows it barely changes pass rates, so byte weight matters more.
- Scroll animations that animate layout properties or run on the main thread cause jank and INP regressions. Smooth-scroll libraries can hurt accessibility and mobile feel, so keep native scroll where possible.
- Visual regression with animated pages gives false positives. Disable animations and mask dynamic content, and generate baselines in Docker, not on a Mac.
- Lighthouse audit scope is inconsistent across Chrome DevTools MCP write-ups. Do not assume lighthouse_audit covers performance.
- Third-party skill directories are unaffiliated and may carry stale or modified copies. Install from the source repo.
- Automated axe and Lighthouse scores catch only part of WCAG issues. Contrast on photo overlays and motion need manual checks.
- Firefox lacks default animation-timeline support in the sources found, and the Chrome 145 scroll-triggered animations claim was a forward-looking post. Verify before depending on either.
- Unverified here: AVIF quality settings, Playwright skills and Lighthouse CI configuration, because the search budget ran out.

## Sources

- https://github.com/addyosmani/web-quality-skills
- https://cdn.jsdelivr.net/gh/addyosmani/web-quality-skills@main/README.md
- https://skills.sh/mksglu/skills/web-perf
- https://claudeskills.info/skills/tech-leads-club/agent-skills/core-web-vitals/
- https://deepwiki.com/ChromeDevTools/chrome-devtools-mcp/4.5-performance-analysis-tools
- https://www.debugbear.com/blog/chrome-devtools-mcp-performance-debugging
- https://developer.chrome.com/docs/performance/insights/lcp-discovery
- https://developer.chrome.com/docs/modern-web-guidance/guides/performance/optimize-image-priority
- https://developer.chrome.com/docs/modern-web-guidance/guides/performance/optimize-preload-priority
- https://www.corewebvitals.io/pagespeed/optimize-images-for-core-web-vitals
- https://www.corewebvitals.io/state-of-cwv/explorer/metrics.lcp.hint/by-cls/desktop
- https://camoa.github.io/dev-guides/performance/web-performance/lcp-image-optimization/
- https://www.11ty.dev/docs/plugins/image
- https://github.com/evanw/thumbhash
- https://camoa.github.io/dev-guides/media/image-media-craft/placeholder-strategies
- https://argos-ci.com/blog/playwright-visual-regression-testing-ci
- https://www.browserstack.com/guide/playwright-snapshot-testing
- https://www.npmjs.com/@axe-core/playwright
- https://tessl.io/registry/testland/axe-a11y/files/references/pa11y.md
- https://developer.chrome.com/docs/css-ui/scroll-driven-animations
- https://webkit.org/blog/17101/a-guide-to-scroll-driven-animations-with-just-css/
- https://developer.chrome.com/blog/scroll-triggered-animations
