import Link from "next/link";
import { JsonLd } from "@/components/json-ld";
import { PublicSamples } from "@/components/public-samples";
import { ButtonLink } from "@/components/ui/button";
import { Panel } from "@/components/ui/panel";
import { getSubject, unitSlug } from "@/lib/curriculum";
import { AS1_GUIDES } from "@/lib/guides";
import { SITE, appUrl, authorLd, breadcrumbLd, ORG_ID, pageMeta } from "@/lib/site";

const TITLE = "CCEA A-level Business class tests and mark schemes";

export const metadata = pageMeta(
  "/ccea-business",
  TITLE,
  "Free AS and A2 questions and answers for CCEA GCE Business Studies, with the topics and format of each unit and original practice papers with mark schemes.",
);

export default function CceaBusiness() {
  const s = getSubject("ccea-business")!;
  const topicCount = s.units.reduce((n, u) => n + u.topics.length, 0);
  return (
    <main className="pt-8 sm:pt-12">
      <JsonLd
        data={[
          {
            "@context": "https://schema.org",
            "@type": "WebPage",
            name: TITLE,
            url: `${appUrl()}/ccea-business`,
            dateModified: SITE.updated,
            author: authorLd(),
            publisher: { "@id": ORG_ID() },
            about: { "@type": "Course", name: "CCEA GCE Business Studies", provider: { "@type": "Organization", name: "CCEA", url: "https://ccea.org.uk" } },
            hasPart: s.units.map((u) => ({ "@type": "WebPage", name: `${u.code} ${u.name}`, url: `${appUrl()}/ccea-business/${unitSlug(u.code)}` })),
          },
          breadcrumbLd([
            ["Home", "/"],
            ["CCEA Business", "/ccea-business"],
          ]),
        ]}
      />
      <nav aria-label="Breadcrumb" className="px-1 text-sm">
        <Link href="/subjects">Subjects</Link> <span aria-hidden="true">/</span> Business Studies
      </nav>
      <header className="mt-3 mb-8 px-1">
        <h1 className="tracking-display m-0 max-w-[28ch] text-[34px] leading-[1.1] font-[680] sm:text-[40px]">CCEA A level Business Studies practice papers</h1>
        <p className="mt-3 max-w-[64ch] text-[17px] text-text-2">
          Choose from <a href="#units">{topicCount} topics across {s.units.length} units</a> for a class test, mock paper or revision booklet. Mark schemes include levels for longer answers.
        </p>
      </header>

      <PublicSamples subject={s} />
      <Panel className="mb-8">
        <h2 className="m-0 text-[21px] font-[680]">How the CCEA Business A level is examined</h2>
        <p className="mt-2 mb-0 max-w-[70ch] text-text-2">
          CCEA GCE Business Studies has four units, two at AS and two at A2, and every unit is assessed by an external exam. AS counts for 40% of the full A level and A2
          for 60%. The AS units use short case studies with four-part questions; the A2 units use one longer case study with linked questions and data, and include
          synoptic assessment across the course.
        </p>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[560px] border-collapse text-left">
            <thead>
              <tr className="border-b border-line text-sm text-text-3">
                <th className="py-2 pr-4 font-semibold">Unit</th>
                <th className="py-2 pr-4 font-semibold">Level</th>
                <th className="py-2 pr-4 font-semibold">Exam</th>
                <th className="py-2 font-semibold">Format</th>
              </tr>
            </thead>
            <tbody>
              {s.units.map((u) => (
                <tr key={u.code} className="border-b border-line align-top">
                  <td className="py-2.5 pr-4 font-semibold">
                    <Link href={`/ccea-business/${unitSlug(u.code)}`}>
                      {u.code} {u.name}
                    </Link>
                  </td>
                  <td className="py-2.5 pr-4">{u.level}</td>
                  <td className="py-2.5 pr-4 whitespace-nowrap">
                    {u.examMinutes} min, {u.examMarks} marks
                  </td>
                  <td className="py-2.5 text-text-2">{u.format}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-3 mb-0 text-sm text-text-3">
          Source:{" "}
          <a href={SITE.cceaSpecUrl} rel="noopener">
            CCEA GCE Business Studies (2016) specification
          </a>
          .
        </p>
      </Panel>

      <h2 id="units" className="tracking-display scroll-mt-24 px-1 text-[28px] font-[680]">Topics by unit</h2>
      <div className="mt-4 grid gap-4 md:grid-cols-2">
        {s.units.map((u) => (
          <Panel key={u.code}>
            <p className="m-0 text-sm font-semibold text-ink">
              {u.level} · Unit {u.code}
            </p>
            <h3 className="mt-1 mb-2 text-[20px] font-[680]">{u.name}</h3>
            <ul className="mt-3 mb-0 grid list-disc gap-1 pl-5 text-text-2">
              {u.topics.map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ul>
            <p className="mt-4 mb-0">
              <Link href={`/ccea-business/${unitSlug(u.code)}`}>
                {u.code} papers, format and an example question
              </Link>
            </p>
          </Panel>
        ))}
      </div>
      <Panel className="mt-6">
        <h2 className="m-0 text-[21px] font-[680]">Free guides</h2>
        <ul className="mt-3 mb-0 grid list-disc gap-1.5 pl-5">
          <li>
            <Link href="/ccea-business/command-words">CCEA Business command words</Link>: what each one asks for and where marks are lost
          </li>
          <li>
            <Link href="/ccea-business/levels-marking">How levels-based marking works</Link> at AS and A2
          </li>
          <li>
            AS 1 revision guides:{" "}
            {AS1_GUIDES.map((g, i) => (
              <span key={g.slug}>
                {i ? ", " : ""}
                <Link href={`/ccea-business/as-1/${g.slug}`}>{g.topic.toLowerCase()}</Link>
              </span>
            ))}
          </li>
        </ul>
      </Panel>
      <p className="mt-6 px-1 text-sm text-text-3">SetAndMark is independent and is not endorsed by CCEA. It is told to write its own questions and never to copy CCEA papers.</p>
      <div className="mt-8">
        <ButtonLink href="/sign-in" size="lg">
          Make a Business paper free
        </ButtonLink>
      </div>
    </main>
  );
}
