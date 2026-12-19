import { SUBJECTS } from "@/lib/curriculum";
import { FAQ } from "@/lib/faq";
import { SITE, appUrl } from "@/lib/site";

export function GET() {
  const base = appUrl();
  const units = SUBJECTS.filter((s) => s.available)
    .flatMap((s) => s.units.map((u) => `- ${s.board} ${s.name} ${u.level} Unit ${u.code}: ${u.name} (${u.topics.join(", ")})`))
    .join("\n");
  const body = `# ${SITE.name}

> ${SITE.description}

Setwise is a web app for teachers in Northern Ireland. It writes original class tests, quizzes, revision booklets and mock papers in the style of CCEA exams, with mark schemes and optional model answers. Questions are new, never copied from past papers. Papers download as PDF or Word, or post to Google Classroom. Setwise is independent and not endorsed by CCEA.

## Pages
- [Home](${base}/): what Setwise does
- [CCEA Business coverage](${base}/ccea-business): every unit and topic covered
- [Pricing](${base}/pricing): Free, Pro (£7.99 a month) and School plans
- [Help](${base}/help): frequently asked questions

## Coverage
${units}

## FAQ
${FAQ.map((f) => `- ${f.q} ${f.a}`).join("\n")}
`;
  return new Response(body, { headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "public, max-age=3600" } });
}
