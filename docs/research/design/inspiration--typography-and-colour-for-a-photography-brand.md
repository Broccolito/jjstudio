# Typography and colour for a photography brand (Latin + Chinese)

> Research conducted 2026-11-27 to inform the JJ Studio landing page design.
> Group: **inspiration**

## Summary

Use a high-contrast serif for display, a neutral grotesque for UI and body, and a Chinese Song/Ming serif (Noto Serif SC or Source Han Serif) beside the Latin serif. Pair the Latin grotesque with a Chinese gothic (Noto Sans SC or HarmonyOS Sans SC), subset to about 70 KB WOFF2 slices. Everything recommended below as open-source (Instrument Serif, Fraunces, Inter, Noto, Source Han, LXGW WenKai) is OFL-licensed, so you can self-host and subset it freely. Satoshi and General Sans are free commercially under Fontshare's ITF licence, but I could not retrieve that licence text. Alibaba PuHuiTi's web-embedding terms are unconfirmed, so avoid it unless you read the official licence. For colour, use a near-black or warm off-white neutral with a very low-chroma accent, and drive both themes from CSS variables. Several licence points below rest on search snippets or my own knowledge, not on the licence texts, and I mark which.

## Findings

- Instrument Serif is OFL-1.1 (Fontsource lists it as such). It is a single-weight display serif with a roman and an italic, condensed and high-contrast. It is a good fit for large editorial headlines and the italic for accents. Source: https://fontsource.org/fonts/instrument-serif/about
- Fraunces is OFL-1.1 (Font Squirrel lists the licence) and is a variable 'old-style soft-serif' with opsz, wght, SOFT and WONK axes. This is from my own knowledge of the family and was not checked in these searches. The opsz axis is the useful one for a studio: at display sizes it gives sharper, higher-contrast forms. Source: https://www.fontsquirrel.com/license/fraunces
- Satoshi and General Sans are Fontshare (Indian Type Foundry) fonts under the ITF Free Font License. A secondary source says this covers personal and commercial use, with tighter rules on redistribution. I could not fetch the licence text itself, so read it at fontshare.com before shipping. Sources: https://madegooddesigns.com/fontshare/ and https://abduzeedo.com/node/89094
- Search results from template and font-pairing sites show two recurring patterns for portfolios: a high-contrast serif display with a neutral sans for captions and UI, or a single grotesk family at many sizes. Named pairings in those results include Instrument Serif with Outfit, Cormorant Garamond with Montserrat, and Playfair Display with Source Sans. These are guide and template claims, not evidence from live fashion-photography sites. Sources: https://www.jukeboxprint.com/fonts/font-pairing/editorial-font-pairing and https://lovable.dev/templates/websites/portfolio/serif-editorial-designer-portfolio
- LXGW WenKai is OFL-1.1 and free for commercial use. Subsetting or converting to WOFF/WOFF2 solely for web rendering is an explicit exception to the reserved-name rule (names 霞鹜, 落霞孤鹜, LXGW), provided you do not offer the result as a downloadable desktop font. It has three weights (Light, Regular, Medium). Its Regular is based on Klee One SemiBold. A Lite version drops Hangul and rare hanzi. It is a handwritten-style kai face, so it suits pull-quotes and a personal-voice note, not the whole page. Source: https://github.com/lxgw/LxgwWenKai
- Alibaba PuHuiTi's web licence is unconfirmed. A Taiwanese tutorial site says it is free for commercial use. Adobe Fonts' Alibaba foundry page implies self-hosting needs a separate licence from Alibaba. A font-metadata package lists it as 'Unknown' with commercial use not allowed, and the Arch package lists LicenseRef-custom. These sources conflict. Do not ship it until you have read the official terms. Sources: https://fonts.adobe.com/foundries/alibaba and https://aur.archlinux.org/packages/otf-alibaba-puhuiti
- HarmonyOS Sans is variable and described as free for commercial use, but under Huawei's own 'HarmonyOS Sans Fonts License Agreement', not OFL. Third-party webfont repackagings inherit that licence regardless of what their repo declares (one split SC build is tagged MIT). I could not retrieve the licence conditions. Sources: https://github.com/openharmony/resources and https://github.com/sunsetmkt/harmonyos_sans_sc_webfont_splitted via https://awesome.ecosyste.ms/projects/github.com%2Fsunsetmkt%2Fharmonyos_sans_sc_webfont_splitted
- Source Han Sans/Serif (Adobe) offers variable OTF/TTF/WOFF2 downloads and a 'Subset OTF' option. The repo links a LICENSE.txt, but I could not read it. Both Source Han and Noto CJK are, to my knowledge, OFL-1.1; I did not verify that here. Source: https://github.com/adobe-fonts/source-han-serif
- Chinese font size is the central constraint. A full CJK font is 5-10 MB per file. One blog reports Source Han Serif Regular at 23.6 MB as OTF and 15.6 MB as WOFF2 uncut, and still 10.9 MB after keeping only ASCII, CJK ideographs and CJK punctuation. Slice to about 70 KB WOFF2 chunks with unicode-range. WOFF2 is about 30% smaller than WOFF. Sources: https://chinese-font.netlify.app/en/post/performace_turbo and https://www.besthub.dev/articles/how-to-shrink-gigantic-web-fonts-to-kilobytes-subsetting-woff2-tricks-a2382a317f68
- cn-font-split is Apache-2.0, with a Rust core that runs through Node FFI or WASM. It needs Node 22 or later, and v8.0 is a breaking release (BLAKE3 fingerprints). The CLI is `cn-font-split -i font.ttf -o dist`, the default chunkSize is 70 KB, and it supports variable fonts and emits @font-face CSS. Source: https://github.com/KonghaYao/cn-font-split
- Do not preload the Chinese CSS: the Chinese Web Font Project guidance says preload bypasses unicode-range and breaks on-demand loading. Use preconnect to the CDN origin, HTTP/2 or HTTP/3, long immutable caching for hashed slice folders and a short cache for the CSS index. Source: https://chinese-font.netlify.app/en/post/performace_turbo
- To stop layout shift when the Chinese font swaps in, define a local fallback face with metric overrides. The Chinese Web Font Project gives example values of ascent-override 92.3432%, descent-override 24.2222% and line-gap-override 0%. Those are one font's numbers, so measure your own fallback. Source: https://chinese-font.netlify.app/en/post/performace_turbo
- For a landing page with fixed copy, the cheapest option is to subset to only the characters your page uses. The same guide recommends vite-plugin-font (scanFiles and ?subsets) for marketing pages. If all text is externalised into a single JSON per language, you can build the Chinese subset from that file. Source: https://chinese-font.netlify.app/en/post/performace_turbo
- Google Fonts already slices CJK by unicode-range when you use its CSS API, per web.dev, so Noto Serif SC and Noto Sans SC via Google need no extra work. I could not confirm per-slice sizes. Self-hosting needs your own slicing. Source: https://web.dev/articles/reduce-webfont-size

