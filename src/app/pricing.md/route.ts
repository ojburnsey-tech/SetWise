import { PLANS } from "@/lib/credits-plans";
import { KIND_CREDITS } from "@/lib/papers/types";
import { SITE, appUrl } from "@/lib/site";

export function GET() {
  const body = `# Pricing: ${SITE.name}

Prices in GBP are the full amount, including any VAT. Paid plans renew monthly until cancelled, and Pro has a full refund within 14 days. Last updated ${SITE.updatedLabel}. Full page: ${appUrl()}/pricing

## Free
- Price: £0
- Credits: ${PLANS.free.weekly} a week, refreshed every Monday, and at most ${PLANS.free.window} in any five hours
- Includes: the Minimal template, PDF and Word downloads, mark schemes

## Pro
- Price: £7.99 a month
- Credits: ${PLANS.pro.weekly} a week, refreshed every Monday, and at most ${PLANS.pro.window} in any five hours
- Includes: everything in Free, revision booklets and full mocks, your own templates and school crest, posting to Google Classroom
- Cancel in two clicks; billing can be paused over the summer holidays

## School
- Price: £5 per teacher a month, by card or invoice
- Credits: a shared department pool of 1,200 a term, with a limit the department lead sets for each teacher
- Includes: a shared library and a school template for the department

## Credits per paper
- Quiz (10 marks, about 10 minutes): ${KIND_CREDITS.quiz}
- Class test (40 marks, about 30 minutes): ${KIND_CREDITS["class-test"]}
- Mock paper (full length of the unit exam): ${KIND_CREDITS.mock}
- Revision booklet (about 60 marks): ${KIND_CREDITS.booklet}
- Remaking one question: 1
- Version B of a paper: 1
- Papers that fail are refunded in full
`;
  return new Response(body, { headers: { "content-type": "text/markdown; charset=utf-8", "cache-control": "public, max-age=3600" } });
}
