# Camera-to-photograph pipeline as a scroll-driven narrative spine for JJ Studio

> Research conducted 2026-11-27 to inform the build of the JJ Studio landing page.

## Summary

Ten-stage spine (light, modifier, subject, lens, shutter, sensor, raw, cull and develop, grade and retouch, deliver), each with one verified physical fact and one visual idea. Sources confirm the core facts. These are the Bayer 2:1 green ratio, about 4% reflection per uncoated air-glass surface, physical aperture diameter driving depth of field, inverse-square falloff, flash sync limits, 14-bit vs 8-bit level counts, frequency separation, and dual-illuminant colour profiles. Searches returned no sourced figure for DR in stops of a named sensor, per-surface coating reflectance, or exact phone crop factors. Those entries below are flagged as unverified, or as my own arithmetic from the searched principles.

## Findings

- STAGE 1 LIGHT SOURCE: Strobe is daylight-balanced at about 5600K; golden-hour sun is roughly 3000-4000K (about 3500K), a gap near 2000K. Flash duration is far shorter than the shutter: Westcott FJ400 reaches 1/7000 s at t0.1 and 1/19000 at t0.5, and lower power gives shorter flash. So the strobe, not the shutter, freezes the moment. Sources: Westcott, PetaPixel, Kent Faith, B&H.
- STAGE 1 NOTE: duration depends on the measurement. Few makers publish t0.1, which is the honest figure. A t0.5 of 1/2000 s or faster is adequate for most portraiture (DIYPhotography, PetaPixel).
- STAGE 2 MODIFIER: A bare strobe head is effectively a point source with hard, fast falloff. Softness depends on the apparent size of the light from the subject's position, not its absolute size. Larger source or closer placement means softer shadows (Lensrentals, Westcott). Inverse square law: double the distance and intensity falls to a quarter. Caveat: the law assumes a point source, and for a large softbox it only behaves classically at roughly 5x the softbox width (PetaPixel, single-source rule of thumb). Also, moving the light closer raises falloff and contrast.
- STAGE 3 SUBJECT: Falloff across a face is a distance-ratio effect. A light 1 m away vs 2 m away is a 4:1 difference between the near and far cheek, versus a gentle gradient at larger distance. This ties stages 1 and 2 to shaping the face (Westcott, PetaPixel).
- STAGE 4 LENS: Depth of field tracks physical aperture diameter, so an 85mm f/1.2 has an opening of about 71 mm (85/1.2, my arithmetic). Uncoated glass reflects about 4% of light per surface, and a lens of 5-10 elements would pass only around half the light without coatings (Canon Science Lab). Canon ASC puts silicon dioxide plus air in a layer with very low refractive index, and Nikon Nano Crystal Coat and Meso Amorphous Coat serve the same goal. Single-layer theoretical ideal is about 0.05% reflection (Canon), but that is not a spec for any named coating.
- STAGE 4 PHONE VS PRO: A phone f/1.5 maps to about f/5.2 in full-frame depth-of-field terms at a roughly 3.5x crop factor (MacRumors forum estimate, Fstoppers: f/1.48 maps to f/5.2, f/1.8 to f/6.3, f/2.8 to f/9.8, f/4 to f/14). Matching 85mm f/1.2 depth of field on a 3.5x phone would need roughly f/0.34, which is physically impossible (my arithmetic from the same principle). Crop factors for phones vary by device and range up to about 6, so treat all of these as approximate.
- STAGE 5 SHUTTER: Focal-plane shutters sync flash only at about 1/200 to 1/250 s because the sensor must be fully uncovered. Beyond that, high-speed sync pulses the flash and cuts effective power, so you need more light closer (DPReview, Fstoppers). Leaf shutters in the lens sync at every speed; many Hasselblad XCD lenses reach 1/2000 s, others quote up to 1/1600. Tradeoff: every lens is bigger and costlier.
- STAGE 6 SENSOR: The Bayer filter (1976) is RGGB, with two green photosites to one red and one blue. Green carries about twice the luminance information of red plus blue combined. Each photosite records one colour, so about two thirds of the colour data is missing and is rebuilt by demosaicing (Wikipedia, MIT comp-photo book, RED). Full well capacity is the photosite's electron limit, which sets the upper dynamic range limit. Photon shot noise equals the square root of the electron count, so a larger well gives a higher signal-to-noise ratio. Typical examples: about 27,000 to over 40,000 electrons (CCD examples, not specific to modern full-frame).
- STAGE 6 FULL-FRAME VS PHONE: A full-frame sensor is 36 x 24 mm. The Sony A7R V is a 61 MP backside-illuminated Exmor R sensor of 35.7 x 23.8 mm (Sony, Imaging Resource). Backside illumination moves wiring behind the photodiode, giving more light-facing area. Phones compensate with multi-frame burst stacking and computational denoise and HDR (Mobile Computational Photography survey, Google Store): the pro sensor gathers the light in a single exposure, the phone synthesises it.
- STAGE 7 RAW: A 14-bit file holds 2^14 = 16,384 levels per channel versus 256 for 8-bit JPEG. Gamma encoding leaves only about 47 levels in the bottom two stops of an 8-bit file (Luminous Landscape). Bit depth is not dynamic range: sensor noise, not bit depth, usually limits real DR, and one test found no visible difference between 12-bit and 14-bit on a typical scene (Photography Life). Sources disagree on stops for 8-bit JPEG (6-7 practical, 17.6 theoretical per RawPedia). No sourced DR-in-stops figure was found for a named sensor. photonstophotos.net is the right place to look it up.
- STAGE 8 CULL AND DEVELOP: No stage-specific sources were searched. Supported by the general searches: raw must be processed down to an 8-bit display, which is where tone and colour decisions happen (Luminous Landscape). Use as a narrative beat but verify specific cull-rate numbers with Jake before stating any.
- STAGE 9 COLOUR: X-Rite ColorChecker Passport builds DNG camera profiles. A dual-illuminant profile blends two lighting conditions, and a custom single-illuminant profile is advised for distinctive light (X-Rite). Camera white-balance presets are not accurately matched to most strobes, and '5600K' can be 300-400K off between cameras (Canon community, Kasson blog on strobe profiles). Shooting a target under each light is how colour stays consistent across a whole gallery.
- STAGE 9 RETOUCH: Frequency separation splits an image into a low-frequency layer (colour and tone) and a high-frequency layer (pores, fine detail). Edit tone on the low layer and texture stays untouched. Dodge and burn on the low layer, dodging high points (cheekbones, nose bridge) and burning hollows, shapes the face without erasing skin (PetaPixel, Digital Camera World, Adobe). Pitfalls: cloning on the wrong layer re-imports texture, and one source calls the technique one to use cautiously. Restraint is the signal of taste.
- STAGE 10 DELIVERY: Not researched. Suggested honest framing: export to sRGB JPEG for web and larger gamut for print. Confirm Jake's actual delivery format before stating it.

