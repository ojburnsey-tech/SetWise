import { allowance, PLANS } from "@/lib/credits-plans";
import { pounds, PRO_PENCE, SEAT_PENCE, TUTOR_PENCE } from "@/lib/legal/offer";
import { getSubject, unitSlug } from "@/lib/curriculum";
import { FAQ } from "@/lib/faq";
import { AS1_GUIDES } from "@/lib/guides";
import { SAMPLE_PDF } from "@/lib/sample-paper";
import { SITE, appUrl } from "@/lib/site";
import { liveSubjects, qualification, subjectPath } from "@/lib/subject-pages";

export function GET() {
  const base = appUrl();
  const subject = getSubject("ccea-business")!;
  const { gcse, aLevel } = liveSubjects();
  const unitLinks = subject.units
    .map((u) => `- [${u.code} ${u.name}](${base}/ccea-business/${unitSlug(u.code)}): ${u.level}, ${u.examMinutes}-minute ${u.examMarks}-mark exam. ${u.format} Topics: ${u.topics.join(", ")}`)
    .join("\n");
  const body = `# ${SITE.name}

> ${SITE.description}

Setwise is a web app for teachers and private tutors in Northern Ireland. It writes class tests, quizzes, revision booklets and mock papers in the style of CCEA exams, with mark schemes and optional model answers. It is told to write its own questions, contexts and sources and never to copy past papers. Teachers check each paper before use. Papers download as PDF or Word, or post to Google Classroom. Setwise is independent and not endorsed by CCEA.

## Product
- [Home](${base}/): sign in or create an account
- [How it works](${base}/how-it-works): what Setwise does, with a sample question
- [About](${base}/about): how a paper is written and what Setwise won't do
- [Pricing](${base}/pricing): Free (${allowance("free")}), Pro (${pounds(PRO_PENCE)} a month, ${allowance("pro")}), Tutor (${pounds(TUTOR_PENCE)} a month for private tutors, ${allowance("tutor")}), School (£${SEAT_PENCE / 100} per teacher a month, a shared pool of ${PLANS.school.monthlyPerSeat} credits a month for each teacher)
- [Pricing in plain text](${base}/pricing.md): plans, limits and what each paper costs in credits
- [Help and FAQs](${base}/help): answers about papers, Google Classroom, credits and data

## Subjects
- [All subjects](${base}/subjects): ${aLevel.length} at AS and A2, ${gcse.length} at GCSE. Written papers only, with no listening, speaking, practical or coursework tasks
${[...aLevel, ...gcse].map((s) => `- [${qualification(s)}](${base}${subjectPath(s)})`).join("\n")}

## CCEA GCE Business Studies coverage
- [Overview of all four units](${base}/ccea-business)
${unitLinks}

## Guides
- [CCEA Business command words](${base}/ccea-business/command-words): what State, Explain, Calculate, Analyse and Evaluate ask for
- [Levels-based marking](${base}/ccea-business/levels-marking): how longer answers are marked at AS and A2
${AS1_GUIDES.map((g) => `- [${g.topic}](${base}/ccea-business/as-1/${g.slug}): AS 1 revision guide with key terms and practice questions`).join("\n")}
- [Sample class test and mark scheme (PDF)](${base}${SAMPLE_PDF})

## FAQ
${FAQ.map((f) => `- ${f.q} ${f.a}`).join("\n")}

## Optional
- [Privacy notice](${base}/privacy)
- [Terms of use](${base}/terms)
- [Cancelling and refunds](${base}/cancelling)
- [School terms](${base}/school-terms)
- [School data agreement](${base}/school-data-agreement)
`;
  return new Response(body, { headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "public, max-age=3600" } });
}
