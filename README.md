# JJ Studio

The website, the booking form and the client agreement for JJ Studio — Jake Yang's
photography studio, fifteen years behind the camera.

**中文版：[README.zh.md](README.zh.md)**

> **Working on this site, or asking an AI assistant to?** Point it at
> **[`CLAUDE.md`](CLAUDE.md)** first. That file holds the whole context of how this was
> built — the rules the site is held to, how it deploys, and the mistakes already made so
> they are not made twice. Claude Code reads it automatically on opening the repository.
> Each assistant that works here is asked to add what it learned, so it stays useful for
> the next one.

---

## The site is live

| | |
|---|---|
| **English** | <https://broccolito.github.io/jjstudio/en/> |
| **中文** | <https://broccolito.github.io/jjstudio/zh/> |
| Either | <https://broccolito.github.io/jjstudio/> — sends a visitor to whichever language their browser is set to |

Both languages are the same website. Nothing is in one and missing from the other; the build
refuses to publish if they fall out of step.

## How a client reaches Jake

| | |
|---|---|
| **Booking form** | <https://docs.google.com/forms/d/e/1FAIpQLSdT6kRanEdZ5n9sV-91C6wjmnZ5gq8GBcxObiBsZE6QMEY49w/viewform> |
| **Replies land here** | <https://docs.google.com/forms/d/1p0zWKrf4XohtRgcniN4l1li7M0IaewkmMixEIYgnd_c/edit> — the Responses tab |
| **Instagram** | [@jjstudio.photography](https://www.instagram.com/jjstudio.photography) |

The form asks for the service, the date, how many people, how to reach them, and anything
else they want to say. It is deliberately short — a long form loses bookings.

**Turn on email notifications** so a booking doesn't sit unread: open the form, Responses
tab, the three-dot menu, "Get email notifications for new responses". Google will not do
this on its own.

## What the site says you charge

These are the figures published right now. They are shown as "from" prices, so a quote can
go up for a harder job without contradicting the site.

| Service | Price | What's included |
|---|---|---|
| Graduation (毕业照) | from **$100** one person · **$180** two | about an hour · 8–10 retouched · all originals |
| Family (全家福) | from **$100** per 20 min, one hour minimum | one hour → 15 retouched · two hours → 30 |
| Wedding day coverage (婚礼跟拍) | from **$999** | 40 retouched · all originals |
| Bridal portraits (婚纱摄影) | from **$599** | 2 looks · 20 retouched · all originals |
| Portrait / headshot | quoted | |

**No hourly rate is ever published for wedding work.** That was Jake's own rule and the site
keeps it: a client who divides $999 by the hours arrives at a number that reads badly.

The reasoning behind every one of these numbers, and what was rejected along the way, is in
[`docs/brief/pricing.md`](docs/brief/pricing.md).

## The client agreement

In [`legal/`](legal/) — English and Chinese, each as Word and PDF.

> ### Do not have anyone sign it yet.
>
> It was drafted by an AI assistant, not a lawyer. **It needs a licensed California attorney
> to review it before a client signs.** Ask them to look hardest at the booking retainer,
> the cancellation scale and the liability cap.

What it is built to do:

- **Stop no-shows** without frightening anyone off. The retainer is 25% of the price and
  never more than $250 — $25 on a one-person graduation, $250 on the $999 wedding.
- **Survive being challenged.** California law makes a flat "non-refundable deposit" on
  consumer work presumptively void, which is exactly what the original brief asked for. So
  it is written as a reservation fee instead, the agreement explains *why* that amount is
  fair, and a client who cancels early gets a choice — a credit or half back — rather than
  losing the money outright. It still deters a no-show and is far harder to strike down.
- **Say the same thing in both languages.** Both versions are generated from one source, so
  a price or a deadline cannot differ between them. The first pair of drafts did differ, in
  45 places, and on some facts they promised opposite outcomes.

Also worth knowing, both checked against the companies' own terms:

- **Venmo personal accounts may not be used for business, and Venmo can reverse a payment
  it has already paid out.** Jake should set up a Venmo *business profile*.
- **Zelle payments cannot be reversed.** That makes it the safest app for a retainer.

[`legal/OWNER-DECISIONS.md`](legal/OWNER-DECISIONS.md) is the short list of things only Jake
can settle — the travel radius, the sales-tax position, the business name on the contract.

## Changing something on the site

**Every word on the site lives in two files**, and nothing is written into the page markup:

- [`content/en.json`](content/en.json) — English
- [`content/zh.json`](content/zh.json) — 中文

Change a price or a sentence in both, and that is the whole edit. The two files must have
exactly the same set of keys; if one gains a line the other doesn't, the build stops and
says so rather than publishing a half-translated page.

Figures that are the same in both languages — camera names, the Instagram handle, the form
link — live once in [`content/shared.json`](content/shared.json).

**Publishing is automatic.** Push to the `main` branch and GitHub Actions rebuilds and
deploys, usually inside a minute. There is no separate upload step. If a build fails the
old site stays up, which is the behaviour you want.

## What still needs Jake

Nothing here blocks the site — it is live and correct as it stands. These are open choices
and missing facts.

**Decisions**

1. **An attorney for the agreement.** The one item that is not optional.
2. **The graduation price for three or more.** The site currently says group rates are
   quoted. A published number converts better.
3. **The family rate.** $100 per 20 minutes with a one-hour minimum makes an hour $300 —
   the same figure rejected as too frightening for weddings. Defensible, but it should be a
   decision rather than an accident.
4. **Whether $999 is the wedding price to publish**, given a full day at $999 sits well
   below the local market.
5. **A Venmo business profile, or send clients to Zelle instead.**

**Facts the site is being careful about**

The site never prints a brand or model name unless Jake actually said it. Research filled in
specifications, but a confident guess about someone else's equipment is a lie in public, so
anything unconfirmed is described by what it does instead:

- The brands of the three speedlights, three studio strobes, two LED panels and three
  softbox sets — currently described generically.
- The model of the f/1.8 Sony prime.
- How many tripods, and what kind.
- Whether the R6 Mark II and the 70-200mm are still in use.

Everything known, and how confidently, is in
[`docs/brief/equipment-inventory.md`](docs/brief/equipment-inventory.md).

**One asset**

The cover silhouette is a stand-in. When there is a photograph of Jake he is happy with, it
replaces one file and nothing else changes.

## Where everything lives

| Folder | What's in it |
|---|---|
| [`content/`](content/) | Every word on the site, English and Chinese |
| [`src/`](src/) | The site itself — the build, the page, the scroll behaviour, the equipment diagrams |
| [`assets/`](assets/) | Photographs, converted for the web, and the silhouette |
| [`legal/`](legal/) | The client agreement, both languages, Word and PDF |
| [`docs/brief/`](docs/brief/) | Pricing, the equipment inventory, and the original briefs kept word for word |
| [`docs/research/`](docs/research/) | What was researched about each piece of equipment, with sources |
| [`docs/design/`](docs/design/) | Why the site looks the way it does |
| [`tools/`](tools/) | The scripts that convert photographs and build the silhouette |

The briefs in [`docs/brief/raw/`](docs/brief/raw/) are kept **exactly as spoken**, including
the Chinese equipment and pricing conversations and every figure that was proposed and
dropped. Nothing was tidied up, because the reasoning matters as much as the conclusion.

## Running it on your own machine

```bash
node src/build.mjs          # builds the site into dist/
node legal/build-agreement.mjs --docs   # rebuilds the agreement, both languages, Word and PDF
```

No installation step and no dependencies — the build is plain Node reading JSON and writing
HTML. Open `dist/en/index.html` in a browser to see the result.

## The photographs

205MB of originals became 55MB of web images without a visible loss of quality: AVIF and
WebP at five widths each, sharpened after resizing rather than before, with the quality
stepped down as the image gets larger because detail hides compression. Four independent
checks compared the hardest cases — skin at 85mm, a wedding frame at ISO 10000, a crowd at
24mm — against the untouched originals at 200%, and passed them.

The originals are deliberately **not** in this repository. They stay in Google Drive. Only
the web-sized versions are committed.
