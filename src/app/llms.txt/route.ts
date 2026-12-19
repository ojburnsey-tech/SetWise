import { getSubject, unitSlug } from "@/lib/curriculum";
import { FAQ } from "@/lib/faq";
import { SITE, appUrl } from "@/lib/site";

export function GET() {
  const base = appUrl();
  const subject = getSubject("ccea-business")!;
  const unitLinks = subject.units
    .map((u) => `- [${u.code} ${u.name}](${base}/ccea-business/${unitSlug(u.code)}): ${u.level}, ${u.examMinutes}-minute ${u.examMarks}-mark exam. ${u.format} Topics: ${u.topics.join(", ")}`)
    .join("\n");
  const body = `# ${SITE.name}

> ${SITE.description}

Setwise is a web app for teachers in Northern Ireland. It writes original class tests, quizzes, revision booklets and mock papers in the style of CCEA exams, with mark schemes and optional model answers. Questions are new, never copied from past papers, and every business in a paper is fictional. Papers download as PDF or Word, or post to Google Classroom. Setwise is independent and not endorsed by CCEA.

## Product
- [Home](${base}/): what Setwise does and how it works
- [About](${base}/about): how a paper is written and what Setwise won't do
- [Pricing](${base}/pricing): Free (20 credits a week), Pro (£7.99 a month, 120 credits a week), School (£5 per teacher a month, 1,200 credits a term)
- [Pricing in plain text](${base}/pricing.md): plans, limits and what each paper costs in credits
- [Help and FAQs](${base}/help): answers about papers, Google Classroom, credits and data

## CCEA GCE Business Studies coverage
- [Overview of all four units](${base}/ccea-business)
${unitLinks}

## FAQ
${FAQ.map((f) => `- ${f.q} ${f.a}`).join("\n")}

## Optional
- [Privacy notice](${base}/privacy)
- [Terms of use](${base}/terms)
`;
  return new Response(body, { headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "public, max-age=3600" } });
}
