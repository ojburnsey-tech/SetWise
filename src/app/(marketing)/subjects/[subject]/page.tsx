import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { JsonLd } from "@/components/json-ld";
import { PublicSamples } from "@/components/public-samples";
import { ButtonLink } from "@/components/ui/button";
import { Panel } from "@/components/ui/panel";
import { SUBJECTS, allTopics, levelsOf } from "@/lib/curriculum";
import { unitTitle } from "@/lib/curriculum/levels";
import { SITE, ORG_ID, appUrl, authorLd, breadcrumbLd, pageMeta } from "@/lib/site";
import { qualification, subjectBySlug, subjectPath, subjectSlug } from "@/lib/subject-pages";

export function generateStaticParams() {
  return SUBJECTS.filter((s) => s.available && subjectPath(s).startsWith("/subjects/")).map((s) => ({ subject: subjectSlug(s) }));
}

export async function generateMetadata({ params }: PageProps<"/subjects/[subject]">): Promise<Metadata> {
  const s = subjectBySlug((await params).subject);
  if (!s) return {};
  const name = qualification(s);
  return pageMeta(subjectPath(s), `${name} practice papers and mark schemes`, `Try free ${name} questions and answers. Explore the units and topics for original quizzes, class tests and booklets with mark schemes.`);
}

export default async function SubjectPage({ params }: PageProps<"/subjects/[subject]">) {
  const s = subjectBySlug((await params).subject);
  if (!s) notFound();
  const name = qualification(s);
  const path = subjectPath(s);
  const topics = levelsOf(s).reduce((n, level) => n + allTopics(s.id, level).length, 0);
  return (
    <main className="pt-8 sm:pt-12">
      <JsonLd
        data={[
          {
            "@context": "https://schema.org",
            "@type": "WebPage",
            name: `${name} practice papers`,
            url: `${appUrl()}${path}`,
            dateModified: SITE.updated,
            author: authorLd(),
            publisher: { "@id": ORG_ID() },
          },
          breadcrumbLd([
            ["Home", "/"],
            ["Subjects", "/subjects"],
            [name, path],
          ]),
        ]}
      />
      <nav aria-label="Breadcrumb" className="px-1 text-sm">
        <Link href="/subjects">Subjects</Link> <span aria-hidden="true">/</span> {s.name}
      </nav>
      <header className="mt-3 mb-8 px-1">
        <h1 className="tracking-display m-0 max-w-[28ch] text-[34px] leading-[1.1] font-[680] sm:text-[40px]">{name} practice papers</h1>
        <p className="mt-3 max-w-[64ch] text-[17px] text-text-2">
          Choose from <a href="#units">{topics} topics across {s.units.length} {s.units.length === 1 ? "unit" : "units"}</a> for a written quiz, test or booklet with a mark scheme.
          {s.units.some(u => u.mock) ? " Full mocks are available for the units marked below." : " This subject has no full mock in SetAndMark."}
        </p>
      </header>
      <PublicSamples subject={s} />
      <h2 id="units" className="tracking-display mb-4 scroll-mt-24 px-1 text-[26px] leading-tight font-[680]">Units and topics</h2>
      <div className="grid items-start gap-4 md:grid-cols-2">
        {s.units.map((u) => (
          <Panel key={u.code}>
            <p className="m-0 text-sm font-semibold text-ink">{u.level}</p>
            <h3 className="mt-1 mb-2 text-[20px] font-[680]">{unitTitle(u)}</h3>
            <p className="m-0 text-text-2">{u.mock ? `Full mock · ${u.examMinutes} minutes · ${u.examMarks} marks` : "Written practice only. No full mock for this unit."}</p>
            <ul className="mt-3 mb-0 grid list-disc gap-1 pl-5 text-text-2">
              {u.topics.map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ul>
          </Panel>
        ))}
      </div>
      <p className="mt-6 px-1 text-sm text-text-3">SetAndMark is independent and is not endorsed by CCEA. It is told to write its own questions and never to copy CCEA papers.</p>
      <div className="mt-8">
        <ButtonLink href="/sign-in" size="lg">
          Make a paper free
        </ButtonLink>
      </div>
    </main>
  );
}
