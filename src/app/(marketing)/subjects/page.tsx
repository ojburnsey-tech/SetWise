import { JsonLd } from "@/components/json-ld";
import { ButtonLink } from "@/components/ui/button";
import type { Subject } from "@/lib/curriculum";
import { SITE, ORG_ID, appUrl, authorLd, breadcrumbLd, pageMeta } from "@/lib/site";
import { liveSubjects, qualification, subjectPath } from "@/lib/subject-pages";
import { SubjectDirectory } from "./directory";

const TITLE = "CCEA GCSE and A level subjects";

export const metadata = pageMeta("/subjects", TITLE, "Find your CCEA GCSE, AS or A2 subject. Try free original questions, download the answers and check the units and topics you can use in SetAndMark.");

function guide(s: Subject) {
  return { name: s.name, board: s.board, path: subjectPath(s) };
}

export default function Subjects() {
  const { gcse, aLevel } = liveSubjects();
  return (
    <main className="pt-9 sm:pt-14">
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
      <header className="mb-6 px-1">
        <h1 className="tracking-display m-0 text-[34px] leading-[1.1] font-[680] sm:text-[40px]">Free samples by subject</h1>
        <p className="mt-3 max-w-[64ch] text-[17px] text-text-2">
          Choose from {gcse.length} CCEA subjects at GCSE and {aLevel.length} at AS and A2. See the topics, print a short exercise and check the answers without signing in.
        </p>
      </header>
      <SubjectDirectory groups={[
        { title: "GCSE", levels: ["GCSE"], list: gcse.map(guide) },
        { title: "AS and A2", levels: ["AS", "A2"], list: aLevel.map(guide) },
      ]} />
      <p className="mt-6 max-w-[64ch] px-1 text-text-2">
        SetAndMark makes written practice. Listening and speaking tests, practicals and coursework are outside its scope. The questions work without pictures or recordings.
      </p>
      <p className="mt-6 px-1 text-sm text-text-3">SetAndMark is independent and is not endorsed by CCEA. It is told to write its own questions and never to copy CCEA papers.</p>
      <div className="mt-8">
        <ButtonLink href="/sign-in" size="lg">
          Make a paper free
        </ButtonLink>
      </div>
    </main>
  );
}
