# Photography services agreement

English and Chinese, each as Markdown, Word and PDF.

## Status: draft. Do not have anyone sign these yet.

They were drafted by an AI assistant, not a lawyer, and they are not legal advice.
**They need a licensed California attorney before use.** Ask them to look hardest at
the booking retainer, the cancellation scale and the liability cap.

| File | What it is |
|---|---|
| `photography-agreement-en.md` / `.docx` / `.pdf` | English |
| `photography-agreement-zh.md` / `.docx` / `.pdf` | 中文 |
| [`OWNER-DECISIONS.md`](OWNER-DECISIONS.md) | The short list of things only Jake can settle |
| [`src/RESOLUTIONS.md`](src/RESOLUTIONS.md) | How each of the 45 parity findings was decided, and why |
| [`RECONCILIATION.md`](RECONCILIATION.md) | What three reviews found wrong with the first drafts. Historical record, kept verbatim |

**Do not edit the Markdown, Word or PDF files.** They are generated. Edit the source in
`src/` and run the build.

## Why it is built this way

The first pair of drafts was written one language at a time. A parity review returned
**UNSAFE on 45 findings**: on identical facts the two versions promised different money. A
session cancelled twenty days out meant the whole retainer kept in English and a full cash
refund in Chinese. The retainer cap of $250 existed only in the English, so on any package
over $1,000 the Chinese let the studio keep more. Twenty-five English clauses faced twenty
Chinese ones with no mapping, so every clause citation pointed somewhere different depending
on which document you were holding.

None of that is a translation error anyone can proofread away. Nothing in the process
stopped the two documents drifting, so they drifted.

So neither version is written directly any more. Both render from one source:

```
src/terms.mjs      every number, defined once, with the reasoning
src/clauses.mjs    the 25 clauses, both languages in the same entry
src/front.mjs      title, draft notice, booking page
src/back.mjs       signatures, initials, payment log
```

`build-agreement.mjs` renders both and **fails** if a clause is missing a language, if a
money or duration literal has been typed into prose instead of coming from `terms.mjs`, or
if a cross-reference points at a clause that does not exist. Cross-references are written
`{{ref:9}}` and render as "clause 9" or "第九条", so a renumber cannot leave a dangling
citation. CI runs it in `--check` mode on every push, which also fails if the committed
documents are older than the source.

### What the guarantee is, and what it is not

Passing the lint means **the two versions share one set of numbers**. It is a structural
guarantee and it holds by construction.

It does **not** mean the Chinese prose says what the English prose says. No build can check
that. It needs a bilingual reader, and it needs the attorney.

## The commercial design

California Civil Code §1671(d) applies to consumer services bought for personal, family or
household use — which is what weddings, graduations and family portraits are. Under it a
forfeited deposit is **presumptively void** unless actual damages would be impracticable to
work out.

So a flat "non-refundable deposit", which is what the original brief asked for, is the one
structure most likely to fail. What replaces it:

- a **capped reservation fee** — 25% of the price, never more than $250
- the clause **recites why that amount is a fair estimate** of the loss: the date held, the
  bookings turned away, the preparation already done
- a client who cancels early gets a **choice** — a twelve-month credit or half the retainer
  back in cash — rather than a bare forfeiture
- and if the studio **re-books the date** at a comparable price, the matching part of the
  retainer is refunded

That last term is the one the English draft lacked, which made it simultaneously harsher on
the client and weaker in court. It still deters a no-show; it is just far harder to strike
down.

## Getting paid

Both verified from the providers' own terms:

- **Venmo personal accounts may not be used for business.** Payments for goods and services
  must be identified as such or sent to business profiles, and Venmo can reverse a payment
  it has already paid out. Taking friends-and-family Venmo for photography work risks both
  the money and the account. **Use a Venmo business profile.**
- **Zelle payments cannot be reversed** once the recipient is enrolled — Zelle's own answer.
  The safest of the app options for a retainer, though a client can still dispute with their
  bank.

Cash carries no reversal risk but needs a written receipt, which the agreement promises for
every payment. The agreement accepts all of these plus "anything else the two of us agree in
writing", which is the generous posture the brief asked for.

## Research caveat worth knowing

The research agent's web-search budget was exhausted before it ran, so it could only read
pages directly. The statutes, the Venmo terms and the Zelle FAQ **were** read and quoted.
The retainer percentages, the comparisons to other photographers' contracts, and the
California sales-tax position are **background knowledge, not verified** — they are labelled
as such in `../docs/research/_raw/contract-workflow.json`.

Sales tax is the open one: whether delivered digital files are taxable in California should
go to CDTFA or an accountant. The agreement does not assume they are — it adds tax only to
physical albums and prints, and only after the client is told the amount.

## Rebuilding

```bash
node legal/build-agreement.mjs          # Markdown, and the parity lint
node legal/build-agreement.mjs --docs   # also Word and PDF, via pandoc
node legal/build-agreement.mjs --check  # verify without writing; this is what CI runs
```

`--docs` needs `pandoc`. For PDF it tries xelatex, weasyprint and wkhtmltopdf in turn, then
falls back to converting the generated `.docx` with LibreOffice. Only `--docs` touches the
Word and PDF files, so **run it before committing** if you changed the source — `--check`
compares the Markdown only, and a stale `.docx` would pass.
