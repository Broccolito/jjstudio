# Booking form

**Live form (public):**
https://docs.google.com/forms/d/e/1FAIpQLSdT6kRanEdZ5n9sV-91C6wjmnZ5gq8GBcxObiBsZE6QMEY49w/viewform

**Edit it:**
https://docs.google.com/forms/d/1p0zWKrf4XohtRgcniN4l1li7M0IaewkmMixEIYgnd_c/edit

Created in Wanjun's Google account (`wanjungu001@gmail.com`) on 2026-11-27 and published to
"anyone with the link", which is what a public booking form needs. Linked from the Enquire
section of both language builds via `shared.contact.form`.

## Who owns it

On 2026-11-28 the form was handed to Jake (`jkl7843216@gmail.com`):

- He was added as **Editor**, which in Google Forms means he can edit the questions and
  **view and delete responses**. That took effect immediately.
- An **ownership transfer** was then sent. He shows as *Pending owner* until he accepts it
  from the email Google sent him. **Nothing moves until he clicks accept** — Wanjun is still
  the owner today, and the invitation can be cancelled from the Share dialog before then.
- Once Jake accepts, he becomes owner and Wanjun drops to Editor. The form moves into Jake's
  Drive and counts against his storage, not Wanjun's.

The file was also renamed from "Untitled form" to "JJ Studio — Booking enquiry 预约咨询", so
it is findable in whichever Drive it ends up in.

**None of this changes the public link.** The `/forms/d/e/…/viewform` URL in
`shared.contact.form` is stable across both the rename and the ownership transfer, and was
re-checked (HTTP 200) after both. The site needs no edit.

**Still to do, and only Jake can do it:** turn on response notifications. Open the form →
Responses → the three-dot menu → "Get email notifications for new responses". Google leaves
this off by default, so until someone switches it on, a booking can sit unread.

## The questions

Every question is bilingual in a single label, so one form serves both audiences and there is
no second form to keep in sync.

| # | Question | Type | Required |
|---|---|---|---|
| 1 | Your name 姓名 | Short answer | **Yes** |
| 2 | How can I reach you? (email, phone, WeChat or Instagram) 怎么联系你 | Short answer | **Yes** |
| 3 | What would you like to book? 想预约哪项服务 | Multiple choice | **Yes** |
| 4 | Preferred date 希望的拍摄日期 | Date | No |
| 5 | How many people will be photographed? 几个人入镜 | Short answer | No |
| 6 | Anything else I should know? Location, ideas, questions 还有什么？地点、想法、问题都可以写 | Paragraph | No |

Question 3's options match the services on the site exactly: Graduation 毕业照 · Wedding day
婚礼跟拍 · Bridal portraits 婚纱摄影 · Family portraits 全家福 · Portrait or headshot 形象照 ·
Not sure yet 还没想好.

## Why only three are required

Name, contact and service are the minimum needed to reply with a real answer. Everything else
is a question Jake can ask in the reply. A booking form that demands a date and a headcount
before someone has decided either will lose enquiries from people who are still thinking —
and those are exactly the enquiries worth having.

"Not sure yet 还没想好" exists for the same reason: a visitor who does not know which service
they want should still be able to get in touch.

## Keeping it in step with the site

The options in question 3 mirror `content/*.json` → `services`. **If a service is added,
renamed or removed on the site, question 3 must be edited to match** — the form lives in
Google's account, not in this repository, so nothing enforces that automatically. It is the
one place where the site and the booking flow can silently drift apart.
