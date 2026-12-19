import type { Metadata } from "next";
import { JsonLd } from "@/components/json-ld";
import { Panel, PageTitle } from "@/components/ui/panel";
import { FAQ } from "@/lib/faq";

export const metadata: Metadata = {
  title: "Help",
  description: "Answers to common questions about making CCEA-style class tests and mark schemes with Setwise.",
  alternates: { canonical: "/help" },
};

export default function Help() {
  return (
    <main className="pt-14">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: FAQ.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
        }}
      />
      <PageTitle title="Help" lede="Quick answers. Still stuck? Email help@example.com and a person will reply within a school day." />
      <div className="grid gap-3">
        {FAQ.map((f) => (
          <Panel as="details" key={f.q} className="p-5">
            <summary className="cursor-pointer text-[17px] font-[650]">{f.q}</summary>
            <p className="m-0 mt-2 text-text-2">{f.a}</p>
          </Panel>
        ))}
      </div>
    </main>
  );
}
