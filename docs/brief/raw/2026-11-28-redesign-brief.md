# Owner brief — 2026-11-28, on the live site

## Follow-up — dark site palette

> 你看看这个网页是怎么做hosting的， 现在我想要吧背景改成深色（黑夜模式的颜色）并且字体用浅色的

Recorded verbatim, as `CLAUDE.md` requires. The owner was looking at the deployed site at
`https://broccolito.github.io/jjstudio/` and sent four screenshots: the Chinese cover, the
portfolio section, the equipment section (Fig. 1 and Fig. 3), and the studio/field section.

> That URL is kept because it is what was on screen at the time, but it is dead. Later the
> same day the repository was transferred to `Mei-0310` and the site moved to
> <https://mei-0310.github.io/jjstudio/>. GitHub redirects the repository but not Pages, so
> the old address returns 404 rather than forwarding.

---

> use opus model for another round (rounds) of visual check of the website ,there are a few
> problems first the jjstudio helper text is not needed. please remove it there .. and
> 拍人超过十五年. sounds like jake has been hitting people for 15 years. the chinese is not
> right. should be something like 专注摄影15年... bro.... and for this part, the layout is
> not good enough. please make it so that the layout is more elegent. and the camera anatomy
> part does not make any sense - we discussed a lot of technical details but they are not
> inlucded here. also the point is to show professionality, but this is just an anatomy of a
> camera. please revise. and the studio one has the same problems. the text is just
> introducing the basical parts, what I really wanted to see is a dynamic animation of the
> cameras and all the different studio lights and different photography components (in and
> out of the studio), being used in different scenarios, etc., with a very smooth transition
> in the animation.
>
> This is the type of animation that I need, not an anatomy of a camera telling me exactly
> what to make out of it. The anatomy skill is just a reference. You don't need to. Make it
> exactly that way, but the bottom line is I need you to use innovation to show that there is
> professionalism associated with every single one of those scenarios.
>
> I would remake everything from now on. Do not use Sonnet in any of your cases. Always use
> Opus 5.5 for the implementation and Fable 5.2 for the planning.

---

## What this changed

**Copy, fixed immediately.**

- `zh.hero.headline` was `拍人十五年。`. 拍人 reads as "hit people" at least as readily as
  "photograph people", and it was the first thing a Chinese visitor saw. Now
  `专注摄影十五年。`, which is close to the owner's own suggestion.
- Two more instances of 拍人 survived that first pass and were found afterwards:
  `zh.meta.description` and `zh.about.para1` — the latter being the exact phrase the owner
  quoted back ("拍人超过十五年"). Both fixed.
- The cover's `hero.eyebrow` ("JJ Studio") was removed. The masthead carries the same words
  two lines above it, so it was the brand name twice inside one viewport, and it crowded the
  headline's cap-height once Newsreader began loading.

**Two accuracy problems found while checking the above**, neither raised by the owner:

- `services.graduation.body` claimed frames were shot at "the longest focal length
  available". That is false for a kit that includes a 70-200mm. What the EXIF actually shows
  is 85mm at f/2, which is the real and defensible point.
- `services.wedding.body` claimed "every frame written to a backup card as it is taken".
  The bodies have two card slots — that is a property of the hardware — but whether Jake
  shoots in backup mode is his workflow, and nothing in the repository evidences it. Reworded
  to state the capability rather than the habit. **Open question for Jake.**

**The equipment and studio sections are being rebuilt**, to the specification in
[`docs/design/equipment-and-scenarios.md`](../../design/equipment-and-scenarios.md). The
diagnosis that mattered: the old studio/field section was not animating at all. It
hard-switched at a scroll threshold — studio parts to 0.10 opacity, field parts to 1 — with
no interpolation between the two states. A crossfade, not a transformation, which is why it
read as a labelled diagram rather than as equipment being used.

**Standing instruction, recorded:** planning on Fable 5.2, implementation and everything
else on Opus 5.5, Sonnet nowhere — including verification passes.

## Follow-up — email contact

> 增加一个邮箱的联系方式，邮箱地址是 **jkl7843216@gmail.com**
