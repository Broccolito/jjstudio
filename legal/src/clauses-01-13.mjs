/**
 * Clauses 1–13: what is being bought, what it costs, and what happens if the date moves.
 *
 * Every money, percentage and duration figure here comes from `T` in ./terms.mjs, and every
 * cross-reference is `{{ref:N}}` or `{{self}}`. Both rules exist because the first pair of
 * drafts was written one language at a time and drifted: see ./RESOLUTIONS.md for how each
 * of the parity review's 45 findings was decided. Where a clause below departs from the
 * English draft it is because the table said so; the resolution number is in a comment.
 *
 * Clauses 6 and 9 take the client's initials. They are the two the whole argument is about —
 * what the retainer is, and when Jake keeps it — and the review found the English took
 * initials on both while the Chinese took them on the retainer only (finding 43).
 */

import { T } from "./terms.mjs";

export default [
  // ---------------------------------------------------------------------------
  // 1. Formation lives in clause 24, so this clause points at it rather than
  // restating it (resolution 31: signature *and* retainer received, both
  // languages — a Chinese-reading client previously had no notice that Jake
  // could still take another booking until the money arrived).
  // ---------------------------------------------------------------------------
  {
    id: "what-we-agree",
    initials: false,
    en: {
      title: "What we are agreeing to",
      body: `This is an agreement between you and Jake Yang, who runs JJ Studio, for the photography described on the first page.

Both of us want the same three things: a date that holds, a clear price, and photographs you are glad you paid for. This document is mostly here so neither of us has to rely on memory later.

It is written in plain English on purpose. If any sentence in it is unclear to you, ask before you sign. Jake will explain it, or change it.

Your date is held once this agreement is signed and the retainer has reached Jake. Until both of those have happened he may still take another booking for it — {{ref:24}} sets out exactly when the booking is confirmed.

This agreement exists in English and in Chinese, and the two versions are generated from one source, so every amount, percentage and deadline in them is the same figure. If a difference is ever found between the words, {{ref:25}} says which version governs.`,
    },
    zh: {
      title: "本合同的约定",
      body: `1. 本合同由甲方与乙方（Jake Yang，以 JJ Studio 名义经营）就"本次预订信息"栏所载的摄影服务订立。

2. 双方所求相同：档期确定、价格清楚、成片让甲方满意。本合同的作用是把双方谈定的内容写下来，日后不必依赖记忆。

3. 本合同有意用平实的语言书写。甲方对其中任何一句有疑问，请在签署前提出，乙方会解释，或者修改。

4. 甲方签署本合同、且乙方收到预订金后，该档期即为甲方锁定。在两者都完成之前，乙方仍可以接受同一档期的其他委托；本合同何时成立，见{{ref:24}}。

5. 本合同有中文和英文两个版本，由同一份底稿生成，两个版本中的每一项金额、比例和期限都是同一个数字。两个版本的文字如有不一致，以{{ref:25}}指定的版本为准。`,
    },
  },

  // ---------------------------------------------------------------------------
  // 2. Resolution 40 (ZH, both): the graduation length and the family minimum
  // were stated in Chinese only. Resolution 42 keeps the Chinese draft's
  // no-hourly-rate rule for weddings and the English draft's no-guaranteed-image
  // term in both.
  // ---------------------------------------------------------------------------
  {
    id: "the-photography",
    initials: false,
    en: {
      title: "The photography Jake will do",
      body: `Jake will photograph the service, date, times and location written on the first page.

He brings his own cameras, lenses and lighting, and he decides how to light and shoot each frame. The photographs will be in his own style — the style you can see in the studio's portfolio.

A graduation session runs about ${T.session.graduation_hours} hour. Family sessions are sold by time, with a minimum of ${T.session.family_minimum_hours} hour. Wedding day coverage and bridal portraits are sold as a package rather than by the hour: the studio does not publish an hourly rate, and the coverage you get is the coverage written on the first page.

Jake is glad to work from a shot list, a mood board, or a list of the people and groups that matter most, and he will work hard to get everything on it. He cannot promise a specific pose, a specific expression or one specific image, because a shoot is a live thing with other people in it.

If you have must-have shots, send them at least ${T.session.shot_list_days_before} days before the date. For a wedding, a list of family groups and who must appear in which photograph is genuinely useful, and Jake will ask you for one.

Jake will arrive on time and ready to work. If something delays him, he will call.`,
    },
    zh: {
      title: "拍摄服务",
      body: `1. 乙方按"本次预订信息"栏填写的项目、日期、时间和地点为甲方提供摄影服务。

2. 乙方自备相机、镜头和灯光器材，并自行决定每一画面的用光与拍摄方式。成片为乙方本人的风格，即工作室作品集所呈现的风格。

3. 毕业照的拍摄时长约 ${T.session.graduation_hours} 小时。全家福按时间计费，${T.session.family_minimum_hours} 小时起订。婚礼跟拍与婚纱摄影按整体套餐计价，乙方不按小时计价，也不公布小时单价；当日覆盖时段以预订信息栏填写为准。

4. 甲方可以提供拍摄清单、参考图册，或列出最重要的人物与合影组合，乙方会尽力逐项拍到。但拍摄是现场发生的事，还涉及他人配合，乙方不能承诺某一个姿势、某一个表情或某一张特定画面。

5. 甲方如有必拍画面，请在拍摄日前 ${T.session.shot_list_days_before} 天以上提供。婚礼跟拍建议另附亲友合影名单及各组应到人员，乙方也会主动向甲方索取。

6. 乙方按约定时间到场，并做好拍摄准备。如遇突发情况导致延误，乙方会立即电话通知甲方。`,
    },
  },

  // ---------------------------------------------------------------------------
  // 3. Three resolutions land here. 15 (ZH): the website publishes 底片全给, so
  // the contract promises every file and the English draft's culling right is
  // gone. 16 (ZH, both): retouching is defined, and excludes reshaping. 17 (ZH,
  // both): Jake gives priority to the frames the client names, which is firmer
  // than the English draft's "do his best". 11 (EN): originals arrive with the
  // retouched frames, in one window, not on a separate clock.
  // ---------------------------------------------------------------------------
  {
    id: "what-you-receive",
    initials: false,
    en: {
      title: "What you will receive",
      body: `Two different things are being delivered, and it is worth being precise about them.

**Retouched frames** are images Jake has edited and finished: colour, tone, skin and obvious blemishes, handled the way he normally handles them. Reshaping a body, altering features, or changing what is in the picture is not retouching and is not included. Ask, and it can be agreed separately.

**Original files** are every file from the shoot, as it came out of the camera. There is no extra charge for them and no limit on how many you get. They are not retouched, and Jake does not warrant their colour or finish — that is what the retouched frames are for.

Unless the first page says otherwise, a booking includes:

 • Graduation portraits — ${T.price.grad_retouched_low} to ${T.price.grad_retouched_high} retouched frames, plus all original files.
 • Wedding day coverage — ${T.price.wedding_retouched} retouched frames, plus all original files.
 • Bridal portraits — ${T.price.bridal_looks} looks, ${T.price.bridal_retouched} retouched frames, plus all original files. Extra looks are agreed separately.
 • Family portraits — ${T.price.family_retouched_1h} retouched frames for a one-hour session, ${T.price.family_retouched_2h} for two hours, plus all original files.
 • Portraits and headshots — as written on the first page.

Jake chooses which frames to retouch, and he picks the strongest ones. You can also go through the originals and tell him which frames you want finished: within the agreed count, those are the ones he uses first.

Jake will not pad the count with weak images to reach a number. The counts above are what he can actually deliver well.

Delivery dates are set out in {{ref:15}}, together with what happens if Jake is late with them.`,
    },
    zh: {
      title: "交付内容",
      body: `1. 乙方交付的内容分为"精修"与"底片"两类，二者不同，含义分别如下。

**精修**指乙方对所选画面做色彩、影调、皮肤和明显瑕疵的常规处理。改变体型、五官或画面内容的大幅修改不属于精修，不包含在交付范围内；甲方如有此类需求，可另行商定。

**底片**指本次拍摄的全部原始文件，不另收费、不限张数。底片未经精修，乙方不对其成色负责——成色以精修片为准。

2. 除预订信息栏另有约定外，各项目的交付标准如下：

　毕业照：${T.price.grad_retouched_low}–${T.price.grad_retouched_high} 张精修，底片全给。
　婚礼跟拍：${T.price.wedding_retouched} 张精修，底片全给。
　婚纱摄影：${T.price.bridal_looks} 套造型，${T.price.bridal_retouched} 张精修，底片全给；加套数另行商定。
　全家福：一小时 ${T.price.family_retouched_1h} 张精修，两小时 ${T.price.family_retouched_2h} 张精修，底片全给。
　形象照 / 个人写真：张数按预订信息栏约定。

3. 精修画面由乙方挑选，以成片效果最佳者为准。甲方也可以从底片中指出希望精修的画面，乙方在约定张数内优先采用。

4. 乙方不以成色不佳的画面凑足张数。上列张数是乙方能够保证质量交付的数量。

5. 上述内容的交付期限，以及逾期交付的处理，见{{ref:15}}。`,
    },
  },

  // ---------------------------------------------------------------------------
  // 4. Resolution 39: the English draft covered sessions and weddings, the
  // Chinese only weddings and bridal. Both cases, both languages.
  // ---------------------------------------------------------------------------
  {
    id: "extra-time",
    initials: false,
    en: {
      title: "Extra time on the day",
      body: `Sometimes a day runs long. If you want Jake to stay beyond what is booked, ask him on the day. If he can stay, he will.

This works the same way for a session and for wedding day coverage. The two of you agree the extra amount in writing before he carries on — a text message is enough.

For wedding day coverage and bridal portraits the studio does not sell photography by the hour, so extra coverage is agreed as a flat amount for the extra time, not as an hourly rate.

Family sessions are sold by time, so extra time there is charged at the rate written on the first page.

Extra time agreed on the day is added to the balance, and the payment terms in {{ref:5}} apply to it.`,
    },
    zh: {
      title: "超时拍摄",
      body: `1. 拍摄当日如需延长拍摄时间，甲方可以当场提出；乙方档期允许的，会继续拍摄。

2. 本条适用于各项拍摄，婚礼跟拍同样适用。延长的时长与费用由双方在继续拍摄前以书面确认，短信、邮件或微信中的明确确认即可。

3. 婚礼跟拍与婚纱摄影不按小时计价，延长拍摄的费用按双方当场商定的一笔整体金额计算，不折算小时单价。

4. 全家福按时间计费，延长拍摄按预订信息栏载明的费率计算。

5. 当日商定的超时费用计入余款，适用{{ref:5}}的付款约定。`,
    },
  },

  // ---------------------------------------------------------------------------
  // 5. Resolution 10 (ZH, both): a stated balance deadline and fee-free
  // instalments, instead of a blank on page 1 that someone forgets to fill.
  // Resolution 42 brings in the Chinese draft's right to hold delivery while the
  // balance is unpaid, and its list of costs the client bears. Resolution 45
  // (ZH): tax on physical goods only, and only after Jake states the amount.
  // ---------------------------------------------------------------------------
  {
    id: "price-and-tax",
    initials: false,
    en: {
      title: "The price, and sales tax",
      body: `The package price is on the first page. It covers the photography in {{ref:2}} and the files in {{ref:3}}. Nothing else is included unless it is written on the first page.

The studio's published prices are "from" prices — a starting point. The price on the first page is the one that applies to your booking, and it does not change after both of us sign, unless you ask for something extra under {{ref:4}} or we agree a change in writing.

When the balance is due:

 • A graduation, family, portrait or headshot session — on or before the day of the shoot, before shooting starts.
 • Wedding day coverage and bridal portraits — no later than ${T.pay.balance_days_before_wedding} days before the shoot.

You can ask to pay the balance in instalments instead, and Jake will put the schedule in writing. He does not charge anything extra for paying that way.

If the balance is late, Jake will contact you before doing anything else. Until it is paid he may hold delivery of the finished photographs under {{ref:15}}. He will not delete anything: the files from your shoot are kept either way.

These costs are yours, and Jake will tell you the amount before he incurs any of them: location permits, entry tickets, parking, travel beyond the radius written on the first page, and any hair, make-up, props or venue hire you ask for.

**Sales tax.** The first page states whether your price includes California sales tax. Tax is added only to physical goods — a printed album, prints, a USB drive — and only after Jake has told you the amount. Whether California treats delivered digital files as taxable is unsettled, so this agreement does not assume that it does.`,
    },
    zh: {
      title: "价格与税费",
      body: `1. 服务总价以预订信息栏填写的金额为准，单位为美元（USD）。本条所述费用覆盖{{ref:2}}的拍摄服务与{{ref:3}}的交付内容；预订信息栏未载明的项目不包含在总价内。

2. 工作室网站公布的价格均为"起步价"，实际价格以预订信息栏为准。双方签署后价格不再变动，除甲方依{{ref:4}}另行要求或双方书面另行约定外。

3. 余款支付期限：

　毕业照、全家福、形象照 / 个人写真：拍摄当日开拍前付清。
　婚礼跟拍、婚纱摄影：最晚在拍摄日前 ${T.pay.balance_days_before_wedding} 天付清。

4. 甲方可以要求分期支付余款，由乙方书面确认分期安排；乙方不因分期加收任何费用。

5. 余款未按期支付的，乙方会先联系甲方。在余款付清之前，乙方可以依{{ref:15}}暂缓交付成片，但已拍摄的文件会予以保存，不会删除。

6. 下列费用由甲方承担，乙方会在产生之前告知金额：场地许可费、门票、停车费、超出预订信息栏所载路程范围的路程费，以及甲方另行要求的妆发、道具或场地租金。

7. **销售税。** 总价是否含加州销售税，以预订信息栏的勾选为准。销售税仅就实物商品加收——实体相册、冲印、U 盘等——且乙方在收费前告知金额。加州对以网络交付的数字文件是否征税尚无定论，本合同不作征税的推定。`,
    },
  },

  // ---------------------------------------------------------------------------
  // 6. The clause the commercial design rests on. Cal. Civ. Code §1671(d) makes a
  // forfeited deposit on consumer services presumptively void, so this is a
  // capped reservation fee and the clause recites why the amount is a fair
  // estimate of the studio's loss — the held date, the enquiries turned away,
  // the preparation already done. Resolution 3 (EN) supplies the cap, which the
  // Chinese draft lacked entirely, letting it keep more than the English allowed
  // on any package over a thousand dollars.
  //
  // The Chinese carries two things the English does not need: it excludes the PRC
  // 定金 doctrine by name, because a Chinese-speaking consumer reads 预订金
  // through that lens, and it says which law decides the question. Both are
  // load-bearing, so the English states the same substance rather than leaving
  // the Chinese reader better informed than the English one.
  //
  // Initials: resolution 43.
  // ---------------------------------------------------------------------------
  {
    id: "retainer",
    initials: true,
    en: {
      title: "The booking retainer — the part Jake keeps",
      body: `To hold your date you pay a booking retainer of ${T.retainer.pct}% of the package price. It is never more than $${T.retainer.cap}, whatever the package costs. The amount is written on the first page.

The retainer is not an extra charge. It counts towards the package price, so the balance is simply the rest.

Jake earns the retainer when he accepts your booking. From that moment he stops offering your date to anyone else, turns down other enquiries for it, and starts the work that comes before the shoot — talking it through with you, scouting, planning the day. If the booking then falls away late, that date usually cannot be sold again.

Both of us agree that the real cost to the studio of a lost date is hard to work out exactly — now, at signing, and afterwards. It depends on who else asked for that date and when, and on how much had already been done. Both of us agree that ${T.retainer.pct}% of the package price, capped at $${T.retainer.cap}, is a fair and reasonable estimate of that cost. That is why the retainer is set at this amount, and why it is not set higher.

The retainer is not a penalty. Whatever the reason a booking ends, the retainer is the most Jake will ever claim from you: he will not keep it and also ask you for the balance, or for anything else.

What happens to the retainer if the booking ends is set out in {{ref:9}}: when it comes back to you in full, when you can choose between a credit and cash, and when Jake keeps it.

If you are reading this alongside the Chinese version: the Chinese says the retainer is not a 定金 in the sense Chinese law gives that word, and that is accurate. This agreement is governed by California law ({{ref:23}}). Under it the retainer is a capped reservation fee, so the Chinese-law rules about a 定金 — double return by the party who received it, and the statutory ceiling on how large one may be — do not apply to it.

Client initials, confirming you have read this clause: ____________`,
    },
    zh: {
      title: "预订金（档期保留费）",
      body: `1. 甲方在签署本合同时支付服务总价的 ${T.retainer.pct}% 作为预订金，且无论总价多少，预订金均不超过 US$${T.retainer.cap}；具体金额见预订信息栏。乙方收到预订金后，为甲方锁定该档期。

2. 预订金不是额外收费，计入服务总价，余款即为总价减去预订金后的部分。

3. 预订金的作用是保留档期。乙方锁定该档期后，不再向他人提供同一时段，会谢绝同一时段的其他委托，并开始拍摄前的沟通、踩点和准备工作。甲方如在临近拍摄日时取消，该档期通常已无法再次订出。

4. 双方确认：乙方因档期落空而产生的实际损失——已经锁定且很可能无法再次订出的档期、已经谢绝的其他委托、已经投入的准备时间——在签约时难以准确计算，事后也难以精确举证。双方经协商，认为以服务总价的 ${T.retainer.pct}%（上限 US$${T.retainer.cap}）作为该损失的合理预估是公平的。预订金定于此数额而不更高，原因即在此。

5. 预订金不是罚款。无论因何原因终止，乙方向甲方主张的金额都以预订金为上限；乙方不会在保留预订金的同时，再要求甲方支付余款或其他任何赔偿。

6. 预订金何时全额退还、何时由甲方在抵用额度与现金之间选择、何时由乙方保留，见{{ref:9}}。

7. 本合同所称"预订金"，仅指甲方为保留拍摄档期而支付的款项，性质上是有上限的档期保留费。它不是中华人民共和国法律上具有担保性质的"定金"：不适用"收受定金的一方违约应当双倍返还"的规则，也不受"定金数额不得超过主合同标的额百分之二十"的限制。本合同受美国加利福尼亚州法律管辖（见{{ref:23}}），本条的效力依该州法律判断。

8. 甲方确认已阅读并理解本条：甲方签名缩写 ____________`,
    },
  },

  // ---------------------------------------------------------------------------
  // 7. Resolution 35: the anti-fraud warning existed in English only, and the
  // review called it the clause most likely to actually protect a client — a
  // photography booking is a standing invoice-fraud target. Resolution 34: a
  // dated receipt for every payment including cash, and Jake absorbs the app's
  // goods-and-services fee. Resolution 33 (ZH, both): a stated number of days to
  // put a reversed payment right, instead of "a reasonable chance".
  // ---------------------------------------------------------------------------
  {
    id: "how-to-pay",
    initials: false,
    en: {
      title: "How you can pay",
      body: `Pay in whatever way suits you. The payee is Jake Yang, trading as JJ Studio. Jake accepts:

 • cash
 • Venmo
 • Zelle
 • a bank transfer or an ACH payment
 • a cheque
 • PayPal, Cash App, Apple Cash, or a card
 • any other method the two of us agree in writing

Jake does not charge you more for choosing one method over another, and he does not add a processing fee.

A few practical points:

 • A payment counts as made when Jake has the cash in hand, or when the money has arrived in the studio's account. Not when it is sent.
 • Jake gives you a dated receipt for every payment, cash included. Ask if one does not arrive. For cash you can instead both sign the payment log at the end of this agreement.
 • If you pay through an app, send it to the studio account or business profile Jake gives you. If the app asks whether the payment is for goods and services, say yes — that is what it is. Jake covers whatever fee the app charges him for that; it is not passed on to you.
 • Zelle payments cannot be reversed once they reach a registered recipient, so check the name you are paying before you send.
 • If a payment is reversed, charged back, bounced or fails, it has not been paid, and you still owe that amount. Jake will tell you and give you at least ${T.pay.reversed_payment_grace_days} days to put it right. If it is still unpaid after that he may release the date.
 • **Pay the studio, never a stranger.** Jake will never ask you to send money to a different name, a new account, or a cryptocurrency address. If a message claiming to be from the studio asks you to, it is not from the studio. Call the studio number on the first page before you send anything.`,
    },
    zh: {
      title: "付款方式",
      body: `1. 收款人为 Jake Yang（JJ Studio）。乙方接受下列任何一种付款方式：

　现金、Venmo、Zelle、PayPal、Cash App、Apple Cash、个人支票、银行转账（ACH 或电汇）、信用卡或借记卡，以及双方以书面（含短信、邮件、微信）同意的其他任何方式。

2. 甲方选择哪一种付款方式，乙方都不加收手续费，也不另收通道费用。

3. 以乙方收到现金、或资金到达乙方账户的时间，为付款完成时间，不以甲方发出的时间为准。

4. 乙方就每一笔款项（含现金）向甲方出具载明日期的收据；未收到收据的，请向乙方索取。现金付款也可以由双方在本合同末尾的"付款记录"栏签字确认。

5. 通过支付应用付款时，请付至乙方指定的工作室账户或商家账户（business profile）；应用询问款项性质时，请选择"商品与服务（goods and services）"——本次交易确属此类。该选项产生的手续费由乙方承担，不转由甲方负担。

6. 使用 Zelle 付款前请先核对收款人信息：按 Zelle 的官方说明，款项一旦到达已注册的收款人账户即无法撤回。

7. 任何一笔付款被撤回、拒付、退单（chargeback）或因账户原因失败的，视为该笔款项未支付，甲方仍应支付该金额。乙方会先通知甲方，并给甲方至少 ${T.pay.reversed_payment_grace_days} 天的补付时间；逾期仍未补付的，乙方有权释放该档期。

8. **款项只付给工作室，不要付给陌生人。** 乙方绝不会要求甲方将款项转入其他姓名、新的账户或任何加密货币地址。如收到自称工作室的消息作此要求，该消息并非来自工作室；请在付款前先拨打预订信息栏所载的工作室电话核实。`,
    },
  },

  // ---------------------------------------------------------------------------
  // 8. Resolution 5 (ZH): unlimited free moves inside twelve months, so the
  // English draft's "one free move, then a new retainer" is gone and the title
  // no longer promises one. Resolution 6 (EN, both): a move asked for too late
  // is a cancellation — the Chinese was silent, which left a Chinese-reading
  // client in an undefined position. Resolution 7 (EN, both): the serious-reason
  // exception is once, and Jake may ask for confirmation.
  //
  // The notice window is not a separate number: it is the point at which a
  // cancellation would start costing you the retainer, so terms.mjs holds it
  // once, under `cancel`. That is also the generous reading — a move is free for
  // as long as a cancellation would have been.
  // ---------------------------------------------------------------------------
  {
    id: "rescheduling",
    initials: false,
    en: {
      title: "Rescheduling",
      body: `Plans change. You can move your date free of charge, as many times as you need to. Jake charges no reschedule fee and asks for no new retainer: the retainer you have already paid moves to the new date in full, and nothing is lost.

A move is free for as long as a cancellation at the same moment would not cost you the retainer: more than ${T.cancel.session.forfeit_at_or_under} days before a graduation, family, portrait or headshot session, and more than ${T.cancel.wedding.forfeit_at_or_under} days before wedding day coverage or a bridal session.

The new date has to be one Jake actually has free, and it has to fall within ${T.reschedule.new_date_within_months} months of the original. The two of you agree it in writing — an email, a text message or a WeChat message all count — and every other term of this agreement carries over to the new date unchanged.

A move asked for later than that is treated as a cancellation under {{ref:9}}. There is one exception: if the reason is illness, injury, a death in the family, or something else that serious, Jake will move the date once at no charge however late you tell him. He may ask for a simple note or confirmation, and whatever you tell him stays private.

If Jake is the one who cannot make the date, {{ref:11}} applies instead, and a move under that clause does not use up the exception in {{self}}.`,
    },
    zh: {
      title: "改期",
      body: `1. 甲方可以免费改期，次数不限。乙方不收改期费，也不要求甲方另付预订金；已付预订金全额顺延至新档期，甲方不损失任何款项。

2. 在同一时点取消尚不致使预订金被乙方保留的期间内提出改期，改期即为免费：毕业照、全家福、形象照 / 个人写真在拍摄日前超过 ${T.cancel.session.forfeit_at_or_under} 天，婚礼跟拍、婚纱摄影在拍摄日前超过 ${T.cancel.wedding.forfeit_at_or_under} 天。

3. 新档期须为乙方确有空档的日期，且应在原定拍摄日起 ${T.reschedule.new_date_within_months} 个月之内。新日期由双方书面确认（短信、邮件、微信均可）；确认后，本合同其余条款对新档期继续适用，内容不变。

4. 晚于上款时间提出改期的，按{{ref:9}}的取消处理。但有一项例外：因生病、受伤、家中亲属去世或其他同等严重的事由需要改期的，无论提前多久通知，乙方都免费为甲方改期一次。乙方可以要求甲方提供简单的说明或证明，甲方所告知的情况乙方予以保密。

5. 因乙方自身原因无法如约到场的，适用{{ref:11}}，且依该条改期不占用{{self}}的上述例外。`,
    },
  },

  // ---------------------------------------------------------------------------
  // 9. The clause the parity review was really about: a session cancelled twenty
  // days out meant the whole retainer kept in English and a full cash refund in
  // Chinese. Resolutions 1 and 2 (ZH) settle the tiers, and the middle tier is a
  // choice the client makes rather than a forfeiture, which is what §1671(d)
  // rewards. Resolution 4 (ZH, both) adds the mitigation refund: if Jake
  // re-books the date he refunds the matching part. The English was both harsher
  // and legally weaker without it.
  //
  // Initials: resolution 43 — the most contested term carried none in Chinese.
  // ---------------------------------------------------------------------------
  {
    id: "cancelling",
    initials: true,
    en: {
      title: "Cancelling",
      body: `You can cancel at any time. Tell Jake in writing — an email, a text message or a WeChat message is fine — and the day he receives it is the day that counts.

What happens to the retainer depends on when you tell him.

 • **More than ${T.cancel.session.full_refund_over} days before a session, or more than ${T.cancel.wedding.full_refund_over} days before wedding day coverage or a bridal session.** The retainer comes back to you in full.

 • **Between ${T.cancel.session.credit_from} and ${T.cancel.session.credit_to} days before a session, or between ${T.cancel.wedding.credit_from} and ${T.cancel.wedding.credit_to} days before wedding day coverage or a bridal session.** You choose, and it is your choice rather than Jake's. Either the retainer becomes a studio credit for its full amount, good for ${T.cancel.credit_valid_months} months and usable on any booking by you or by someone you name; or Jake returns ${T.cancel.credit_pct_cash_alternative}% of it to you in cash and keeps the rest.

 • **${T.cancel.session.forfeit_at_or_under} days or fewer before a session, or ${T.cancel.wedding.forfeit_at_or_under} days or fewer before wedding day coverage or a bridal session.** Jake keeps the retainer, as the estimate of his loss the two of us agreed in {{ref:6}}.

If Jake re-books your date at a comparable price after you cancel, he does not keep money for a loss he did not have. He returns the part of the retainer the new booking covers, or turns it into a credit on the same terms if you would rather have that.

In every case, anything you have already paid above the retainer comes back to you in full within ${T.pay.refund_days} days, however late you cancel.

The retainer is the only amount you owe if you cancel. Jake will not ask you for the balance, and he will not charge a separate cancellation fee on top.

If Jake has to cancel, {{ref:11}} applies instead.

Client initials, confirming you have read this clause: ____________`,
    },
    zh: {
      title: "取消",
      body: `1. 甲方可以随时取消。请以书面方式通知乙方（短信、邮件或微信均可），以乙方收到通知的日期为准。

2. 预订金的处理，按甲方通知的时间分为三种情形：

　(a) **毕业照、全家福、形象照在拍摄日前超过 ${T.cancel.session.full_refund_over} 天，或婚礼跟拍、婚纱摄影在拍摄日前超过 ${T.cancel.wedding.full_refund_over} 天取消：** 预订金全额退还。

　(b) **毕业照、全家福、形象照在拍摄日前 ${T.cancel.session.credit_from} 至 ${T.cancel.session.credit_to} 天（含两端）取消，或婚礼跟拍、婚纱摄影在拍摄日前 ${T.cancel.wedding.credit_from} 至 ${T.cancel.wedding.credit_to} 天（含两端）取消：** 由甲方选择，不由乙方决定。甲方可以选择将预订金全额转为 ${T.cancel.credit_valid_months} 个月内有效的抵用额度，可用于任何项目，也可以由甲方指定的他人使用；也可以选择由乙方退还预订金的 ${T.cancel.credit_pct_cash_alternative}%，余下部分由乙方保留。

　(c) **毕业照、全家福、形象照在拍摄日前 ${T.cancel.session.forfeit_at_or_under} 天（含）以内，或婚礼跟拍、婚纱摄影在拍摄日前 ${T.cancel.wedding.forfeit_at_or_under} 天（含）以内取消：** 预订金由乙方保留，作为双方在{{ref:6}}确认的损失预估。

3. 甲方取消后，乙方如将原档期以相近价格重新订出，则乙方不就并未发生的损失收取款项：乙方按新订单覆盖的部分退还相应的预订金，甲方愿意的话也可以按同样条件转为抵用额度。

4. 甲方已支付的、超出预订金的部分，无论取消时间早晚，均在 ${T.pay.refund_days} 天内全额退还。

5. 取消时甲方应付的款项以预订金为限。乙方不会要求甲方支付余款，也不会另收取消费。

6. 因乙方原因取消的，适用{{ref:11}}。

7. 甲方确认已阅读并理解本条：甲方签名缩写 ____________`,
    },
  },

  // ---------------------------------------------------------------------------
  // 10. Resolution 9 (ZH): the wait before a no-show is declared, and two
  // attempts to make contact first. Under the English draft Jake could leave
  // fifty minutes in; under the Chinese that was a breach. Sixty minutes and two
  // attempts is the client-protective answer and the one Jake would actually do.
  // ---------------------------------------------------------------------------
  {
    id: "late-and-no-shows",
    initials: false,
    en: {
      title: "Running late, and no-shows",
      body: `Jake waits. If you are running late, tell him and he will make the most of the time he has.

 • He will wait ${T.day.free_wait_minutes} minutes past the start time at no charge, and still deliver the full retouched count.
 • The session still ends at the booked finish time. Lost time is not added on at the end, because Jake may have another booking after yours. He will deliver the best frames he got, and the retouched count may come out lower than the number on the first page if there was not enough time to shoot it.
 • If you have not arrived ${T.day.no_show_after_minutes} minutes after the start time and Jake cannot reach you, that counts as a no-show and he may leave. Before he treats it as one he will make at least ${T.day.contact_attempts} attempts to reach you, by different means — a call, a text message, WeChat.
 • A no-show is treated as a cancellation on the day under {{ref:9}}, so Jake keeps the retainer and nothing further is owed. If you had already paid the full price, he keeps the retainer and returns the rest to you within ${T.pay.refund_days} days.

Wedding day coverage works differently. Jake arrives at the agreed time and stays for the coverage booked. The running order of the day is yours or the venue's, and he works to it. If the day itself runs long, {{ref:4}} applies.`,
    },
    zh: {
      title: "迟到与不到场",
      body: `1. 乙方按约定时间到场并等候。甲方如将迟到，请及时告知，乙方会在剩余时间内尽力完成拍摄。

2. 甲方迟到在 ${T.day.free_wait_minutes} 分钟以内的，乙方不加收费用，仍按约定张数交付。

3. 拍摄结束时间不因甲方迟到而延后——乙方当日可能另有预约。乙方交付已拍到的最佳画面；现场时间不足的，精修张数可能少于预订信息栏所载数量。

4. 甲方迟到超过 ${T.day.no_show_after_minutes} 分钟且乙方无法与其取得联系的，视为当日不到场，乙方可以离场。认定不到场之前，乙方会以不同方式（电话、短信、微信）至少尝试联系甲方 ${T.day.contact_attempts} 次。

5. 当日不到场按{{ref:9}}的当日取消处理：乙方保留预订金，甲方无需再支付其他款项。甲方已付全款的，乙方保留预订金，其余部分在 ${T.pay.refund_days} 天内退还。

6. 婚礼跟拍另按下列方式处理：乙方按约定时间到场，并完成约定的覆盖时段；当日行程以甲方或场地方的安排为准，乙方配合执行。当日需要延长拍摄的，适用{{ref:4}}。`,
    },
  },

  // ---------------------------------------------------------------------------
  // 11. Resolution 27: the English draft's structure with the Chinese draft's
  // triggers. A substitute is offered for a wedding or a bridal session only —
  // a portrait session moves instead — the client may always refuse the
  // substitute and take everything back, retainer included, and Jake stays
  // responsible for the substitute's delivery and for the licence. Equipment
  // failure and a traffic accident are triggers only the Chinese had.
  // ---------------------------------------------------------------------------
  {
    id: "jake-cannot-be-there",
    initials: false,
    en: {
      title: "If Jake cannot be there",
      body: `Jake is one person. Very rarely something stops him: illness, injury, a family emergency, a traffic accident, or equipment failure he cannot work around.

If that happens:

 • He tells you as soon as he possibly can.
 • For a session, he offers you the earliest dates he has free and the retainer moves across. No charge, and it does not use up the late-notice exception in {{ref:8}}.
 • For wedding day coverage or a bridal session on a fixed date, he will also try to find another photographer of comparable standard, at no extra cost to you. You do not have to accept them. If you say no, or if he cannot find anyone, he returns everything you have paid, retainer included, within ${T.pay.refund_days} days.
 • Where another photographer covers the day, Jake remains responsible for delivering the photographs under {{ref:15}}, and your licence under {{ref:17}} is unchanged.

A refund of everything you have paid is the most Jake owes you in this situation, and the limit is explained in {{ref:22}}.`,
    },
    zh: {
      title: "乙方无法如约到场",
      body: `1. 乙方因生病、受伤、家庭紧急情况、交通事故或无法替代的设备故障不能到场的，会在知悉后第一时间通知甲方。

2. 毕业照、全家福、形象照等拍摄：乙方向甲方提供最近的空档日期供甲方选择，预订金全额顺延，不加收任何费用，且不占用{{ref:8}}的迟通知例外。

3. 婚礼跟拍、婚纱摄影等日期固定的拍摄：乙方另会尽力安排一位水平相当的摄影师代为拍摄，不向甲方加收费用。是否接受由甲方决定；甲方不接受，或乙方未能安排到合适人员的，乙方将甲方已支付的全部款项（含预订金）在 ${T.pay.refund_days} 天内全额退还。

4. 由他人代为拍摄的，乙方仍按{{ref:15}}对成片交付负责，甲方依{{ref:17}}取得的使用许可不受影响。

5. 发生本条情形时，乙方的赔偿责任以退还甲方已支付的全部款项为上限，另见{{ref:22}}。`,
    },
  },

  // ---------------------------------------------------------------------------
  // 12. Resolution 25 (EN): the backup warranty is qualified — dual cards where
  // the camera allows it, for weddings, and two copies before any card is
  // reused. An unqualified warranty on every shoot is one the equipment cannot
  // always keep. Resolution 26 takes neither draft: the English let Jake choose
  // the remedy and the Chinese made a refund primary, so the *client* chooses,
  // which is more generous than either.
  // ---------------------------------------------------------------------------
  {
    id: "equipment-and-backups",
    initials: false,
    en: {
      title: "Equipment and backups",
      body: `Jake works with two camera bodies, more than one lens, and spare lights, batteries and memory cards. For a wedding, where the camera allows it, he records to two cards at the same time. He copies every card to at least two separate places before any card is reused.

Equipment still fails sometimes, and memory cards very occasionally fail.

 • If a camera or a light fails during the shoot, Jake switches to his backup and carries on.
 • If files are lost in spite of the backups — equipment failure, a corrupted file, theft, or something else nobody saw coming — Jake tells you straight away. Then you choose: either a reshoot at no charge, or a refund of the share of the price that covers the lost work. It is your choice, not his.
 • A wedding day cannot be reshot. If part of one is lost, you get back the amount you paid for the part that was lost.
 • Jake will not tell you an image was never taken when it was. If something goes wrong, you will hear it from him.

Beyond this, what Jake owes is limited by {{ref:22}}.`,
    },
    zh: {
      title: "器材与备份",
      body: `1. 乙方配备两台机身、多支镜头，以及备用灯具、电池和存储卡。婚礼跟拍在机身支持的情况下双卡同步记录。每张存储卡在重复使用之前，乙方会先将文件转存到至少两处独立位置。

2. 器材仍有发生故障的可能，存储卡也偶有损坏。

3. 拍摄过程中相机或灯具发生故障的，乙方立即改用备用器材继续拍摄。

4. 虽经备份仍发生文件丢失的——设备故障、文件损坏、失窃或其他不可预见的原因——乙方立即告知甲方，并由甲方选择：免费补拍，或退还与丢失部分相对应的款项。选择权在甲方，不在乙方。

5. 婚礼当日无法补拍。婚礼跟拍部分内容丢失的，乙方退还甲方就该部分已支付的款项。

6. 乙方不会把实际已拍到的画面说成未曾拍到。出现任何问题，乙方都会主动告知甲方。

7. 超出本条范围的赔偿责任，依{{ref:22}}的上限处理。`,
    },
  },

  // ---------------------------------------------------------------------------
  // 13. Resolution 29 (EN, both): weather was stated in English only, so a
  // Chinese-reading couple could have demanded a reschedule for light rain and a
  // wedding day had no stated rule at all. Resolution 30 (ZH) puts the venue's
  // refusal here too, as a free reschedule with the retainer carried over — a
  // venue saying no is usually nobody's fault, least of all the client's.
  // ---------------------------------------------------------------------------
  {
    id: "weather",
    initials: false,
    en: {
      title: "Weather and outdoor sessions",
      body: `Outdoor sessions depend on the weather.

If the weather would make a session unsafe, or would plainly ruin the photographs — heavy rain, high wind, lightning, dangerous heat, serious smoke or poor air quality — either of us can call it off, right up to the start time, at no charge. You move to the next date you both have free and the retainer moves with you. There is no limit on weather moves, and a weather move never uses up the late-notice exception in {{ref:8}}.

Light rain and grey skies are not grounds to call it off. They often photograph beautifully, and Jake will tell you honestly what he thinks.

A wedding day goes ahead whatever the weather. Jake will be there, and he will work with whatever the day gives him.

Getting into the location is your side of it — permits, permission, entry. If a venue or an authority turns the shoot away, neither of us has broken this agreement and it is not a cancellation: {{ref:20}} sets out what happens, and the move itself is a free one under {{ref:8}}.`,
    },
    zh: {
      title: "天气与外景",
      body: `1. 外景拍摄受天气影响。

2. 天气导致拍摄不安全，或明显影响成片效果的——大雨、强风、雷电、高温、严重烟霾或空气质量不佳——任何一方都可以在拍摄日前或当日开拍前提出取消当日拍摄，不收取任何费用。双方改到都有空档的下一个日期，预订金全额顺延。因天气改期的次数不受限制，也不占用{{ref:8}}的迟通知例外。

3. 小雨和阴天不属于可以取消当日拍摄的情形——这类天气往往出片效果很好，乙方会把自己的判断如实告知甲方。

4. 婚礼跟拍当日无论天气如何都照常进行。乙方会到场，并在当日条件下尽力拍摄。

5. 拍摄场地的进入许可由甲方负责取得。因场地方或主管部门拒绝进入而无法按计划拍摄的，任何一方均不构成违约，也不按取消处理：具体处理见{{ref:20}}，改期本身按{{ref:8}}免费办理。`,
    },
  },
];
