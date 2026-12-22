import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { JsonLd } from "@/components/json-ld";
import { ButtonLink } from "@/components/ui/button";
import { Panel } from "@/components/ui/panel";
import { SUBJECTS, allTopics, levelsOf } from "@/lib/curriculum";
import { unitTitle } from "@/lib/curriculum/levels";
import { SITE, ORG_ID, appUrl, authorLd, breadcrumbLd, pageMeta } from "@/lib/site";
import { qualification, subjectBySlug, subjectPath, subjectSlug } from "@/lib/subject-pages";

export const dynamicParams = false;

export function generateStaticParams() {
  return SUBJECTS.filter((s) => s.available && subjectPath(s).startsWith("/subjects/")).map((s) => ({ subject: subjectSlug(s) }));
}

export async function generateMetadata({ params }: PageProps<"/subjects/[subject]">): Promise<Metadata> {
  const s = subjectBySlug((await params).subject);
  if (!s) return {};
  const name = qualification(s);
  return pageMeta(subjectPath(s), `${name} practice papers and mark schemes`, `Original ${name} quizzes, class tests and booklets with mark schemes, by unit and topic.`);
}

export default async function SubjectPage({ params }: PageProps<"/subjects/[subject]">) {
  const s = subjectBySlug((await params).subject);
  if (!s) notFound();
  const name = qualification(s);
  const path = subjectPath(s);
  const topics = levelsOf(s).reduce((n, level) => n + allTopics(s.id, level).length, 0);
  return (
    <main className="pt-14">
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
        <h1 className="tracking-display m-0 max-w-[24ch] text-[34px] leading-[1.1] font-[680] sm:text-[40px]">{name} papers and mark schemes</h1>
        <p className="mt-3 max-w-[64ch] text-[17px] text-text-2">
          Choose from {topics} topics and Setwise writes an original quiz, class test or booklet on them, with a mark scheme. Where a unit has a written exam Setwise can match, you can
          make a full mock of the same length too.
        </p>
      </header>
      <div className="grid items-start gap-4 md:grid-cols-2">
        {s.units.map((u) => (
          <Panel key={u.code}>
            <p className="m-0 text-sm font-semibold text-ink">{u.level}</p>
            <h2 className="mt-1 mb-2 text-[20px] font-[680]">{unitTitle(u)}</h2>
            <p className="m-0 text-text-2">{u.mock ? `Full mock: ${u.examMinutes} minutes, ${u.examMarks} marks.` : "Quizzes, class tests and booklets. No full mock for this unit."}</p>
            <ul className="mt-3 mb-0 grid list-disc gap-1 pl-5 text-text-2">
              {u.topics.map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ul>
          </Panel>
        ))}
      </div>
      <p className="mt-6 px-1 text-sm text-text-3">Setwise is independent and is not endorsed by CCEA. Questions are original and are not taken from CCEA papers.</p>
      <div className="mt-8">
        <ButtonLink href="/sign-in" size="lg">
          Make a paper free
        </ButtonLink>
      </div>
    </main>
  );
}
