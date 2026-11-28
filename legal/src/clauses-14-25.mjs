/**
 * Clauses 14–25: force majeure through to the small print.
 *
 * The second half of the agreement, both languages in the same entry. See ./clauses.mjs for
 * the editing rules and ./RESOLUTIONS.md for how each of the parity review's 45 divergences
 * was decided — where a clause below departs from the old English draft, it is because the
 * resolution table said the Chinese draft's rule won.
 *
 * Three things in this file are worth knowing before editing it:
 *
 *   • "originals" carries the scope of 底片全给 — every original file, no culling. The
 *     English draft reserved a right to remove plainly unusable frames; the website
 *     publishes 底片全给, and a contract that contradicts the published offer is worse than
 *     either draft. If the culling right ever comes back, the website copy has to change in
 *     the same commit. That clause also carries the definition of retouching, which existed
 *     only in Chinese: undefined, an English-governed client could argue the scope is wider.
 *
 *   • "delivery" is one window for the retouched frames and the originals together, with
 *     money attached to it. The extension and the late remedy are halves of the same rule,
 *     and each draft had only one of them.
 *
 *   • "copyright-and-use" licenses the client's own business use. A headshot on an
 *     employer's staff page is the product; the Chinese draft's personal-use-only limit
 *     would have put the studio's professional client in breach of their own contract.
 */

import { T } from "./terms.mjs";

/**
 * The governing language, rendered. `T.governing.language` is a locale code, not prose, so
 * the clause with id "small-print" names it through this table rather than hard-coding a
 * word that could end up saying English in one version and Chinese in the other — which
 * is the blank the Chinese draft left empty.
 *
 * Exported because the signature page in ./back.mjs states the same thing, and stating it
 * twice from two tables is how the drafts came apart the first time. It lives here rather
 * than in ./terms.mjs because this is where the clause that uses it lives; move it there if
 * terms.mjs ever grows a prose section.
 */
export const GOVERNING = {
  en: { en: "English", zh: "英文" },
  zh: { en: "Chinese", zh: "中文" },
}[T.governing.language];

