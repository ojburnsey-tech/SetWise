import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { JsonLd } from "@/components/json-ld";
import { ButtonLink } from "@/components/ui/button";
import { Panel } from "@/components/ui/panel";
import { getSubject, unitBySlug, unitSlug } from "@/lib/curriculum";
import { guideForTopic } from "@/lib/guides";
import { KIND_CREDITS } from "@/lib/papers/types";
import { SITE, appUrl, authorLd, breadcrumbLd, ORG_ID, pageMeta } from "@/lib/site";
import { UNIT_PAGES } from "@/lib/unit-pages";

const SUBJECT = "ccea-business";

export function generateStaticParams() {
  return getSubject(SUBJECT)!.units.map((u) => ({ unit: unitSlug(u.code) }));
}

export async function generateMetadata({ params }: PageProps<"/ccea-business/[unit]">): Promise<Metadata> {
  const { unit: slug } = await params;
  const u = unitBySlug(SUBJECT, slug);
  if (!u) return {};
  return pageMeta(
    `/ccea-business/${slug}`,
    `CCEA ${u.code} ${u.name} class tests and mark schemes`,
    `Original practice papers for CCEA Business ${u.code} ${u.name}: ${u.examMinutes}-minute, ${u.examMarks}-mark exam format, every topic, with mark schemes.`,
  );
}

