/**
 * The signature block, the payment log, and the closing notice.
 *
 * Both languages, from one source, like everything else. Three things here were findings of
 * the parity review rather than drafting choices:
 *
 *   • The initials. The English draft took the client's initials on the retainer and on
 *     cancelling; the Chinese took them on the retainer alone (resolution 43). The two most
 *     contested terms in the agreement now carry an acknowledgement in both versions.
 *
 *   • The portfolio ticks. Opt-in, and one box per use, so the signature page matches
 *     the "portfolio-use" clause rather than a single blanket yes (resolutions 20 and 21).
 *
 *   • The language box. The Chinese draft asked the parties to write the governing language
 *     into a blank and then left the blank empty, which meant the one term that decides how
 *     every other term is read was unfilled in the version a Chinese-reading client would
 *     sign. It is now fixed by `T.governing.language` and there is nothing to tick.
 *
 * Form blanks, tick-boxes and table rows are exempt from the digit lint — a digit there is
 * the text, not a term. Everything else obeys the same rules as a clause body, including
 * `{{ref:N}}` for every cross-reference. `{{self}}` does not work here: the back matter is
 * not a clause and has no number of its own.
 */

import { T } from "./terms.mjs";
import { GOVERNING } from "./clauses-14-25.mjs";

export default {
  en: `SIGNATURES

Before you sign, please confirm:

Client initials — I have read {{ref:6}} (the booking retainer) and {{ref:9}} (cancelling), and I understand what happens to the retainer if I cancel: ____________

Portfolio and promotional use ({{ref:18}}) — tick every use you agree to. Leaving them all blank is a no. The price, the deliverables and the service are the same either way, and Jake will not ask again.
 ☐ the JJ Studio website
 ☐ Jake's portfolio, shown to people thinking of booking
 ☐ the studio's social media accounts
 ☐ a printed sample album
 ☐ photography awards and industry exhibitions
 ☐ No — please keep these photographs private.

Images you would rather Jake did not use, if any: ______________________________________

Photographs of anyone under ${T.minors.permission_required_under} ({{ref:18}} and {{ref:19}}) — fill this in only if a child is being photographed:
 ☐ Yes, portfolio use of photographs of my child is permitted.
 ☐ No.
 Parent or guardian initials: ____________

Language ({{ref:25}}) — both versions are meant to say the same thing. If a difference is ever found between them, the ${GOVERNING.en} version governs. There is nothing to tick here; the agreement fixes it.


THE CLIENT

Signature: ______________________________________

Print name: ______________________________________

Date: ____________________


PARENT OR GUARDIAN
(required if the client is under ${T.minors.client_guardian_signature_under}, and for portfolio use of photographs of a child)

Signature: ______________________________________

Print name: ______________________________________

Relationship to the client or child: ______________________________

Date: ____________________


JJ STUDIO

Signature: ______________________________________

Print name: Jake Yang, doing business as JJ Studio

Date: ____________________


PAYMENT LOG

Jake gives you a dated receipt for every payment. For a payment in cash, both of us sign this table instead — see {{ref:7}}.

| Date | Amount (USD) | Method | What it was for (retainer / balance / other) | Client | Jake |
|------|--------------|--------|----------------------------------------------|--------|------|
|      |              |        |                                              |        |      |
|      |              |        |                                              |        |      |
|      |              |        |                                              |        |      |
|      |              |        |                                              |        |      |


Each of us keeps a signed copy. A scan, a photograph of the signed pages, a signed PDF, or an electronic signature counts as the real thing — see {{ref:24}}.

Your booking is confirmed once this agreement is signed by both of us and the retainer has reached the studio.


### Notice

THIS IS NOT LEGAL ADVICE, AND THIS DOCUMENT HAS NOT BEEN REVIEWED BY A LAWYER.

This agreement was drafted by a non-lawyer — assembled by an AI assistant from general research and from JJ Studio's own pricing decisions. No attorney has read it. Parts of it may be unenforceable in California. Have a licensed California attorney read it before using it with a client.

One clause needs a lawyer's eye in particular. The booking retainer in {{ref:6}} depends on California Civil Code §1671(d), which applies a strict standard to consumer contracts for services bought for personal, family or household use — which is what a wedding, a graduation or a family portrait is. Under that standard a kept deposit can be void if it operates as a penalty rather than as a fair estimate of the studio's actual loss. It is drafted to meet that standard, but whether it does is a question for a licensed California attorney, not for this document.

About the two versions. Both are generated from one source. Every amount, percentage and period in this agreement is defined once and rendered into both languages, and the build refuses to produce either version if a clause is missing from one of them, if a number has been typed into the prose, or if a cross-reference points at a clause that does not exist. That is what guarantees the two documents cannot promise different money on the same facts — which an earlier pair of drafts did, in forty-five places.

It guarantees nothing about the words. No automated check can show that the Chinese prose says what the English prose says, and none of the checks in this build tried. That needs a bilingual reader — ideally an attorney who practises in California and reads both languages, or a professional legal translator working alongside one. The ${GOVERNING.en} version governs under {{ref:25}} if a difference is ever found, which settles how the agreement is read; it does not make the difference acceptable, and it is not a substitute for having the translation checked.

Do not treat the research behind this draft as settled law. Several points could not be verified from a primary source, including the retainer percentages working photographers typically charge, the business-use rules of individual payment apps, and whether California sales tax applies to delivered digital photographs. Those are open questions, not answers.

Either of us may take our own legal advice before signing.`,

  zh: `── 签署 ──────────────────────────────────────

签署前请确认：

甲方签名缩写——本人已阅读{{ref:6}}（预订金）与{{ref:9}}（取消与不到场），并理解取消时预订金的处理方式：____________

作品展示授权（{{ref:18}}）——请逐项勾选同意的用途；全部留空视为不同意。同意与否，价格、交付内容和服务标准完全相同，乙方也不会再次询问。
 ☐ JJ Studio 网站
 ☐ 乙方作品集（向有意预订的客户展示）
 ☐ 工作室社交媒体帐号
 ☐ 线下样片册
 ☐ 摄影评选与行业展示
 ☐ 不同意——请不要公开展示本次拍摄的照片。

希望乙方不予使用的照片（如有）：______________________________________

未满 ${T.minors.permission_required_under} 周岁被摄者的作品展示授权（{{ref:18}}、{{ref:19}}）——仅在有未成年人被拍摄时填写：
 ☐ 同意展示本人子女／被监护人的照片。
 ☐ 不同意。
 父母／法定监护人签名缩写：____________

语言版本（{{ref:25}}）——两个版本的内容应当一致。如出现不一致，以${GOVERNING.zh}版本为准。本项无需勾选，已由本合同确定。


甲方（客户）

姓名（正楷）：__________________________

签名：__________________________　日期：______ 年 ____ 月 ____ 日


父母／法定监护人
（甲方未满 ${T.minors.client_guardian_signature_under} 周岁时须一并签署；未成年人照片的展示授权亦须由其签署）

姓名（正楷）：__________________________　与甲方或被摄者的关系：____________

签名：__________________________　日期：______ 年 ____ 月 ____ 日


乙方（服务方）

Jake Yang，代表 JJ Studio

签名：__________________________　日期：______ 年 ____ 月 ____ 日


── 付款记录 ──────────────────────────────────

乙方对每一笔付款出具载明日期的收据。以现金付款时，双方在本栏签字确认，见{{ref:7}}。

| 日期 | 金额（USD） | 方式 | 用途（预订金／余款／其他） | 甲方签字 | 乙方签字 |
|------|------------|------|--------------------------|---------|---------|
|      |            |      |                          |         |         |
|      |            |      |                          |         |         |
|      |            |      |                          |         |         |
|      |            |      |                          |         |         |


双方各自保存一份已签署的副本。扫描件、签署页照片、已签署的 PDF 或电子签名，均与原件具有同等效力，见{{ref:24}}。

本合同经双方签署、且预订金到达乙方之后，本次预订方告确认。


### 声明

⚠ 重要提示：本文件不是法律意见，也未经律师审阅。

本合同由非律师起草——由 AI 助手根据公开资料和 JJ Studio 自己的定价决定整理而成，没有任何律师读过。其中部分条款在加州可能无法执行。在用于任何一次真实预订之前，必须交由在加利福尼亚州持证的律师审阅。

其中一条尤其需要律师过目：{{ref:6}}的预订金取决于加州 Civil Code §1671(d)。该条对为个人、家庭或家用目的购买服务的消费者合同适用严格标准，而婚礼、毕业照和全家福正属于此类。按该标准，被没收的定金如果具有惩罚性质，而不是对工作室实际损失的合理估算，可能被认定无效。{{ref:6}}是按该标准起草的，但它是否满足该标准，要由在加州持证的律师判断，不由本文件判断。

关于两个版本：两个版本由同一份源文件生成。本合同的每一笔金额、每一个百分比、每一个期限都只定义一次，再分别渲染进两种语言；如果某一条缺少其中一种语言、如果数字被直接写进条文、或者交叉引用指向不存在的条款，构建程序会拒绝输出任何一个版本。这保证了两份文件不可能在同一事实上承诺不同的金额——而此前的一对草稿在四十五处做到了这一点。

但这并不保证文字相同。没有任何自动检查能够证明中文条文与英文条文说的是同一件事，本次构建中的检查也都没有尝试过。这需要能读两种语言的人来做——最好是在加州执业且通晓中文的律师，或者与这样的律师协同工作的专业法律翻译。{{ref:25}}约定出现不一致时以${GOVERNING.zh}版本为准，这解决的是合同如何解释的问题，并不意味着不一致本身可以接受，也不能代替对译文的核对。

本合同所依据的研究不应被视为确定的法律结论。其中若干事项未能取得第一手来源的核实，包括摄影师通常收取的预订金比例、各家支付应用关于商业用途的规则，以及加州销售税是否适用于以数字形式交付的照片。这些都是尚未解决的问题，不是答案。

本合同签署之前，甲乙双方都可以自行咨询律师。`,
};
