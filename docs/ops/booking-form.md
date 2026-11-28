# Booking form

**Live form (public):**
https://docs.google.com/forms/d/e/1FAIpQLSdT6kRanEdZ5n9sV-91C6wjmnZ5gq8GBcxObiBsZE6QMEY49w/viewform

**Edit it:**
https://docs.google.com/forms/d/1p0zWKrf4XohtRgcniN4l1li7M0IaewkmMixEIYgnd_c/edit

Created in the owner's Google account on 2026-11-27 and published to "anyone with the link",
which is what a public booking form needs. Linked from the Enquire section of both language
builds via `shared.contact.form`.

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
