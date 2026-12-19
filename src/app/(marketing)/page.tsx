import { JsonLd } from "@/components/json-ld";
import { ButtonLink } from "@/components/ui/button";
import { Panel } from "@/components/ui/panel";
import { SITE, appUrl } from "@/lib/site";
import { FAQ } from "@/lib/faq";

const steps = [
  { n: "1", t: "Pick the class", d: "Year group, unit and the topics you've taught. Setwise only tests what they know." },
  { n: "2", t: "Choose how long", d: "A 10-minute quiz, a 40-mark class test or a full revision booklet." },
  { n: "3", t: "Print or post it", d: "Download a PDF or Word file, or post it straight to Google Classroom." },
];

const features = [
  { t: "Looks like the real exam", d: "Case studies, command words, mark splits and layout in the style of CCEA papers, so pupils practise the format they'll sit." },
  { t: "Original questions, every time", d: "New businesses and new figures. Nothing is copied from past papers, so your class can't look the answers up." },
  { t: "Mark schemes you can use", d: "Levels-based schemes for the long answers, worked answers for calculations and optional model answers." },
  { t: "Fix one question, not the whole paper", d: "Remake a single question easier or harder, go back to any earlier version, or make a Version B for absent pupils." },
  { t: "Honest progress", d: "You see each real step while your paper is written: planning, each question, the mark scheme and the final check." },
  { t: "Built for departments", d: "Share papers and a school template, and give each teacher a fair share of the department's credits." },
];

export default function Home() {
  return (
    <main>
      <JsonLd
        data={[
          { "@context": "https://schema.org", "@type": "Organization", name: SITE.name, url: appUrl(), logo: `${appUrl()}/icon.svg` },
          {
            "@context": "https://schema.org",
            "@type": "SoftwareApplication",
            name: SITE.name,
            applicationCategory: "EducationalApplication",
            operatingSystem: "Web",
            description: SITE.description,
            offers: [
              { "@type": "Offer", name: "Free", price: "0", priceCurrency: "GBP" },
              { "@type": "Offer", name: "Pro", price: "7.99", priceCurrency: "GBP" },
            ],
            audience: { "@type": "EducationalAudience", educationalRole: "teacher" },
          },
        ]}
      />
      <section className="px-1 pt-20 pb-12 text-center sm:pt-28">
        <p className="text-sm font-semibold text-ink">For CCEA A-level Business teachers</p>
        <h1 className="tracking-display mx-auto mt-3 max-w-[14ch] text-[44px] leading-[1.04] font-[700] sm:text-[68px]">
          Class tests that look like the real exam
        </h1>
        <p className="mx-auto mt-5 max-w-[52ch] text-[19px] text-text-2">
          Setwise writes original, exam-style papers with full mark schemes in about two minutes. Check them, print them, and get your evening back.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <ButtonLink href="/sign-in" size="lg">
            Make your first paper free
          </ButtonLink>
          <ButtonLink href="/ccea-business" size="lg" variant="outline">
            See what's covered
          </ButtonLink>
        </div>
        <p className="mt-4 text-sm text-text-3">No card needed. Your first paper takes about two minutes.</p>
      </section>

      <section aria-label="Example paper" className="mx-auto max-w-[920px]">
        <div className="paper-sheet mx-auto max-w-[680px] p-8 text-[14px] leading-[1.55] sm:p-12">
          <p className="m-0 text-[11px] tracking-[0.06em]">A2 BUSINESS STUDIES</p>
          <p className="m-0 mt-1 text-[22px] leading-tight font-bold">
            Assessment Unit A2 1
            <br />
            Class test
          </p>
          <p className="m-0 mt-1 text-[13px]">Time: 30 minutes · Total marks: 40</p>
          <div className="my-4 h-0.5 bg-[#111]" />
          <p className="m-0">
            <b>Ardglass Foods Ltd</b> makes chilled ready meals for supermarkets across Northern Ireland. Its beef stew holds 34% of a market growing by 1% a year.
          </p>
          <div className="mt-4 flex gap-3">
            <b>1</b>
            <span className="flex-1">Using the Boston Matrix, classify the beef stew and the plant-based range. Justify each answer.</span>
            <b>[4]</b>
          </div>
          <div className="mt-3 ml-6 flex flex-col">
            <div className="answer-line" />
            <div className="answer-line" />
          </div>
        </div>
        <p className="mt-3 text-center text-sm text-text-3">A sample question. Every paper Setwise writes uses its own fictional businesses and figures.</p>
      </section>

      <section aria-labelledby="how" className="mt-24">
        <h2 id="how" className="tracking-display px-1 text-[32px] font-[680]">
          Three choices, then it's written
        </h2>
        <div className="mt-6 grid gap-4 sm:grid-cols-3">
          {steps.map((s) => (
            <Panel key={s.n}>
              <p className="m-0 text-sm font-semibold text-ink">Step {s.n}</p>
              <h3 className="mt-1 text-[19px] font-[650]">{s.t}</h3>
              <p className="m-0 mt-1 text-text-2">{s.d}</p>
            </Panel>
          ))}
        </div>
      </section>

      <section aria-labelledby="why" className="mt-24">
        <h2 id="why" className="tracking-display px-1 text-[32px] font-[680]">
          Made for how teachers actually work
        </h2>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((f) => (
            <Panel key={f.t}>
              <h3 className="m-0 text-[18px] font-[650]">{f.t}</h3>
              <p className="m-0 mt-1.5 text-text-2">{f.d}</p>
            </Panel>
          ))}
        </div>
      </section>

      <section aria-labelledby="faq" className="mt-24">
        <h2 id="faq" className="tracking-display px-1 text-[32px] font-[680]">
          Questions teachers ask
        </h2>
        <div className="mt-6 grid gap-3">
          {FAQ.slice(0, 5).map((f) => (
            <Panel as="details" key={f.q} className="p-5">
              <summary className="cursor-pointer text-[17px] font-[650]">{f.q}</summary>
              <p className="m-0 mt-2 text-text-2">{f.a}</p>
            </Panel>
          ))}
        </div>
      </section>

      <section className="mt-24 text-center">
        <h2 className="tracking-display text-[36px] font-[700]">Your next class test, done before the kettle boils</h2>
        <div className="mt-6">
          <ButtonLink href="/sign-in" size="lg">
            Try it free
          </ButtonLink>
        </div>
      </section>
    </main>
  );
}