## Concrete techniques

- Stage 1-3 visual: interactive light-source slider driving a CSS or canvas radial gradient. Bare strobe is a tiny hard-edged source, softbox is a large one, shadow edge blur is proportional to source size, with a distance slider showing 1/d^2 falloff (e.g. 1 m vs 2 m gives 4:1).
- Stage 4 visual: SVG ray diagram, scroll-scrubbed with GSAP ScrollTrigger (cdnjs). A circle of diameter focal/f-number sets the aperture. Animate f/1.2 to f/5.2 and show bokeh disc size changing on a background image via CSS filter: blur() with the radius mapped to the physical aperture diameter.
- Stage 4 visual: element-count counter. Each glass surface passes about 96% of light, so 20 surfaces uncoated gives 0.96^20 = about 44% (my arithmetic from the 4% fact). Animate transmission falling as surfaces are added, then jump with coatings.
- Stage 6 visual: canvas grid of RGGB tiles, 2 green to 1 red to 1 blue, then animate demosaic interpolation to full colour. Slider for bit depth: posterise a gradient at 8-bit (256) vs 14-bit (16,384) using a canvas or SVG feComponentTransfer discrete table to show banding in shadows.
- Stage 5 visual: focal-plane slit animation. Two curtains with a gap across the sensor rectangle, and the flash pulse firing only when fully open (about 1/200 s).
- Stage 9 visual: before/after drag-compare with a CSS clip-path slider; for retouching, split photo into two layers using mix-blend-mode and show low-frequency and high-frequency layers toggled separately.
- Layout: pinned scroll sections with position: sticky and IntersectionObserver or ScrollTrigger scrub, one stage per viewport, with the stat as the headline number (4%, 71 mm, 16,384, 1/7000 s, 2:1).

## Named examples

- Westcott FJ400 freeze-mode explainer: https://www.fjwestcott.com/blogs/lighting-tips/freezing-motion-with-precision-fj400-freeze-explained
- Westcott inverse square law: https://help.fjwestcott.com/en-US/what-is-the-inverse-square-law-2219558
- PetaPixel light falloff guide: https://petapixel.com/2020/10/16/lighting-101-everything-you-need-to-know-about-light-fall-off/
- Canon Science Lab on lens coatings: https://global.canon/en/technology/s_labo/light/003/03.html
- Canon ASC: https://asia.canon/en/campaign/rf-lens-world/the-advantages-of-rf-lenses/asc
- Nikon Nano Crystal Coat: https://www.nikon.com/about/technology/stories/2002_nanocrystalcoat/
- Bayer filter: https://en.wikipedia.org/wiki/Bayer_filter
- MIT demosaicking chapter: https://people.csail.mit.edu/fredo/comp-photo-book/03-basic-image-processing-and-isp-12-demosaicking.html
- Photons to Photos (for sensor DR data): https://photonstophotos.net
- X-Rite dual-illuminant DNG profiles: https://xrite.com/service-support/dualilluminant_dng_profiles_and_lighting_conditions
- Photography Life sensor size and depth of field: https://photographylife.com/sensor-size-perspective-and-depth-of-field
- Fstoppers iPhone aperture controversy: https://fstoppers.com/gear/iphone-aperture-controversy-904664

