import Link from "next/link";
import { JsonLd } from "@/components/json-ld";
import { ButtonLink } from "@/components/ui/button";
import { Panel } from "@/components/ui/panel";
import { COMMAND_WORDS } from "@/lib/guides";
import { SITE, appUrl, authorLd, breadcrumbLd, ORG_ID, pageMeta } from "@/lib/site";

const PATH = "/ccea-business/command-words";
const TITLE = "CCEA Business command words: what each one asks for";

export const metadata = pageMeta(
  PATH,
  TITLE,
  "What State, Explain, Calculate, Analyse and Evaluate mean in CCEA A-level Business exams, how many marks each usually carries, and how to answer.",
);

export default function CommandWords() {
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
            ["Command words", PATH],
          ]),
        ]}
      />
      <nav aria-label="Breadcrumb" className="mb-4 px-1 text-sm text-text-3">
        <Link href="/ccea-business">CCEA Business</Link> <span aria-hidden="true">/</span> Command words
      </nav>
      <header className="mb-8 px-1">
        <p className="text-sm font-semibold text-ink">Guide for teachers and pupils</p>
        <h1 className="tracking-display mt-1 max-w-[24ch] text-[34px] leading-[1.1] font-[680] sm:text-[40px]">{TITLE}</h1>
        <p className="mt-3 max-w-[64ch] text-[17px] text-text-2">
          The command word tells pupils what kind of answer earns the marks. In CCEA A-level Business, the same five words come up again and again. The mark
          ranges below are typical of recent papers, not fixed rules, so always check the marks in brackets.
        </p>
        <p className="mt-2 text-sm text-text-3">Last updated {SITE.updatedLabel}</p>
      </header>

      <div className="flex flex-col gap-4">
        {COMMAND_WORDS.map((c) => (
          <Panel key={c.word}>
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h2 className="m-0 text-[22px] font-[680]">{c.word}</h2>
              <p className="m-0 text-sm font-semibold text-ink">{c.marks}</p>
            </div>
            <p className="mt-2 mb-0">{c.asks}</p>
            <h3 className="mt-4 mb-1 text-[15px] font-semibold">What a good answer looks like</h3>
            <p className="m-0 text-text-2">{c.good}</p>
            <h3 className="mt-4 mb-1 text-[15px] font-semibold">Where marks are lost</h3>
            <p className="m-0 text-text-2">{c.trap}</p>
          </Panel>
        ))}
      </div>

      <Panel className="mt-6">
        <h2 className="m-0 text-[21px] font-[680]">The four skills behind the marks</h2>
        <ul className="mt-3 mb-0 grid list-disc gap-1.5 pl-5 text-text-2">
          <li>Knowledge (AO1): business terms, concepts, theories and models.</li>
          <li>Application (AO2): using that knowledge for the business in the case study.</li>
          <li>Analysis (AO3): causes, effects and chains of reasoning.</li>
          <li>Evaluation (AO4): weighing evidence to reach a supported judgement.</li>
        </ul>
        <p className="mt-3 mb-0 text-text-2">
          Explain questions mostly test the first two. Analyse adds the third, and Evaluate needs all four. See{" "}
          <Link href="/ccea-business/levels-marking">how levels-based marking works</Link> for the longer answers.
        </p>
      </Panel>

      <p className="mt-6 px-1 text-sm text-text-3">
        Based on the{" "}
        <a href={SITE.cceaSpecUrl} rel="noopener">
          CCEA GCE Business Studies specification
        </a>{" "}
        and published mark schemes. SetAndMark is independent and not endorsed by CCEA.
      </p>
      <div className="mt-8">
        <ButtonLink href="/sign-in" size="lg">
          Make a paper that practises every command word
        </ButtonLink>
      </div>
    </main>
  );
}
