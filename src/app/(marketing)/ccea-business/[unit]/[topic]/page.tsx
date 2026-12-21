import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { JsonLd } from "@/components/json-ld";
import { ButtonLink } from "@/components/ui/button";
import { Panel } from "@/components/ui/panel";
import { AS1_GUIDES, guideBySlug } from "@/lib/guides";
import { SITE, appUrl, authorLd, breadcrumbLd, ORG_ID, pageMeta } from "@/lib/site";

const UNIT = "as-1";

export function generateStaticParams() {
  return AS1_GUIDES.map((g) => ({ unit: UNIT, topic: g.slug }));
}

export async function generateMetadata({ params }: PageProps<"/ccea-business/[unit]/[topic]">): Promise<Metadata> {
  const { unit, topic } = await params;
  const g = unit === UNIT ? guideBySlug(topic) : undefined;
  if (!g) return {};
  return pageMeta(
    `/ccea-business/${UNIT}/${g.slug}`,
    `${g.topic}: CCEA AS 1 Business revision guide`,
    `${g.topic} for CCEA AS 1 Business: key terms, what examiners look for, common mistakes and practice questions.`.slice(0, 155),
  );
}

export default async function TopicGuide({ params }: PageProps<"/ccea-business/[unit]/[topic]">) {
  const { unit, topic } = await params;
  const g = unit === UNIT ? guideBySlug(topic) : undefined;
  if (!g) notFound();
  const path = `/ccea-business/${UNIT}/${g.slug}`;
  const title = `${g.topic}: AS 1 revision guide`;
  const others = AS1_GUIDES.filter((o) => o.slug !== g.slug);
  return (
    <main className="pt-14">
      <JsonLd
        data={[
          {
            "@context": "https://schema.org",
            "@type": "Article",
            headline: title,
            url: `${appUrl()}${path}`,
            dateModified: SITE.updated,
            author: authorLd(),
            publisher: { "@id": ORG_ID() },
            educationalLevel: "A level",
          },
          breadcrumbLd([
            ["Home", "/"],
            ["CCEA Business", "/ccea-business"],
            ["AS 1 Introduction to Business", `/ccea-business/${UNIT}`],
            [g.topic, path],
          ]),
        ]}
      />
      <nav aria-label="Breadcrumb" className="mb-4 px-1 text-sm text-text-3">
        <Link href="/ccea-business">CCEA Business</Link> <span aria-hidden="true">/</span> <Link href={`/ccea-business/${UNIT}`}>AS 1</Link>{" "}
        <span aria-hidden="true">/</span> {g.topic}
      </nav>
      <header className="mb-8 px-1">
        <p className="text-sm font-semibold text-ink">CCEA AS 1 Introduction to Business · Revision guide</p>
        <h1 className="tracking-display mt-1 max-w-[24ch] text-[34px] leading-[1.1] font-[680] sm:text-[40px]">{g.topic}</h1>
        <p className="mt-3 max-w-[64ch] text-[17px] text-text-2">{g.summary}</p>
        <p className="mt-2 text-sm text-text-3">Last updated {SITE.updatedLabel}</p>
      </header>

      <Panel>
        <h2 className="m-0 text-[21px] font-[680]">Key terms</h2>
        <dl className="mt-3 mb-0 grid gap-3">
          {g.terms.map(([term, def]) => (
            <div key={term}>
              <dt className="font-semibold">{term}</dt>
              <dd className="m-0 text-text-2">{def}</dd>
            </div>
          ))}
        </dl>
      </Panel>

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <Panel>
          <h2 className="m-0 text-[21px] font-[680]">What examiners look for</h2>
          <ul className="mt-3 mb-0 grid list-disc gap-1.5 pl-5 text-text-2">
            {g.examiners.map((x) => (
              <li key={x}>{x}</li>
            ))}
          </ul>
        </Panel>
        <Panel>
          <h2 className="m-0 text-[21px] font-[680]">Common mistakes</h2>
          <ul className="mt-3 mb-0 grid list-disc gap-1.5 pl-5 text-text-2">
            {g.mistakes.map((x) => (
              <li key={x}>{x}</li>
            ))}
          </ul>
        </Panel>
      </div>

      <section aria-labelledby="practice" className="mt-10">
        <h2 id="practice" className="tracking-display px-1 text-[26px] font-[680]">
          Practice questions
        </h2>
        <div className="paper-sheet mt-4 max-w-[680px] p-8 text-[14px] leading-[1.55] sm:p-10">
          {g.practice.map((p, i) => (
            <div key={p.q} className="mt-3 flex gap-3 first:mt-0">
              <b>{i + 1}</b>
              <span className="flex-1">{p.q}</span>
              <b>[{p.marks}]</b>
            </div>
          ))}
        </div>
        <p className="mt-3 px-1 text-sm text-text-3">
          Original questions with fictional businesses. Not sure what each question asks for? Read the <Link href="/ccea-business/command-words">command words guide</Link>.
        </p>
      </section>

      <section aria-labelledby="more" className="mt-10">
        <h2 id="more" className="tracking-display px-1 text-[22px] font-[680]">
          Other AS 1 topics
        </h2>
        <ul className="mt-3 grid list-disc gap-1.5 pl-6">
          {others.map((o) => (
            <li key={o.slug}>
              <Link href={`/ccea-business/${UNIT}/${o.slug}`}>{o.topic}</Link>
            </li>
          ))}
        </ul>
      </section>

      <div className="mt-10 flex flex-wrap items-center gap-4">
        <ButtonLink href="/sign-in" size="lg">
          Make a {g.topic.toLowerCase()} test with a mark scheme
        </ButtonLink>
        <p className="m-0 text-sm text-text-3">Setwise is independent and not endorsed by CCEA.</p>
      </div>
    </main>
  );
}