## Recommendations for JJ Studio

- Use the verified numbers as headline stats: 4% per surface, 71 mm aperture, 2 green per red and blue, 16,384 vs 256 levels, 1/7000 s flash at t0.1, about 1/200 s sync, 5600K vs about 3500K.
- Phrase every phone comparison as 'roughly' and anchor it to the f/1.5 maps to about f/5 statement. Avoid a hard crop-factor claim.
- Do not state a dynamic range in stops for a specific camera until looked up on photonstophotos.net. Use qualitative language instead.
- Ask Jake which camera, lenses and strobes he uses and substitute his gear into stages 1, 4, 5 and 6 for authenticity. Generic numbers are correct but gear he names is more convincing.
- Tell the retouching stage as restraint: texture stays, tone is shaped. It reads as taste rather than as a technique tutorial.
- Keep each stage to one headline fact plus one animation, so the scroll rhythm holds on mobile.

## Pitfalls

- Searches covered the stages unevenly: cull, raw development and export and delivery were not researched, and need Jake's real workflow.
- Depth of field depends on physical aperture, but equivalence claims also hold subject distance and field of view fixed. State that condition or the claim is wrong.
- The inverse square law only holds for point-like sources. A softbox close to the subject does not obey it exactly, so frame the 4:1 figure as a rule of thumb.
- Do not conflate Canon ASC (Canon) and Nano Crystal Coat (Nikon). Name the brand correctly, or keep it generic.
- Do not quote a measured reflection figure for ASC or Nano Crystal Coat. Sources gave only the 4% uncoated figure and a 0.05% theoretical ideal.
- Bit depth does not equal dynamic range. Photographers will notice if 14-bit is sold as 14 stops.
- Search result summaries are secondhand. Several numbers (Westcott durations, Fstoppers f-stop equivalents) come from vendor and blog posts, and the FJ400 duration is a single vendor's claim.
- Frequency separation is controversial among retouchers and can look plastic if overdone. Present it as one restrained tool.

## Sources

- https://en.wikipedia.org/wiki/Bayer_filter
- https://people.csail.mit.edu/fredo/comp-photo-book/03-basic-image-processing-and-isp-12-demosaicking.html
- https://red.com/red-101/bayer-sensor-strategy
- https://help.fjwestcott.com/en-US/what-is-the-inverse-square-law-2219558
- https://petapixel.com/2020/10/16/lighting-101-everything-you-need-to-know-about-light-fall-off/
- https://petapixel.com/2021/11/20/why-the-inverse-square-law-might-be-wrong-for-your-photo-shoot
- https://www.lensrentals.com/blog/2017/06/simplifying-the-complexities-of-lighting-in-photography/
- https://photographylife.com/sensor-size-perspective-and-depth-of-field
- https://fstoppers.com/gear/iphone-aperture-controversy-904664
- https://forums.macrumors.com/threads/iphone-camera-aperture.2490057/
- https://global.canon/en/technology/s_labo/light/003/03.html
- https://asia.canon/en/campaign/rf-lens-world/the-advantages-of-rf-lenses/asc
- https://www.nikon.com/about/technology/stories/2002_nanocrystalcoat/
- https://www.fjwestcott.com/blogs/lighting-tips/freezing-motion-with-precision-fj400-freeze-explained
- https://petapixel.com/2019/09/11/flash-duration-how-to-avoid-blurred-flash-images/
- https://www.diyphotography.net/?p=128500
- https://fstoppers.com/education/what-leaf-shutter-vs-focal-plane-shutter-903092
- https://www.dpreview.com/articles/5816661591/
- https://luminous-landscape.com/rediscover-understanding-raw-files
- https://photographylife.com/14-bit-vs-12-bit-raw
- https://rawpedia.rawtherapee.com/Bit_Depth
- https://petapixel.com/2018/09/19/8-12-14-vs-16-bit-depth-what-do-you-really-need/
- https://xrite.com/service-support/dualilluminant_dng_profiles_and_lighting_conditions
- https://blog.kasson.com/the-last-word/designing-color-profiles-for-strobe-lighting
- https://www.bhphotovideo.com/explora/photography/lighting/color-temperature-guide
- https://shotkit.com/color-temperature-photography/
- https://petapixel.com/2012/11/09/how-to-retouch-portraits-without-losing-skin-texture-with-frequency-separation/
- https://www.adobe.com/products/photoshop/frequency-separation.html
- https://www.digitalcameraworld.com/uk/tutorials/portrait-photography-retouching-workshop-retouch-skin-in-photoshop
- https://www.sony.ca/en/interchangeable-lens-cameras/products/ilce-7rm5
- https://ar5iv.labs.arxiv.org/html/2102.09000
- https://photonstophotos.net/GeneralTopics/Sensors_&_Raw/Photon_Transfer_Curve.htm