export default [
  // 14 ------------------------------------------------------------------------
  // Force majeure. One clock in both languages. The Chinese draft's 60-day clock and its
  // right to deduct third-party costs already spent are both gone (resolution 28), and the
  // clause says so, because a client who read the old Chinese draft would expect a
  // deduction.
  {
    id: "force-majeure",
    initials: false,
    en: {
      title: "Things neither of us can control",
      body: `Neither of us is at fault for something genuinely outside our control: a public emergency, a serious outbreak of illness, a wildfire or an earthquake, severe weather, a venue closing, a power cut, a road closure, an evacuation order, or a government restriction on gatherings.

If one of those stops the shoot, the first move is always to reschedule. The retainer and anything else you have paid move to the new date, and the move does not use up your free reschedule under {{ref:8}}.

If no new date works for both of us within ${T.force_majeure.find_date_within_months} months, Jake returns everything you have paid except the retainer, and holds the retainer as a studio credit for a further ${T.force_majeure.retainer_credit_months} months. Nothing is deducted for costs he has already spent on the booking. Neither of us owes the other anything beyond that.`,
    },
    zh: {
      title: "不可抗力",
      body: `1. 任何一方因自身无法控制的事件无法履行本合同的，双方互不承担违约责任。这类事件包括公共紧急状态、传染病流行、重大疾病、山火、地震、恶劣天气、场地被关闭、停电、交通管制、疏散命令，以及政府对聚集活动的限制。

2. 出现上述情况时，双方优先按{{ref:8}}改期。预订金与甲方已支付的其他款项全额顺延至新日期，且该次改期不占用甲方的免费改期次数。

3. 如双方在 ${T.force_majeure.find_date_within_months} 个月内仍无法确定都可行的新日期，乙方退还甲方已支付的全部款项（预订金除外），预订金转为自该日起 ${T.force_majeure.retainer_credit_months} 个月内有效的抵用额度。乙方不从中扣除为本次拍摄已经发生的任何支出。除此之外，双方互不负担其他责任。`,
    },
  },

  // 15 ------------------------------------------------------------------------
  // Delivery. One window for the retouched frames and the originals together (resolution
  // 11), on the English draft's dates (resolution 12), with the extension and the late
  // remedy merged (resolution 13) — each draft had one half of a fair rule. The extension
  // is the studio's, but only forward-looking: a photographer who has already missed the
  // date cannot award himself more time.
  {
    id: "delivery",
    initials: false,
    en: {
      title: "Delivery",
      body: `Jake delivers through an online gallery. You get a link, and you download from it.

Unless the first page says otherwise, the retouched frames and the original files arrive together, in one delivery, within:

 • ${T.deliver.session_days} days — graduation, family, portrait and headshot sessions
 • ${T.deliver.bridal_days} days — bridal portraits
 • ${T.deliver.wedding_days} days — wedding day coverage

These run from the day of the shoot, or from the day the balance is paid if that is later.

If something slips — illness, a heavy month, a technical problem — Jake may extend the window once, by up to ${T.deliver.studio_extension_days} days. He has to tell you before the original window runs out, and he has to give you the new date when he does. Once, not again.

If he goes more than ${T.deliver.late_remedy_after_days} days past the window without telling you why, you can ask for ${T.deliver.late_remedy_pct}% of the package price back, and he will pay it without waiting to be asked twice. You still get the photographs either way.

If you need the images sooner than the window above, ask before the shoot. Rush delivery is sometimes possible for an amount agreed in advance.

You can also ask for the files on a USB drive, or for physical prints. Either costs extra, agreed before Jake orders anything, and {{ref:5}} covers sales tax on anything physical.

The gallery stays open for at least ${T.deliver.gallery_open_days} days. Download everything while it is open and keep your own copy. How long Jake keeps the files after that is in {{ref:21}}.

If the balance has not been paid, Jake may hold delivery until it is — see {{ref:7}}. He keeps everything he shot in the meantime. Nothing is deleted.`,
    },
    zh: {
      title: "成片交付",
      body: `1. 乙方通过在线相册交付，甲方凭链接自行下载。

2. 除"本次预订信息"栏另有约定外，精修成片与全部原始文件在同一次交付中一并交付，交付期限为：
　毕业照、全家福、形象照／个人写真：${T.deliver.session_days} 天；
　婚纱摄影：${T.deliver.bridal_days} 天；
　婚礼跟拍：${T.deliver.wedding_days} 天。

3. 上述期限自拍摄当日起算；余款支付日晚于拍摄日的，自余款支付日起算。

4. 如遇生病、旺季或技术故障等情况确需延期，乙方可以延长一次，最长 ${T.deliver.studio_extension_days} 天。乙方须在原期限届满之前告知甲方，并同时告知新的交付日期。延期以一次为限。

5. 乙方逾期超过 ${T.deliver.late_remedy_after_days} 天且未向甲方作任何说明的，甲方可以要求乙方退还套餐价款的 ${T.deliver.late_remedy_pct}%，乙方应主动及时支付，不以甲方再次催告为前提。无论是否退款，成片与原始文件仍应照常交付。

6. 甲方需要早于上述期限取得成片的，请在拍摄之前提出。乙方在可行时提供加急交付，费用事先商定。

7. 甲方可以另行要求 U 盘或实体冲印，费用另计并在乙方下单之前商定；实体商品的销售税按{{ref:5}}处理。

8. 在线相册自发出日起至少有效 ${T.deliver.gallery_open_days} 天。请甲方在有效期内下载全部文件并自行备份；交付之后的文件保存期限见{{ref:21}}。

9. 余款未付清的，乙方可以按{{ref:7}}暂缓交付。暂缓期间乙方照常保存已拍摄的全部文件，不会删除。`,
    },
  },

  // 16 ------------------------------------------------------------------------
  // The originals. Resolution 15: the English draft's culling right is gone, because the
  // website publishes 底片全给 and a contract that contradicts the published offer is worse
  // than either version of it. If the culling right comes back, the website copy changes in
  // the same commit.
  //
  // This clause also carries the definition of retouching (resolution 16), which the
  // Chinese draft had and the English did not. It sits here rather than in "delivery"
  // because the Chinese draft defined 精修 and 底片全给 in adjacent paragraphs, and because
  // the definition earns its place by contrast: the clause has just said what an unedited
  // file is not.
  {
    id: "originals",
    initials: false,
    en: {
      title: "The original files",
      body: `Every original file from the shoot is included, at no extra cost and with no limit on the number. Jake does not hold them back, he does not sell them back to you, and he does not cull. A blink, a test frame, a frame that did not come off — they are all in there. That is what the studio means by 底片全给, and it is what the website promises.

Original files are unedited camera files. They are not colour-corrected and not retouched, and they are not meant to be the finished work — the retouched frames are. Jake is not answerable for the colour or the tone of a file he has not edited.

Retouching means Jake's ordinary work on the frames that get retouched: colour, tone, exposure, skin, and obvious blemishes. It does not include reshaping anybody's body or features, and it does not include changing what is in the picture. If that is the work you want, ask — it can be agreed separately, for an amount agreed in advance.

Once you have been through the originals you can tell Jake which frames you would like retouched, and he gives those priority, within the number of retouched frames on the first page.

Jake asks one thing in return. If you share an original publicly, please don't present it as the studio's finished photography, and please don't run it through a heavy filter and credit the result to JJ Studio.`,
    },
    zh: {
      title: "原始文件（底片）",
      body: `1. 本次拍摄的全部原始文件随成片一并交付，不另收费、不限张数。乙方不保留、不回卖，也不作任何挑选或删减：眨眼、试拍、没拍好的画面都在其中。这就是"底片全给"的含义，也是 JJ Studio 网站上公布的内容。

2. 原始文件是未经处理的相机原片，未调色、未精修，不是本次拍摄的成品；成品是精修成片。乙方不对未经精修的文件的成色负责。

3. "精修"指乙方对所选画面做色彩、影调、曝光、皮肤和明显瑕疵的常规处理。改变体型、五官或画面内容的大幅修改不在精修范围内；甲方确有此类需要的，可以另行商定，费用事先约定。

4. 甲方看过原始文件后，可以指出希望精修的画面，乙方在"本次预订信息"栏约定的精修张数内优先采用。

5. 乙方只有一个请求：甲方公开发布原始文件时，请不要将其作为本工作室的成品摄影呈现，也请不要在加重度滤镜等大幅修改之后，将结果标注为 JJ Studio 的作品。`,
    },
  },

  // 17 ------------------------------------------------------------------------
  // The licence. Resolution 18: the client's own business use is licensed. The Chinese
  // draft's personal-use-only limit would have put a headshot client in breach of their own
  // contract the moment the photograph reached their employer's staff page — which is the
  // thing they bought it for. Resolution 19 keeps the English draft's permission to crop
  // and filter; resolution 22 keeps its outright ban on stock libraries and on licensing to
  // another business, which the Chinese draft only reached when the use was advertising.
  {
    id: "copyright-and-use",
    initials: false,
    en: {
      title: "Copyright, and how you may use the photographs",
      body: `Jake owns the copyright in every photograph he takes. That does not change, and it is normal — it is how photography works everywhere.

You get a licence to use the photographs for your own purposes. It is permanent, worldwide, free of any further cost, and non-exclusive. It covers:

 • printing them, framing them, putting them in an album
 • posting them on your own social media, website or profile
 • sending them to family and friends, and letting family and friends post them
 • your own portrait on a résumé, a job application, a professional profile, an employer's staff page, and your own business's website and social media
 • graduation announcements, invitations, holiday cards, and personal competitions

Your own business use is licensed. If you booked a headshot to put on a company staff page, on your own firm's website or on a professional profile, that is what it is for, and you do not have to come back to Jake for permission.

What the licence does not cover is selling the photographs, licensing them to somebody else, or letting a business that is not yours use them. Selling a photograph to a stock library is not allowed, and neither is licensing one to another business — not for advertising, and not for anything else. If a magazine, a venue, a dress designer or a brand wants to use the images, they should ask Jake. He is usually happy to say yes, and he will not charge you for their use.

Crop them, filter them, print them however you like. If you heavily edit a retouched frame, please don't credit the result to JJ Studio.

You never owe Jake a credit. One is always welcome — @jjstudio.photography — and nothing in this agreement requires it.`,
    },
    zh: {
      title: "著作权与甲方的使用许可",
      body: `1. 照片的著作权（copyright）归 Jake Yang 所有。这是摄影行业的通例，不因本合同而改变。

2. 甲方取得永久、全球范围、免费、非独家的使用许可，可以为自己的目的使用照片，包括：
　（a）自行冲印、装框、制作相册；
　（b）在自己的社交媒体、网站或个人主页上发布；
　（c）发送给亲友，并允许亲友转发；
　（d）将本人的照片用于简历、求职申请、职业主页、任职单位的员工介绍页面，以及甲方自己公司的网站和社交媒体；
　（e）毕业通知、请柬、节日贺卡以及个人参赛。

3. 甲方自己的商业使用属于许可范围。甲方拍摄形象照用于公司员工介绍页面、自己公司的网站或职业主页的，这正是该照片的用途，无需再向乙方另行取得许可。

4. 许可不包括出售照片、将照片授权给他人使用，或者让并非甲方自己的企业使用照片。向图库（stock library）出售照片不在许可范围内；向其他企业授权使用也不在许可范围内，无论是否用于广告。杂志、场地方、婚纱品牌或其他商家希望使用照片的，请其直接联系乙方；乙方通常会同意，并且不向甲方收取该第三方使用的费用。

5. 甲方可以自行裁剪、加滤镜、冲印。如对精修成片作大幅修改，请不要将结果标注为 JJ Studio 的作品。

6. 甲方没有标注乙方的义务。欢迎（但不强制）标注 @jjstudio.photography。`,
    },
  },

  // 18 ------------------------------------------------------------------------
  // Portfolio use. Opt-in (resolution 20): a blank box is not consent. The Chinese draft's
  // two extra uses — a printed sample album, and awards or industry exhibition — are in
  // (resolution 21), but each use is ticked separately, so adding them widens the list
  // rather than a single blanket yes. The per-image opt-out and the promise not to ask
  // again are the English draft's (resolution 23).
  {
    id: "portfolio-use",
    initials: false,
    en: {
      title: "Portfolio and promotional use — your choice",
      body: `Photographs are how a photography studio gets its next booking. Jake would like to be able to show some of yours.

That is your choice, and it is a free one. Nothing happens unless you tick a box on the signature page. A box left blank is a no — Jake does not read silence as a yes.

Each use is ticked separately, so agreeing to one is not agreeing to the rest:

 ☐ the JJ Studio website
 ☐ Jake's portfolio, shown to people thinking of booking
 ☐ the studio's social media accounts
 ☐ a printed sample album, kept at the studio or shown at a meeting
 ☐ photography awards and industry exhibitions

If you say no, nothing changes. The price is the same, the deliverables are the same, the service is the same, and Jake will not ask you a second time.

If you say yes:

 • You can change your mind at any time. Tell Jake and he will take the photographs down from anything he controls as quickly as he can. He cannot pull back something already printed, already published by somebody else, or already shared onwards by a third party.
 • If there are particular images you would rather he did not use, name them and he will leave them out. You do not have to give a reason.
 • Photographs of anyone under ${T.minors.permission_required_under} are shown only with a parent or guardian's separate yes on the signature page. No tick there means no portfolio use, whatever else has been ticked.

Saying yes does not let Jake sell your photographs to a stock library or license them to another business. Showing his own work is one thing; selling your likeness is another, and this agreement does not allow it.`,
    },
    zh: {
      title: "作品展示授权（甲方可以拒绝）",
      body: `1. 作品是摄影工作室获得下一次预订的方式，乙方希望能够展示本次拍摄的部分照片。

2. 是否同意由甲方决定，同意与否都不收费、不加价。甲方不在签署页勾选，乙方即不作任何展示；空白不视为同意，乙方不把甲方的沉默当作同意。

3. 下列用途逐项单独勾选，同意其中一项不等于同意其余各项：

 ☐ JJ Studio 网站
 ☐ 乙方作品集（向有意预订的客户展示）
 ☐ 工作室社交媒体帐号
 ☐ 线下样片册（存放于工作室或在面谈时展示）
 ☐ 摄影评选与行业展示

4. 甲方不同意的，价格、交付内容和服务标准均不受影响，乙方也不会再次询问。

5. 甲方同意的，适用下列约定：
　（a）甲方在此后任何时间都可以撤回授权。乙方在收到通知后，尽快从自己控制的网站、帐号和材料中撤下相关照片。已经印刷的实体样片、第三方已经发布或已经转发的内容，乙方无法收回。
　（b）甲方可以指明不希望展示的具体照片，乙方予以排除，甲方无需说明理由。
　（c）照片中出现未满 ${T.minors.permission_required_under} 周岁者的，须由其父母或法定监护人在签署页单独勾选同意；未单独勾选的，无论其他各项如何勾选，乙方都不作任何展示。

6. 甲方同意展示，不等于授权乙方向图库出售照片或向其他企业授权使用。展示自己的作品是一回事，出售甲方的肖像是另一回事，本合同不允许后者。`,
    },
  },

  // 19 ------------------------------------------------------------------------
  // Children. Deliberately the middle position (resolution 38). The Chinese draft required
  // every subject's own guardian to sign and attend, which made it impossible for a
  // grandparent to book a family session or an aunt to book a cousin's graduation
  // portraits. The English draft asked for a confirmation and nothing else. So: the
  // guardian signs when the client is under 18, the client confirms permission when a
  // subject is under 18 and they are not the guardian, and presence is required under 16.
  {
    id: "children",
    initials: false,
    en: {
      title: "Photographs of children",
      body: `If the client — the person signing this agreement — is under ${T.minors.client_guardian_signature_under}, a parent or guardian signs alongside them.

If anyone being photographed is under ${T.minors.permission_required_under} and you are not their parent or guardian, you confirm when you sign that you have a parent or guardian's permission for the photographs. Jake does not ask that child's family for a separate signature, so your confirmation is what he relies on. A grandparent booking a family session, or an aunt booking a cousin's graduation portraits, is perfectly ordinary, and this is all it takes.

For anyone under ${T.minors.presence_required_under}, a parent or guardian has to be there for the shoot — or an adult they have named to be there in their place. At any age, a parent or guardian is welcome at any session involving a child.

Portfolio use of a photograph of anyone under ${T.minors.permission_required_under} needs a parent or guardian's separate tick on the signature page — see {{ref:18}}. No tick means no portfolio use.`,
    },
    zh: {
      title: "未成年人",
      body: `1. 签署本合同的甲方未满 ${T.minors.client_guardian_signature_under} 周岁的，须由其父母或法定监护人共同签署。

2. 被摄者未满 ${T.minors.permission_required_under} 周岁，而甲方并非其父母或法定监护人的，甲方在签署时确认：已取得该未成年人父母或法定监护人对本次拍摄的同意。乙方不另行要求该未成年人的家属签字，仅以甲方的上述确认为据。祖父母预订全家福、姑姨为侄甥预订毕业照，都属于常见情形，按本款处理即可。

3. 被摄者未满 ${T.minors.presence_required_under} 周岁的，拍摄期间须有其父母或法定监护人在场，或者由其指定的在场成年人陪同。任何涉及未成年人的拍摄，无论其年龄，乙方都欢迎其父母或法定监护人到场。

4. 涉及未满 ${T.minors.permission_required_under} 周岁被摄者的作品展示授权，须由其父母或法定监护人在签署页单独勾选同意，见{{ref:18}}；未单独勾选的，乙方不作任何展示。`,
    },
  },

  // 20 ------------------------------------------------------------------------
  // Access, permits, safety. The one substantive change from the English draft is the
  // permit failure (resolution 30): the English treated a venue turning the shoot away as a
  // cancellation on the day, which meant the client lost the retainer for something that is
  // usually nobody's fault. It is now a free reschedule with the retainer carried over,
  // which is the Chinese draft's rule. The equipment-damage paragraph is the Chinese
  // draft's too (resolution 42), and so is the statement that refusing an unsafe request is
  // not a breach by the studio.
  {
    id: "access-permits-safety",
    initials: false,
    en: {
      title: "Access, permits, and safety on the day",
      body: `Jake needs to be able to do the work, which means a few things are yours to arrange.

 • Access. Tell Jake where to be, how to get in, where to park, and the name of somebody to ask for. It is on the first page — please fill it in, and tell him as soon as you know if any of it changes.
 • Permits and venue fees. Some campuses, parks and venues charge a fee or require a permit for photography. Jake will tell you if he knows a location needs one, but checking and paying for it is yours to do. If a permit does not come through, or a venue turns the shoot away on the day, that is not a cancellation. You move to the next date you both have free, the retainer carries over in full, Jake charges nothing for the move, and it does not use up the free reschedule under {{ref:8}}. A venue's refusal is usually nobody's fault, and least of all yours.
 • Your guests. You are responsible for the behaviour of your family, your guests and anyone else who comes with you, and for helping Jake get the cooperation he needs. At a wedding or a family session, please ask people to leave him room to work and to stay clear of his lights and stands. Guests taking their own photographs is completely normal; standing in his frame is not.
 • Safety. Nobody takes a risk for a photograph. Jake will not ask anyone to climb, lean out, stand in traffic or go anywhere unsafe, and he will say no if he is asked to. Saying no to an unsafe request is not a breach of this agreement by him.
 • Equipment. If you or one of your guests damages Jake's equipment deliberately or through serious carelessness, you cover the reasonable cost of repairing or replacing it. Ordinary wear, and an accident that is nobody's fault, are his own problem and not yours.
 • Travel. Travel within the distance on the first page is included. Beyond it, the two of you agree a travel amount in writing before the date.
 • A seat and something to eat, on a long wedding day, is appreciated. It is not a condition of anything.

Jake may stop a shoot if somebody is being threatened, abused or put in danger, including him. He will say why, and he will try to resolve it first. If he has to stop for that reason, the booking is treated as a cancellation by you under {{ref:9}}.`,
    },
    zh: {
      title: "进场、许可与现场安全",
      body: `1. 甲方提供准确的时间、地点、进场方式、停车安排和现场联络人，并填入"本次预订信息"栏。上述信息发生变更的，请在知悉后及时通知乙方。

2. 许可与场地费用：部分校园、公园和场地对摄影收取费用或要求事先办理许可。乙方如知悉某地点需要许可，会告知甲方，但查询和支付由甲方负责。许可未能办妥，或者场地方在拍摄当日拒绝拍摄的，不按取消处理：双方改到都可行的新日期，预订金全额顺延，乙方不收取任何改期费用，该次改期也不占用甲方按{{ref:8}}享有的免费改期。场地方拒绝通常不是任何一方的过错，尤其不是甲方的过错。

3. 甲方对其家人、来宾及同行人员的行为负责，并协助乙方取得拍摄所需的配合。婚礼和全家福拍摄时，请来宾为乙方留出工作空间，并远离灯具和灯架。来宾自行拍照完全正常，站在乙方取景范围内则不然。

4. 安全第一。任何人都不应为一张照片承担人身风险。乙方不会要求任何人攀爬、探身、站在机动车道上或前往不安全的地点，受到此类要求时乙方可以拒绝；拒绝不安全的拍摄要求不构成乙方违约。

5. 甲方或其来宾故意或因重大过失损坏乙方设备的，甲方承担修理或更换的合理费用。正常损耗以及不可归责于任何一方的意外，由乙方自行承担，与甲方无关。

6. "本次预订信息"栏所载范围之内的交通费用已包含在价款之中；超出该范围的，由双方在拍摄日之前以书面方式约定交通费用。

7. 婚礼当日拍摄时间较长的，如能为乙方安排座位和餐食，乙方会很感谢；但这不是任何约定的前提条件。

8. 现场有人受到威胁、辱骂或人身危险（包括乙方本人）时，乙方可以中止拍摄。乙方会说明原因，并先行尝试解决。因上述原因中止拍摄的，本次预订按{{ref:9}}视为甲方取消。`,
    },
  },

  // 21 ------------------------------------------------------------------------
  // Retention. Both drafts said twelve months; the English added one free resend
  // (resolution 36), so the English wins and the Chinese gains the resend.
  {
    id: "retention",
    initials: false,
    en: {
      title: "How long Jake keeps your files",
      body: `Jake keeps your retouched frames and your original files for at least ${T.deliver.archive_months} months after delivery. After that he may delete them to make room.

So this part matters: download everything from the gallery while it is open, and keep your own copy — ideally in two places. Once that window has passed Jake may simply not have the files any more, and no clause in this agreement can conjure them back.

While he still has them, he will send them to you again once at no charge. Repeated requests, or recovering files out of an archive, may carry a small handling amount — he will tell you what it is before he does the work.`,
    },
    zh: {
      title: "文件保存期限",
      body: `1. 乙方自交付日起保存精修成片与全部原始文件至少 ${T.deliver.archive_months} 个月，此后可以删除以腾出存储空间。

2. 因此，请甲方务必在在线相册有效期内下载全部文件并自行备份，最好存放在两个不同的位置。保存期限届满之后，乙方可能确实不再持有相关文件，本合同的任何条款都无法让文件恢复。

3. 在乙方仍持有文件的期间，甲方可以免费要求重新发送一次。多次要求重新发送，或者需要从归档中恢复文件的，乙方可以收取少量手续费用，并在处理之前告知甲方具体金额。`,
    },
  },

  // 22 ------------------------------------------------------------------------
  // The liability cap. Resolution 24: the English draft's carve-outs for fraud and for
  // personal injury caused by Jake's own carelessness stay. The Chinese draft's three extra
  // exclusions — venue lighting, third-party interference, and the subject's own
  // cooperation on the day — are gone as too one-sided: between them they excused almost
  // any photograph a client could be unhappy with.
  {
    id: "liability-cap",
    initials: false,
    en: {
      title: "The most Jake can owe you",
      body: `If Jake gets something wrong, the most he owes you is the total amount you have actually paid him for that booking. That is the cap, and it covers everything in this agreement taken together.

He is not responsible for the other costs around a shoot — a venue, a dress, flowers, travel, time off work, or a party — and he is not responsible for lost profits, the cost of holding the event again, emotional distress, or other indirect losses.

Nothing in this clause limits anything the law does not allow to be limited, including liability for fraud and liability for personal injury caused by Jake's own carelessness.

This limit is part of the reason the price is what it is.`,
    },
    zh: {
      title: "责任上限",
      body: `1. 乙方因本合同承担的全部赔偿责任，以甲方就本次预订实际向乙方支付的款项总额为上限。该上限适用于本合同项下的全部事项，合并计算。

2. 乙方不承担拍摄之外的相关费用，例如场地、礼服、花艺、交通、误工或宴请；也不承担利润损失、重新举办活动的费用、情绪损害以及其他间接损失。

3. 本条不限制依法不得限制的责任，包括欺诈责任，以及因乙方本人过失造成人身伤害的责任。

4. 本条的责任上限，是乙方得以按现有价格提供服务的原因之一。`,
    },
  },

  // 23 ------------------------------------------------------------------------
  // Disputes. The English draft's structure — talk first, no arbitration, small claims is
  // fine — merged with what only the Chinese had (resolution 41): that PRC law does not
  // apply, that a Chinese legal term in the Chinese version carries its California meaning,
  // and that each side pays its own attorney's fees. The English draft's reservation of
  // rights stays.
  //
  // The good-faith period before filing has no number: both drafts said thirty days, and
  // there is no term for it in terms.mjs. Typing that period into one language is how the
  // drafts came apart in the first place, so the clause states the obligation and leaves the
  // number to be added to terms.mjs as `dispute.good_faith_days`.
  {
    id: "disputes",
    initials: false,
    en: {
      title: "If something goes wrong between us",
      body: `If you are unhappy, talk to Jake first. Email him or call him. Most problems turn out to be a misunderstanding about a date, a file or a frame count, and ten minutes usually settles it.

If a conversation does not settle it, both of us agree to give the other a fair chance to put it right, and to keep trying in good faith, before anybody files anything.

After that, either of us can go to court. California law governs this agreement and it is interpreted under California law. The law of the People's Republic of China does not apply to it. A court in the county where the shoot took place, or in the county where the studio is based, is where it would be heard. Small claims court is open to both of us, and for a disagreement about a photography booking it is usually the sensible place.

Where the Chinese version uses a Chinese legal term — 预订金, 违约, 赔偿 — it carries the meaning California law gives the corresponding English term, not the meaning the same word would carry under Chinese law.

There is no arbitration clause in this agreement. Neither of us gives up the right to go to court, and neither of us gives up any other right we have by law.

Each of us pays our own attorney's fees, whatever the outcome.

If a court decides Jake owes you something, {{ref:22}} still caps the amount.`,
    },
    zh: {
      title: "争议解决",
      body: `1. 甲方如有不满，请先与乙方沟通，邮件或电话均可。多数问题其实是对日期、文件或张数的误解，十分钟通常就能解决。

2. 沟通未能解决的，双方同意先给对方改正的合理机会，并善意继续协商，此后任何一方才向法院提起诉讼。

3. 本合同受美国加利福尼亚州法律管辖，并按加州法律解释。中华人民共和国法律不适用于本合同。

4. 本合同中文版使用的中文法律用语（例如"预订金""违约""赔偿"），按加州法律赋予相应英文概念的含义理解，不按中国法律下同一词语的含义理解。

5. 协商未果的，任何一方可以向拍摄地所在县或乙方工作室所在县有管辖权的加州法院起诉。双方都可以使用小额法庭（small claims court）；就一次摄影预订的争议而言，小额法庭通常是更合适的场所。

6. 本合同不设仲裁条款。双方都不放弃向法院起诉的权利，也不放弃依法享有的其他任何权利。

7. 无论结果如何，双方各自承担自己的律师费用。

8. 法院认定乙方应向甲方赔偿的，赔偿金额仍受{{ref:22}}所定上限的约束。`,
    },
  },

  // 24 ------------------------------------------------------------------------
  // Signing. Formation on signature plus retainer received, in both languages (resolution
  // 31): Jake has to be able to take another booking until the money arrives, and a client
  // reading only the Chinese draft had no notice of that.
  {
    id: "signing",
    initials: false,
    en: {
      title: "Signing, and copies",
      body: `Both of us sign.

You can sign on paper, sign a PDF, use an e-signature service, or type your name and tick the box in an online booking form. All of those count. California law treats an electronic signature the same as a signature in ink (Civil Code section 1633.7), and by signing electronically you agree to sign that way.

Each of us keeps a complete copy, on paper or electronic. Jake will send you a signed copy within a few days, and will keep his own copy together with a record of when it was signed.

Your booking is confirmed when both of these have happened: this agreement is signed by both of us, and the retainer has reached Jake. Until then the date is not held, and he may still take another booking for it. He will confirm to you as soon as both are done.`,
    },
    zh: {
      title: "签署与文本",
      body: `1. 本合同由双方签署。

2. 双方同意以电子方式签署本合同。甲方可以在纸质文本上签名、在 PDF 上签名、使用电子签名服务，或者在在线预订表单中键入姓名并勾选确认，上述方式均属有效签署。按加州 Civil Code §1633.7，记录或签名不因其为电子形式而被否定法律效力；甲方以电子方式签署，即表示同意以电子方式签署本合同。

3. 签署后双方各自保存一份完整副本，纸质或电子均可。乙方会在数日内向甲方发送已签署的副本，并自行留存一份，同时记录签署时间。

4. 本次预订在下列两件事都完成时方告确认：本合同经双方签署，且预订金已到达乙方。在此之前档期不予保留，乙方仍可以接受他人对该日期的预订。两项都完成后，乙方会立即向甲方确认。`,
    },
  },

  // 25 ------------------------------------------------------------------------
  // The small print, and the clause that carries the governing language. The Chinese draft
  // left that blank empty, which meant the one term that decides how every other term is
  // read was unfilled in the version a Chinese-reading client would sign. It is now
  // `T.governing.language`, rendered through the table at the top of this file.
  //
  // Valid writing is email, text message AND WeChat in both languages (resolution 32): the
  // date of a notice decides money, so the channel must not. Anti-assignment comes from the
  // Chinese draft (resolution 42), the second-photographer provision and the privacy
  // promise from the English.
  {
    id: "small-print",
    initials: false,
    en: {
      title: "The small print",
      body: ` • This document, together with the booking details on the first page and anything the two of us later agree in writing, is the whole agreement. An earlier email, message or conversation saying something different does not override it. If something was agreed before signing, write it onto the first page or onto a signed attachment.
 • Changes have to be in writing and agreed by both of us. Writing means an email, a text message or a WeChat message — any of the three counts, and they count equally.
 • Notice to either of us is valid if it is sent by email, by text message or on WeChat to the contact details on the first page. The date of a notice can decide how much money changes hands, so the channel is not allowed to decide anything.
 • If a court finds part of this agreement unenforceable, the rest of it still stands, and the unenforceable part is read as narrowly as it needs to be.
 • Jake may bring an assistant or a second photographer. He stays responsible for their work and for everything in this agreement. Where another photographer covers the day in his place, {{ref:11}} applies.
 • Jake runs his own business. He is not your employee, this agreement does not make the two of us partners, and neither of us can commit the other to anything.
 • Neither of us can hand this agreement, or the rights and obligations under it, to somebody else without the other's agreement in writing.
 • Your contact details are used to run your booking and for nothing else. Jake does not sell them, and he will not add you to a mailing list unless you ask him to.
 • This agreement exists in English and in Chinese. The Chinese version is a complete translation of the English one, not a summary — every clause, every amount and every deadline appears in both. If a difference is ever found between them, the ${GOVERNING.en} version governs.
 • Whichever version you sign, this agreement is performed in California and governed by California law. If you would like a Chinese-speaking attorney or a professional translator to check it before you sign, say so. Jake will wait, and he would rather you did.`,
    },
    zh: {
      title: "其他约定",
      body: `1. 本合同连同"本次预订信息"栏，以及双方此后以书面方式另行达成的约定，构成双方的全部约定。此前的邮件、消息或口头沟通如与本合同不一致，不具有优先效力。签约之前谈定的内容，请写入"本次预订信息"栏或双方签署的书面附页。

2. 对本合同的任何修改都须经双方书面确认。书面包括邮件、短信和微信消息，三者效力相同。

3. 向任何一方发出的通知，以邮件、短信或微信发送至"本次预订信息"栏所填联系方式，即为有效送达。通知的日期可能直接决定款项的归属，因此通知渠道本身不决定任何事情。

4. 本合同的某一条款被认定不可执行的，其余条款继续有效；该不可执行的条款在必要的最小范围内作限缩解释。

5. 乙方可以安排助理或第二摄影师。乙方对其工作以及本合同的全部内容继续负责。由其他摄影师代为拍摄的，适用{{ref:11}}。

6. 乙方独立经营自己的业务，不是甲方的雇员。本合同不构成双方之间的合伙关系，任何一方都不得代表另一方作出承诺。

7. 未经对方书面同意，任何一方都不得将本合同或本合同项下的权利义务转让给第三方。

8. 甲方的联系方式仅用于办理本次预订，不用于其他目的。乙方不出售甲方的联系方式，也不会在甲方未提出要求的情况下将其加入任何邮件列表。

9. 本合同有中文和英文两个版本。中文版是英文版的完整翻译，不是摘要：每一条、每一笔金额、每一个期限都同时出现在两个版本之中。如两个版本之间出现不一致，以${GOVERNING.zh}版本为准。

10. 无论甲方签署哪一个版本，本合同都在美国加利福尼亚州履行，并受加州法律管辖。甲方希望在签署之前请中文律师或专业翻译核对的，请告知乙方。乙方会配合并相应推迟签署时间，并且更希望甲方这样做。`,
    },
  },
];
