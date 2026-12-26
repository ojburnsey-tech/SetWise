import Link from "next/link";
import { JsonLd } from "@/components/json-ld";
import { ButtonLink } from "@/components/ui/button";
import { Panel } from "@/components/ui/panel";
import { LEVEL_BANDS, LEVELS } from "@/lib/guides";
import { SITE, appUrl, authorLd, breadcrumbLd, ORG_ID, pageMeta } from "@/lib/site";

const PATH = "/ccea-business/levels-marking";
const TITLE = "How levels-based marking works in CCEA A-level Business";

export const metadata = pageMeta(
  PATH,
  TITLE,
  "A plain guide to levels-based marking for CCEA AS and A2 Business: what each level means, how to place an answer, and how to pick a mark within a level.",
);

export default function LevelsMarking() {
  return (
    <main className="pt-14">
      <JsonLd
        data={[
          {
            "@context": "https://schema.org",
            "@type": "Article",
            headline: TITLE,
            url: `${appUrl()}${PATH}`,
            dateModified: SITE.updated,
            author: authorLd(),
            publisher: { "@id": ORG_ID() },
          },
          breadcrumbLd([
            ["Home", "/"],
            ["CCEA Business", "/ccea-business"],
            ["Levels-based marking", PATH],
          ]),
        ]}
      />
      <nav aria-label="Breadcrumb" className="mb-4 px-1 text-sm text-text-3">
        <Link href="/ccea-business">CCEA Business</Link> <span aria-hidden="true">/</span> Levels-based marking
      </nav>
      <header className="mb-8 px-1">
        <p className="text-sm font-semibold text-ink">Guide for teachers</p>
        <h1 className="tracking-display mt-1 max-w-[24ch] text-[34px] leading-[1.1] font-[680] sm:text-[40px]">{TITLE}</h1>
        <p className="mt-3 max-w-[64ch] text-[17px] text-text-2">
          Short questions are marked point by point. Longer Analyse and Evaluate questions are marked in levels instead: you decide which description fits the
          answer as a whole, then choose a mark within that level. This guide is for teachers new to the specification or to marking it.
        </p>
        <p className="mt-2 text-sm text-text-3">Last updated {SITE.updatedLabel}</p>
      </header>

      <div className="grid gap-4 lg:grid-cols-2">
        <Panel>
          <h2 className="m-0 text-[21px] font-[680]">What each level means</h2>
          <dl className="mt-3 mb-0 grid gap-3">
            {LEVELS.map((l) => (
              <div key={l.level}>
                <dt className="font-semibold">{l.level}</dt>
                <dd className="m-0 text-text-2">{l.summary}</dd>
              </div>
            ))}
          </dl>
        </Panel>
        <Panel>
          <h2 className="m-0 text-[21px] font-[680]">Typical bands by question size</h2>
          <ul className="mt-3 mb-0 grid gap-1.5 p-0">
            {LEVEL_BANDS.map((b) => (
              <li key={b.marks} className="flex justify-between gap-4 border-b border-line py-1.5 last:border-b-0">
                <span className="font-semibold">{b.marks} marks</span>
                <span className="text-text-2">{b.bands}</span>
              </li>
            ))}
          </ul>
          <p className="mt-3 mb-0 text-sm text-text-3">These are the bands SetAndMark uses, based on recent CCEA mark schemes. Always follow the mark scheme for the paper in front of you.</p>
        </Panel>
      </div>

      <Panel className="mt-4">
        <h2 className="m-0 text-[21px] font-[680]">Marking an answer in four steps</h2>
        <ol className="mt-3 mb-0 grid list-decimal gap-2 pl-5 text-text-2">
          <li>Read the whole answer before deciding anything. Levels reward the answer as a whole, not individual sentences.</li>
          <li>Start from the top level and work down until the description fits. An answer with no judgement can't reach the top level of an Evaluate question.</li>
          <li>Choose a mark within the level. Go higher when the answer fully meets the description, lower when it only just does.</li>
          <li>Check application. Answers that never mention the business in the case rarely get beyond the lowest level, however accurate the theory.</li>
        </ol>
      </Panel>

      <Panel className="mt-4">
        <h2 className="m-0 text-[21px] font-[680]">What lifts an answer up a level</h2>
        <ul className="mt-3 mb-0 grid list-disc gap-1.5 pl-5 text-text-2">
          <li>Using figures or facts from the case study, not generic examples.</li>
          <li>Chains of reasoning that go two or three steps further than the first point.</li>
          <li>For Evaluate questions, a judgement that answers the question, says why, and says what it depends on.</li>
          <li>Clear, organised writing where quality of written communication is assessed.</li>
        </ul>
        <p className="mt-3 mb-0 text-text-2">
          The command word sets the ceiling. See the <Link href="/ccea-business/command-words">guide to CCEA Business command words</Link>.
        </p>
      </Panel>

      <p className="mt-6 px-1 text-sm text-text-3">SetAndMark is independent and not endorsed by CCEA.</p>
      <div className="mt-8">
        <ButtonLink href="/sign-in" size="lg">
          Make a paper with a levels mark scheme
        </ButtonLink>
      </div>
    </main>
  );
}