## Concrete techniques

- Display: Instrument Serif (Latin) with Noto Serif SC or Source Han Serif SC at weight 500-600 for Chinese headings. Body and UI: Inter, Satoshi or General Sans with Noto Sans SC at 400/500. Name them as one stack: font-family: 'Instrument Serif','Noto Serif SC', serif.
- Fluid scale (my suggestion, a roughly 1.25-1.33 ratio, not taken from a source): --step-0: clamp(1rem, .96rem + .2vw, 1.125rem); --step-1: clamp(1.25rem, 1.15rem + .5vw, 1.5rem); --step-3: clamp(2rem, 1.5rem + 2.5vw, 3.25rem); --step-5: clamp(3rem, 1.8rem + 6vw, 7rem); --step-6 hero: clamp(4rem, 2rem + 10vw, 11rem).
- Display letter-spacing and leading (suggested starting values): Latin display at -0.02em to -0.04em with line-height 0.92-1.0; Latin uppercase labels at +0.08em to +0.14em; Chinese display at 0 to +0.02em with line-height 1.15-1.3. Chinese body line-height 1.7-1.85 with no negative tracking. Add font-optical-sizing:auto if the face has an opsz axis, text-wrap:balance for headings and text-wrap:pretty for body.
- Per-language typography with :lang(zh) or [lang=zh] selectors, swapping the font stack, line-height, tracking and italics (Chinese has no true italic, so drop the italic accents and use weight or colour).
- Slicing: cn-font-split -i NotoSerifSC-VF.ttf -o dist/fonts/noto-serif-sc, with chunkSize 70*1024. Alternatively, build one subset from your own copy JSON for the landing page. Use font-display:swap with metric-override fallback faces.
- Colour system (my suggested values, not sourced). Dark: bg #0B0B0C, surface #141416, text #ECE8E1, muted #8E8A83, hairline rgba(236,232,225,.12). Light: bg #F4F1EB, surface #EAE6DE, text #15140F, muted #6B675F, hairline rgba(21,20,15,.14). Accent used once or twice per view: warm amber #C8A46B or a muted brick #B5523B. Define tokens on :root and redefine under prefers-color-scheme and a data-theme override.
- Keep neutrals slightly warm (a few points of red or yellow) and low-chroma so skin tones and colour casts in the photographs stay the loudest colour. Never put a saturated colour behind an image, and keep image mats neutral.
- Check contrast: text on bg at 7:1 or above for body, muted text at 4.5:1 or above. Use the accent for one link underline, one hover state or one numeral, not for fills.