export default async function UnitPage({ params }: PageProps<"/ccea-business/[unit]">) {
  const { unit: slug } = await params;
  const subject = getSubject(SUBJECT)!;
  const u = unitBySlug(SUBJECT, slug);
  if (!u) notFound();
  const content = UNIT_PAGES[u.code];
  const path = `/ccea-business/${slug}`;
  const title = `CCEA ${u.code} ${u.name}: class tests and mark schemes`;
  const others = subject.units.filter((o) => o.code !== u.code);
  const papers = [
    { name: "Quiz", detail: "10 marks in about 10 minutes, on one or two topics", credits: KIND_CREDITS.quiz },
    { name: "Class test", detail: "40 marks in about 30 minutes, on the topics you choose", credits: KIND_CREDITS["class-test"] },
    { name: "Mock paper", detail: `${u.examMinutes} minutes and ${u.examMarks} marks, like the real ${u.code} exam`, credits: KIND_CREDITS.mock },
    { name: "Revision booklet", detail: "About 60 marks of practice questions across the unit", credits: KIND_CREDITS.booklet },
  ];

  return (
    <main className="pt-14">
      <JsonLd
        data={[
          {
            "@context": "https://schema.org",
            "@type": "WebPage",
            name: title,
            url: `${appUrl()}${path}`,
            dateModified: SITE.updated,
            author: authorLd(),
            publisher: { "@id": ORG_ID() },
            about: {
              "@type": "Course",
              name: `CCEA GCE Business Studies ${u.code}: ${u.name}`,
              provider: { "@type": "Organization", name: "CCEA", url: "https://ccea.org.uk" },
            },
          },
          breadcrumbLd([
            ["Home", "/"],
            ["CCEA Business", "/ccea-business"],
            [`${u.code} ${u.name}`, path],
          ]),
        ]}
      />
      <nav aria-label="Breadcrumb" className="mb-4 px-1 text-sm text-text-3">
        <Link href="/ccea-business">CCEA Business</Link> <span aria-hidden="true">/</span> {u.code}
      </nav>
      <header className="mb-8 px-1">
        <p className="text-sm font-semibold text-ink">
          CCEA GCE Business Studies · {u.level}
        </p>
        <h1 className="tracking-display mt-1 max-w-[22ch] text-[34px] leading-[1.1] font-[680] sm:text-[40px]">{title}</h1>
        <p className="mt-3 max-w-[62ch] text-[17px] text-text-2">
          {u.code} {u.name} is {u.level === "AS" ? "an AS" : "an A2"} unit of CCEA GCE Business Studies. The exam lasts {u.examMinutes} minutes and is worth{" "}
          {u.examMarks} marks. {u.format} SetAndMark writes original papers in that format, with mark schemes, in about two minutes.
        </p>
        <p className="mt-2 text-sm text-text-3">Last updated {SITE.updatedLabel}</p>
      </header>

      <div className="grid gap-4 lg:grid-cols-[1.2fr_1fr]">
        <Panel>
          <h2 className="m-0 text-[21px] font-[680]">The {u.code} exam at a glance</h2>
          <dl className="mt-4 grid grid-cols-[auto_1fr] gap-x-6 gap-y-2.5">
            <dt className="text-text-3">Level</dt>
            <dd className="m-0">{u.level}</dd>
            <dt className="text-text-3">Exam length</dt>
            <dd className="m-0">{u.examMinutes} minutes</dd>
            <dt className="text-text-3">Total marks</dt>
            <dd className="m-0">{u.examMarks}</dd>
            <dt className="text-text-3">Format</dt>
            <dd className="m-0">{u.format}</dd>
            <dt className="text-text-3">Topics</dt>
            <dd className="m-0">{u.topics.length}</dd>
          </dl>
          <p className="mt-4 mb-0 text-text-2">{content.intro}</p>
          <p className="mt-3 mb-0 text-sm text-text-3">
            Exam details from the{" "}
            <a href={SITE.cceaSpecUrl} rel="noopener">
              CCEA GCE Business Studies specification
            </a>
            .
          </p>
        </Panel>
        <Panel>
          <h2 className="m-0 text-[21px] font-[680]">Topics in {u.code}</h2>
          <ul className="mt-3 mb-0 grid list-disc gap-1.5 pl-5 text-text-2">
            {u.topics.map((t) => {
              const g = slug === "as-1" ? guideForTopic(t) : undefined;
              return <li key={t}>{g ? <Link href={`/ccea-business/as-1/${g.slug}`}>{t}</Link> : t}</li>;
            })}
          </ul>
          <p className="mt-4 mb-0 text-sm text-text-3">
            Tick the topics you've taught and SetAndMark only tests those.{slug === "as-1" ? " Each linked topic has a free revision guide." : ""}
          </p>
        </Panel>
      </div>

      <section aria-labelledby="papers" className="mt-12">
        <h2 id="papers" className="tracking-display px-1 text-[28px] font-[680]">
          Papers you can make for {u.code}
        </h2>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[520px] border-collapse text-left">
            <thead>
              <tr className="border-b border-line text-sm text-text-3">
                <th className="py-2 pr-4 font-semibold">Paper</th>
                <th className="py-2 pr-4 font-semibold">What you get</th>
                <th className="py-2 font-semibold">Credits</th>
              </tr>
            </thead>
            <tbody>
              {papers.map((p) => (
                <tr key={p.name} className="border-b border-line">
                  <td className="py-2.5 pr-4 font-semibold">{p.name}</td>
                  <td className="py-2.5 pr-4 text-text-2">{p.detail}</td>
                  <td className="py-2.5">{p.credits}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-3 px-1 text-sm text-text-3">Every paper comes with a mark scheme. Longer answers are marked in levels, and calculations have worked answers.</p>
      </section>

      <section aria-labelledby="example" className="mt-12">
        <h2 id="example" className="tracking-display px-1 text-[28px] font-[680]">
          An example {u.code} question
        </h2>
        <div className="paper-sheet mt-4 max-w-[680px] p-8 text-[14px] leading-[1.55] sm:p-10">
          <p className="m-0">{content.example.business}</p>
          <div className="mt-4 flex gap-3">
            <b>1</b>
            <span className="flex-1">{content.example.question}</span>
            <b>[{content.example.marks}]</b>
          </div>
        </div>
        <p className="mt-3 px-1 text-sm text-text-3">A sample written for this page. The business is fictional, like every business in a SetAndMark paper.</p>
      </section>

      <section aria-labelledby="more" className="mt-12">
        <h2 id="more" className="tracking-display px-1 text-[24px] font-[680]">
          Other CCEA Business units
        </h2>
        <ul className="mt-3 grid list-disc gap-2 pl-6">
          {others.map((o) => (
            <li key={o.code}>
              <Link href={`/ccea-business/${unitSlug(o.code)}`}>
                {o.code} {o.name}
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <div className="mt-10 flex flex-wrap items-center gap-4">
        <ButtonLink href="/sign-in" size="lg">
          Make an {u.code} paper
        </ButtonLink>
        <p className="m-0 text-sm text-text-3">SetAndMark is independent and not endorsed by CCEA.</p>
      </div>
    </main>
  );
}
