import Link from "next/link";
import { JsonLd } from "@/components/json-ld";
import { ButtonLink } from "@/components/ui/button";
import { Panel } from "@/components/ui/panel";
import { SITE, ORG_ID, appUrl, authorLd, breadcrumbLd, pageMeta } from "@/lib/site";
import { liveSubjects, qualification, subjectPath } from "@/lib/subject-pages";

const TITLE = "CCEA GCSE and A level subjects";

export const metadata = pageMeta("/subjects", TITLE, "Every CCEA GCSE, AS and A2 subject Setwise writes practice papers and mark schemes for, with the units and topics in each.");

export default function Subjects() {
  const { gcse, aLevel } = liveSubjects();
  const groups = [
    { id: "a-level", title: "AS and A2", list: aLevel },
    { id: "gcse", title: "GCSE", list: gcse },
  ];
  return (
    <main className="pt-14">
      <JsonLd
        data={[
          {
            "@context": "https://schema.org",
            "@type": "CollectionPage",
            name: TITLE,
            url: `${appUrl()}/subjects`,
            dateModified: SITE.updated,
            author: authorLd(),
            publisher: { "@id": ORG_ID() },
            hasPart: [...aLevel, ...gcse].map((s) => ({ "@type": "WebPage", name: qualification(s), url: `${appUrl()}${subjectPath(s)}` })),
          },
          breadcrumbLd([
            ["Home", "/"],
            ["Subjects", "/subjects"],
          ]),
        ]}
      />
      <header className="mb-8 px-1">
        <h1 className="tracking-display m-0 max-w-[20ch] text-[34px] leading-[1.1] font-[680] sm:text-[40px]">Subjects you can make papers for</h1>
        <p className="mt-3 max-w-[64ch] text-[17px] text-text-2">
          Setwise covers {aLevel.length} CCEA subjects at AS and A2, and {gcse.length} at GCSE. Choose one to see its units and topics.
        </p>
        <p className="mt-2 max-w-[64ch] text-text-2">
          Papers are written work only. Listening tests, speaking tests, practicals and coursework aren&apos;t included, and questions never depend on a picture or a recording.
        </p>
      </header>
      {groups.map((g) => (
        <Panel key={g.id} className="mb-6">
          <h2 className="m-0 text-[21px] font-[680]">{g.title}</h2>
          <ul className="mt-3 mb-0 grid list-none gap-x-6 gap-y-2 p-0 sm:grid-cols-2 lg:grid-cols-3">
            {g.list.map((s) => (
              <li key={s.id}>
                <Link href={subjectPath(s)}>{s.name}</Link>
              </li>
            ))}
          </ul>
        </Panel>
      ))}
      <p className="mt-6 px-1 text-sm text-text-3">Setwise is independent and is not endorsed by CCEA. It is told to write its own questions and never to copy CCEA papers.</p>
      <div className="mt-8">
        <ButtonLink href="/sign-in" size="lg">
          Make a paper free
        </ButtonLink>
      </div>
    </main>
  );
}
