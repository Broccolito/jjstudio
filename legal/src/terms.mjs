/**
 * Every number in the photography agreement, defined once.
 *
 * WHY THIS FILE EXISTS
 * --------------------
 * The first pair of drafts was written one language at a time. A parity review found 45
 * places where they disagreed, and on identical facts they promised different money: a
 * session cancelled 20 days out meant the whole retainer kept in English and a full cash
 * refund in Chinese. That is not a translation error anyone can proofread away — nothing in
 * the process stopped the two documents drifting, so they drifted.
 *
 * So no number is written into the prose of either language any more. Both versions render
 * from this file, which means a term cannot differ between them: there is only one of it.
 * The unit word stays in the prose ("14 days" / "14 天") because that is language, but the
 * 14 is here.
 *
 * `node legal/build-agreement.mjs` renders both Markdown versions and fails if any clause
 * is missing a language, if the clause lists are not the same shape, or if a bare money or
 * duration literal has crept back into the prose.
 *
 * WHAT IS SETTLED AND WHAT IS NOT
 * -------------------------------
 * The values below resolve each divergence to one answer. Where the two drafts disagreed
 * the resolution leans three ways, in this order: toward whichever version is more likely
 * to survive Cal. Civ. Code §1671(d); toward the client where being generous costs the
 * studio little; and toward whatever the website already publishes, because a contract that
 * contradicts the published offer is worse than either.
 *
 * `OWNER_DECISIONS` at the foot of this file lists what is still Jake's call. Those are
 * choices, not gaps — the document renders and reads correctly as it stands.
 *
 * This is still a non-lawyer's draft and still needs a licensed California attorney.
 */

export const T = {
  // ---------------------------------------------------------------------------
  // The retainer. §1671(d) makes a forfeited deposit on consumer services
  // presumptively void, so this is a capped reservation fee and the clause
  // recites why the amount is a fair estimate of the loss. The cap is the term
  // that was missing from the Chinese entirely, which let it keep more than the
  // English allowed on any package over $1,000.
  // ---------------------------------------------------------------------------
  retainer: {
    pct: 25,
    cap: 250,
    // Deliberately no floor. A $50 minimum would push a $100 graduation booking
    // to a 50% retainer, which is the hardest kind of number to defend under
    // §1671(d) — a worse trade than the small deterrence it buys.
  },

  // ---------------------------------------------------------------------------
  // Cancellation. One scale, both languages. These are the Chinese draft's
  // windows, which are more generous than the English draft's flat 30/60 days,
  // and the tier below the top one is a choice the client makes rather than a
  // forfeiture — both of which help under §1671(d).
  // ---------------------------------------------------------------------------
  cancel: {
    session: { full_refund_over: 14, credit_from: 8, credit_to: 14, forfeit_at_or_under: 7 },
    wedding: { full_refund_over: 60, credit_from: 31, credit_to: 60, forfeit_at_or_under: 30 },
    credit_pct_cash_alternative: 50, // half the retainer back in cash instead of a credit
    credit_valid_months: 12,
  },

  // ---------------------------------------------------------------------------
  // Rescheduling. Unlimited free moves inside a year, which is the Chinese
  // draft's position and the generous one. A move asked for inside the
  // cancellation notice window counts as a cancellation, with one exception for
  // illness, injury or bereavement.
  // ---------------------------------------------------------------------------
  reschedule: {
    new_date_within_months: 12,
    free_serious_reason_moves: 1,
  },

  // ---------------------------------------------------------------------------
  // The day itself. 60 minutes before a no-show is declared, and two attempts to
  // make contact first — the Chinese draft's numbers. Under the English draft
  // Jake could leave at 50 minutes; under the Chinese that was a breach.
  // ---------------------------------------------------------------------------
  day: {
    free_wait_minutes: 30,
    no_show_after_minutes: 60,
    contact_attempts: 2,
  },

  // ---------------------------------------------------------------------------
  // Payment.
  // ---------------------------------------------------------------------------
  pay: {
    balance_days_before_wedding: 7,
    reversed_payment_grace_days: 3,
    // Every refund the agreement promises is payable inside this window. The first pass
    // at the rebuild lost it: the old English draft said "within 14 days" in three
    // clauses, no term existed to carry it, and both drafters independently wrote
    // "promptly" instead. That made the new document weaker for the client than the one
    // it replaced, and an unbounded refund promise is the first thing a §1671(d) reviewer
    // pulls on — the whole defence of the retainer is that the studio's position is
    // reasonable and bounded.
    refund_days: 14,
  },

  // ---------------------------------------------------------------------------
  // Delivery. The English draft's windows, which are the ones Jake can hit in a
  // busy month rather than the best case. Originals arrive with the retouched
  // frames in one window — the Chinese draft's separate 7-day originals promise
  // is a second deadline in graduation season for no gain.
  // ---------------------------------------------------------------------------
  deliver: {
    session_days: 14,
    bridal_days: 21,
    wedding_days: 42,
    studio_extension_days: 14,   // once, and only if Jake says so before the window ends
    late_remedy_after_days: 30,
    late_remedy_pct: 25,
    gallery_open_days: 60,
    archive_months: 12,
    free_resends: 1,
  },

  // ---------------------------------------------------------------------------
  // Force majeure. One clock in both languages: twelve months to find a date,
  // then everything back except the retainer, which becomes a credit of the same
  // length. The Chinese draft's 60-day clock and its deduction for third-party
  // costs are both gone.
  // ---------------------------------------------------------------------------
  force_majeure: {
    find_date_within_months: 12,
    retainer_credit_months: 12,
  },

  // ---------------------------------------------------------------------------
  // Children. The guardian signs when the client is under 18. When a subject is
  // under 18 and the client is not their guardian, the client confirms they have
  // permission — which is what lets a grandparent book a family session, legal
  // under the English draft and impossible under the Chinese.
  // ---------------------------------------------------------------------------
  minors: {
    client_guardian_signature_under: 18,
    permission_required_under: 18,
    presence_required_under: 16,
  },

  // ---------------------------------------------------------------------------
  // Shoot parameters the Chinese draft stated and the English did not.
  // ---------------------------------------------------------------------------
  session: {
    graduation_hours: 1,
    family_minimum_hours: 1,
    shot_list_days_before: 3,
  },

  // ---------------------------------------------------------------------------
  // Published prices. These must match docs/brief/pricing.md and the website, or
  // the contract contradicts the offer the client accepted.
  // ---------------------------------------------------------------------------
  price: {
    graduation_one: 100,
    graduation_two: 180,
    family_per_20min: 100,
    family_minimum_hours: 1,
    family_retouched_1h: 15,
    family_retouched_2h: 30,
    wedding_day: 999,
    wedding_retouched: 40,
    bridal: 599,
    bridal_looks: 2,
    bridal_retouched: 20,
    grad_retouched_low: 8,
    grad_retouched_high: 10,
  },

  // ---------------------------------------------------------------------------
  // Portfolio use and disputes.
  // ---------------------------------------------------------------------------
  portfolio: {
    // How long the studio has to take an image down once consent is withdrawn.
    // Both original drafts had it; the rebuild briefly reduced it to "as quickly as
    // he can", which is not a term anyone can hold him to or rely on.
    takedown_days: 14,
  },

  dispute: {
    // A cooling-off period before either side files. With no number this reads as a
    // sentiment rather than a condition precedent, which is close to unenforceable.
    good_faith_days: 30,
  },

  // ---------------------------------------------------------------------------
  // Governing language. The blank the Chinese draft left empty. English, because
  // the studio operates in California and the agreement is performed there — and
  // because the whole point of this file is that the Chinese now says the same
  // thing, so the choice decides interpretation rather than money.
  // ---------------------------------------------------------------------------
  governing: {
    language: "en",
  },
};

