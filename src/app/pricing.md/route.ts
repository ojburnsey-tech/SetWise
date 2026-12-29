import { allowance, creditsFor, MARKS_PER_CREDIT, PLANS, refills } from "@/lib/credits-plans";
import { pounds, PRO_PENCE, SEAT_PENCE, TUTOR_PENCE } from "@/lib/legal/offer";
import { SITE, appUrl } from "@/lib/site";

export function GET() {
  const body = `# Pricing: ${SITE.name}

Prices in GBP are the full amount, including any VAT. Paid plans renew monthly until cancelled, and Pro and Tutor have a full refund within 14 days. Last updated ${SITE.updatedLabel}. Full page: ${appUrl()}/pricing

## Free
- Price: £0
- Credits: ${allowance("free")}, refreshed ${refills("free")}
- Includes: quizzes and class tests, every built-in design, editing, PDF and Word downloads, mark schemes

## Pro
- Price: ${pounds(PRO_PENCE)} a month
- Credits: ${allowance("pro")}, refreshed ${refills("pro")}
- Includes: everything in Free, revision booklets and full mocks, your own templates and school crest, posting to Google Classroom
- Cancel in two clicks; billing can be paused over the summer holidays

## Tutor
- For: private tutors teaching CCEA courses
- Price: ${pounds(TUTOR_PENCE)} a month
- Credits: ${allowance("tutor")}, refreshed ${refills("tutor")}
- Includes: everything in Pro, with your own name and logo on papers
- Cancel in two clicks; billing can be paused over the summer holidays

## School
- Price: £${SEAT_PENCE / 100} per teacher a month, by card or invoice
- Credits: a shared department pool of ${PLANS.school.monthlyPerSeat} a month for each teacher you pay for, with a limit the department lead sets for each teacher
- Includes: everything in Pro, a shared library and a school template for the department

## Credits per paper
Every ${MARKS_PER_CREDIT} marks uses 1 credit, rounded up.
- Quiz (10 marks, about 10 minutes): ${creditsFor(10)}
- Class test (40 marks, about 30 minutes): ${creditsFor(40)}
- Mock paper (full length of the unit exam): ${creditsFor(80)} for 80 marks, ${creditsFor(120)} for 120
- Revision booklet (about 60 marks): ${creditsFor(60)}
- Remaking one question: 1
- Version B of a paper: the same as the original
- Papers that fail are refunded in full
`;
  return new Response(body, { headers: { "content-type": "text/markdown; charset=utf-8", "cache-control": "public, max-age=3600" } });
}