## Named examples

- Instrument Serif (https://fontsource.org/fonts/instrument-serif/about): OFL, a condensed high-contrast display serif in roman and italic that suits large editorial headlines.
- Fraunces (https://www.fontsquirrel.com/fonts/fraunces): OFL variable serif with an optical-size axis for sharper display cuts.
- Fontshare (https://www.fontshare.com): free Satoshi and General Sans under the ITF Free Font License, as a neutral grotesque for body and UI.
- cn-font-split (https://github.com/KonghaYao/cn-font-split): Apache-2.0 Rust CJK slicer that outputs unicode-range WOFF2 chunks with CSS.
- LXGW WenKai (https://github.com/lxgw/LxgwWenKai): OFL kai face with an explicit web-subsetting exception, for a human handwritten voice.
- Chinese Web Font Project (https://chinese-font.netlify.app/en/post/performace_turbo): practical CJK web-font performance guidance.
- Source Han Serif (https://github.com/adobe-fonts/source-han-serif): variable and subset OTF/WOFF2 downloads.

## Recommendations for JJ Studio

- Adopt Instrument Serif for Latin display and Noto Serif SC (500-600) for Chinese display. Both are OFL and self-hostable. Add Fraunces only if you need an opsz-driven second voice.
- Use Inter (OFL) or General Sans for body and UI, with Noto Sans SC for Chinese body. Treat Satoshi and General Sans as acceptable only after you read the ITF licence on fontshare.com.
- Skip Alibaba PuHuiTi. Its web licence is unconfirmed and the sources conflict. Treat HarmonyOS Sans SC as a conditional option, since it has its own licence you must read first.
- Use LXGW WenKai sparingly (a signature line, a pull-quote, a handwritten caption) to convey Jake's personal voice. Subset it to the characters of those lines.
- Build the Chinese subsets from the externalised i18n JSON so the two languages cannot drift, and for any longer copy slice with cn-font-split at about 70 KB and unicode-range.
- Default to a near-black dark presentation with a warm off-white light variant behind a toggle. Use one muted accent. Prefer a neutral that is warm but low-chroma so the photographs carry the colour.
- If paying for a font, spend it on one Latin display face. I did not research paid foundries in this pass (candidates are for you to evaluate separately), so no specific paid recommendation is made here.

## Pitfalls

- Preloading the Chinese font CSS defeats unicode-range and downloads far more than needed.
- Shipping a full CJK font uncut: 5-24 MB depending on format and font, which would wreck load time.
- Assuming 'free to download' means 'free to self-host on the web': PuHuiTi and HarmonyOS Sans have custom licences, and Satoshi and General Sans have ITF terms I could not read.
- Using italics or negative letter-spacing on Chinese text: Chinese has no true italic, and tight tracking harms legibility.
- Layout shift from the Chinese font swap if you skip metric-override fallbacks.
- Reserved-name rules: do not rename and redistribute a modified LXGW WenKai under 'LXGW' or 霞鹜, and do not offer subset files as desktop downloads.
- Saturated or tinted backgrounds that fight skin tones and colour grading in the photographs.
- Several claims here (OFL on Noto and Source Han, Fraunces axes, all numeric type and colour values) come from my own knowledge or suggestion, not the fetched pages, so verify before final use.

## Sources

- https://fontsource.org/fonts/instrument-serif/about
- https://www.fontsquirrel.com/license/fraunces
- https://madegooddesigns.com/fontshare/
- https://abduzeedo.com/node/89094
- https://www.jukeboxprint.com/fonts/font-pairing/editorial-font-pairing
- https://lovable.dev/templates/websites/portfolio/serif-editorial-designer-portfolio
- https://github.com/lxgw/LxgwWenKai
- https://github.com/KonghaYao/cn-font-split
- https://chinese-font.netlify.app/en/post/performace_turbo
- https://web.dev/articles/reduce-webfont-size
- https://www.besthub.dev/articles/how-to-shrink-gigantic-web-fonts-to-kilobytes-subsetting-woff2-tricks-a2382a317f68
- https://github.com/adobe-fonts/source-han-serif
- https://github.com/openharmony/resources
- https://fonts.adobe.com/foundries/alibaba
- https://aur.archlinux.org/packages/otf-alibaba-puhuiti
- https://awesome.ecosyste.ms/projects/github.com%2Fsunsetmkt%2Fharmonyos_sans_sc_webfont_splitted