/**
 * The governing language's name, written in each locale — "the English version governs"
 * and "以英文版本为准". `T.governing.language` is a locale code, so something has to turn
 * it into prose, and that something belongs here rather than in a clause file: the
 * signature page and clause 25 both name the language, and they must name the same one.
 */
const LANGUAGE_NAMES = {
  en: { en: "English", zh: "英文" },
  zh: { en: "Chinese", zh: "中文" },
};

export const GOVERNING = LANGUAGE_NAMES[T.governing.language];

/**
 * Still Jake's call. The document is complete and signable-shaped without these
 * being changed; each is a value he may want different, not a blank in the text.
 * `legal/README.md` carries the same list in prose for whoever reads the folder.
 */
export const OWNER_DECISIONS = [
  "A licensed California attorney must review this before anyone signs. Not optional.",
  "The retainer: 25% capped at $250 — $25 on a one-person graduation, $250 on the $999 wedding. Is $25 enough to deter a graduation no-show?",
  "The wedding cancellation window: Jake keeps the retainer inside 30 days. 60 days was the old English number and read harshly; 30 is the Chinese draft's.",
  "Delivery windows — 14 days for a session, 21 for bridal, 42 for a wedding — are now promises with money attached. Confirm they hold in graduation season. The agreement says 42 days rather than six weeks because the term is a day count; if Jake would rather it read in weeks, deliver.wedding_days has to become a week count and the prose change with it.",
  "Sales tax: the agreement now adds tax only to physical goods. Whether California taxes delivered digital files is unresolved and belongs with CDTFA or an accountant.",
  "A Venmo business profile, or direct clients to Zelle. Venmo bars personal accounts from business use and can reverse a payment already paid out; Zelle payments cannot be reversed.",
  "The studio's legal details: exact business name, whether a fictitious business name statement is filed for \"JJ Studio\", the business address, and the number a client should call to verify a payment request.",
  "The included travel radius and the amount beyond it, and whether bridal location sessions carry travel.",
  "The graduation price for three or more people. The booking page needs a number or it must say quoted.",
  "Whether Cal. Civ. Code §1632 applies — it requires a translation for some contracts negotiated in Chinese. Both versions now say the same thing, which is what makes compliance possible, but an attorney should confirm the scope.",
  "Whether Cal. Civ. Code §1689.5 (the three-day right to cancel for contracts signed away from the studio's place of business) reaches a booking signed at a client's home or at a venue. If it does, a cancellation notice has to be added.",
  "Whether the studio carries general liability insurance. Wedding venues often require a certificate, and the liability cap is a contract term, not cover.",
  "Clause 20 lets Jake stop a shoot that has become abusive or unsafe, and routes that to a same-day cancellation under clause 9 — so the client loses the retainer over a guest's behaviour. Both original drafts did this and no parity finding touched it, but it is the one place left where someone pays for what another person did. Worth asking the attorney whether it should be a free reschedule instead.",
  "Nobody in front of the camera signs anything. The client grants the portfolio consent in clause 18, but a wedding guest or a family member has given no release of their likeness, and clause 16 now promises every original frame with no exception. Ask the attorney whether a short release on the booking page is needed, particularly for the portfolio and awards uses.",
];
