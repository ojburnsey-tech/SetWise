import type { Metadata } from "next";
import { JsonLd } from "@/components/json-ld";
import { ButtonLink } from "@/components/ui/button";
import { Panel, PageTitle } from "@/components/ui/panel";
import { getSubject } from "@/lib/curriculum";
import { appUrl } from "@/lib/site";

export const metadata: Metadata = {
  title: "CCEA A-level Business class tests and mark schemes",
  description:
    "Make CCEA GCE Business Studies class tests for AS 1, AS 2, A2 1 and A2 2 with levels-based mark schemes. Original case studies in the style of the real exam.",
  alternates: { canonical: "/ccea-business" },
};

export default function CceaBusiness() {
  const s = getSubject("ccea-business")!;
  return (
    <main className="pt-14">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "WebPage",
          name: "CCEA A-level Business class tests and mark schemes",
          url: `${appUrl()}/ccea-business`,
          about: { "@type": "Course", name: "CCEA GCE Business Studies", provider: { "@type": "Organization", name: "CCEA" } },
        }}
      />
      <PageTitle
        kicker="CCEA GCE Business Studies"
        title="Every unit, every topic, in the exam's own style"
        lede="Setwise writes new case studies and questions that match the format of each CCEA unit, with mark schemes that follow the levels approach used for longer answers."
      />
      <div className="grid gap-4 md:grid-cols-2">
        {s.units.map((u) => (
          <Panel key={u.code}>
            <p className="m-0 text-sm font-semibold text-ink">
              {u.level} · Unit {u.code}
            </p>
            <h2 className="mt-1 mb-2 text-[21px] font-[680]">{u.name}</h2>
            <p className="m-0 text-text-2">
              Real exam: {u.examMinutes} minutes, {u.examMarks} marks. {u.format}
            </p>
            <ul className="mt-3 mb-0 grid gap-1 pl-5 text-text-2">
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
          Make a Business paper free
        </ButtonLink>
      </div>
    </main>
  );
}
