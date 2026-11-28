/**
 * The front matter: the title, the draft notice, and the booking page.
 *
 * The booking page is the only part of the document where a digit is the text rather than a
 * term — a form blank, a tick-box, a row of a table. The build's lint exempts those lines
 * and nothing else, so the retainer parenthetical in the money block interpolates from `T`
 * and cross-references with `{{ref:6}}` like any clause.
 *
 * The notice says what is now true and no more. The previous one said the two versions
 * promised different money and that the parity review had returned UNSAFE; both versions
 * now render from one source, so that notice would itself be the inaccurate thing in the
 * document. What a build still cannot check is whether the Chinese prose says what the
 * English prose says, so the notice says that instead.
 */

import { T } from "./terms.mjs";

export default {
  en: `# JJ Studio — Photography Services Agreement

> ## DRAFT — NOT FOR SIGNATURE
>
> **This is a template drafted by an AI assistant, not by a lawyer, and it is not legal
> advice.** It must be reviewed by a licensed California attorney before anyone signs it.
>
> Both language versions of this agreement are generated from a single source, so they
> share one set of numbers: an amount, a percentage or a deadline cannot differ between
> them, because there is only one of it. The build refuses to render the document if a
> clause is missing a language, if a figure has been typed into the prose instead of coming
> from the shared source, or if a cross-reference points at a clause that does not exist.
>
> **What that does not establish is whether the Chinese prose says what the English prose
> says.** No build can check that. It needs a bilingual reader, and until one has gone
> through both versions clause by clause, neither should be relied on as a translation of
> the other.
>
> Decisions that are the studio's to make, rather than anything missing from the text, are
> listed in [\`OWNER-DECISIONS.md\`](OWNER-DECISIONS.md). Every blank marked \`____\` must be
> filled before use.

JJ STUDIO — PHOTOGRAPHY SERVICES AGREEMENT

**The studio**
Jake Yang, doing business as JJ Studio ("Jake", "the studio", "we")
Address: ______________________________________________
Email: ____________________________  Phone: ____________________________

**The client**
Name: ______________________________________________ ("you")
Address: ______________________________________________
Email: ____________________________  Phone: ____________________________
If the client is under ${T.minors.client_guardian_signature_under} — parent or guardian name: ______________________________

Date of this agreement: ____________________

**THE BOOKING**

Service booked (tick one):
☐ Graduation portraits   ☐ Wedding day coverage   ☐ Bridal portraits
☐ Family portraits       ☐ Portrait / headshot    ☐ Other: ____________________

Date of the shoot: ____________________   Start time: ____________________

What is booked:
 • Hours of coverage (family sessions, wedding day coverage): ____________________
 • Number of looks (bridal portraits): ____________________
 • Number of people being photographed: ____________________

Location or locations: ______________________________________________
Backup location, or the wet-weather plan: ______________________________________
Who to ask for on arrival, and how to get in: ______________________________________

Travel: included within ______ miles of ______________________. Agreed travel amount beyond that: $____________

**MONEY**

Package price: $____________
 ☐ This price includes California sales tax   ☐ This price excludes sales tax (see {{ref:5}})

Booking retainer, due now to hold the date: $____________
 (${T.retainer.pct}% of the package price, and never more than $${T.retainer.cap} — see {{ref:6}})

Balance: $____________  due on or before ____________________

Anything else agreed — hair and make-up, extra looks, venue or travel costs:
______________________________________________________________
______________________________________________________________

**WHAT YOU RECEIVE**

Retouched frames included: ____________
All original files included: ☐ yes  ☐ no
Target delivery date: ____________________ (see {{ref:15}})

Portfolio and promotional use (see {{ref:18}}): ☐ yes  ☐ no
 (Saying no does not change the price and does not change the service.)

Your booking is confirmed when this agreement is signed **and** the retainer has reached Jake. Until both have happened the date is not held, and Jake may still take another booking for it.`,

  zh: `# JJ Studio 摄影服务合同

> ## 草稿 —— 请勿签署
>
> **本文件由 AI 助手起草，起草人不是律师，内容不构成法律意见。** 签署前必须经加利福尼亚州执业律师审阅。
>
> 本合同的中文版与英文版由同一份底稿生成，共用同一组数字：任何金额、比例或期限都不可能在两个版本之间出现差异，因为它只存在一处。如有条款缺少某一语言版本、有数字被直接写进条文而未取自共用底稿，或有条款引用指向不存在的条款，生成程序会拒绝输出文件。
>
> **但这并不能证明中文条文与英文条文表达的是同一件事。** 任何程序都无法代为核对这一点，需要同时精通中英文的人逐条审阅。在完成这一审阅之前，任何一个版本都不应被当作另一个版本的译本使用。
>
> 属于工作室自行决定的事项（而非文本的缺漏）列于 [\`OWNER-DECISIONS.md\`](OWNER-DECISIONS.md)。所有标注 \`____\` 的空格必须在使用前填写。

JJ Studio 摄影服务合同

本合同由以下双方于 ______ 年 ____ 月 ____ 日签订：

**甲方（委托方 / 客户）**
姓名：__________________　　电话：__________________
邮箱：__________________　　微信 / 其他联系方式：__________________
地址：____________________________________________
甲方未满 ${T.minors.client_guardian_signature_under} 周岁的，父母 / 法定监护人姓名：__________________

**乙方（服务方 / 摄影师）**
Jake Yang，以 JJ Studio 名义经营
地址：____________________________________________
电话：__________________　　邮箱：__________________
Instagram：@jjstudio.photography

── 本次预订信息 ──────────────────────────────

拍摄项目（勾选一项）：
　□ 毕业照　　□ 婚礼跟拍　　□ 婚纱摄影　　□ 全家福
　□ 形象照 / 个人写真　　□ 其他：__________________

拍摄日期：______ 年 ____ 月 ____ 日　　开始时间：__________

预订内容：
　覆盖时长（全家福、婚礼跟拍）：__________________
　造型套数（婚纱摄影）：__________________
　被摄人数：__________________

拍摄地点：________________________________________
备用地点 / 雨天方案：______________________________
到场后联系何人、如何进入：__________________________

路程：预订信息所载地点 ______ 英里以内含在总价中；超出部分双方约定的路程费：US$ __________

── 费用 ──────────────────────────────────

服务总价：US$ __________（美元）
　□ 已含加州销售税　□ 不含加州销售税（见{{ref:5}}）

预订金（签署时支付，用于锁定档期）：US$ __________
　（总价的 ${T.retainer.pct}%，且不超过 US$${T.retainer.cap}——见{{ref:6}}）

余款：US$ __________　　应付日期：______ 年 ____ 月 ____ 日

其他约定（妆发、加套数、场地费、路程费等）：
____________________________________________________________
____________________________________________________________

── 交付 ──────────────────────────────────

精修张数：__________　　底片（全部原始文件）全给：□ 是　□ 否
预计交付日期：______ 年 ____ 月 ____ 日（见{{ref:15}}）

作品展示授权（见{{ref:18}}）：□ 同意　□ 不同意
　（选"不同意"不影响价格，也不影响服务内容。）

──────────────────────────────────────────

甲方签署本合同**并且**乙方收到预订金后，本次预订即告确认。在两者都完成之前，该档期不予保留，乙方仍可以接受同一档期的其他委托。`,
};
