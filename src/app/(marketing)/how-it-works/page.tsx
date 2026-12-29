import { JsonLd } from "@/components/json-ld";
import { ButtonLink } from "@/components/ui/button";
import { Panel } from "@/components/ui/panel";
import Link from "next/link";
import { getSubject, unitSlug } from "@/lib/curriculum";
import { FAQ } from "@/lib/faq";
import { PRO_PENCE, SEAT_PENCE, TUTOR_PENCE } from "@/lib/legal/offer";
import { samplesFor } from "@/lib/public-samples";
import { SAMPLE_PDF } from "@/lib/sample-paper";
import { liveSubjects } from "@/lib/subject-pages";
import { SITE, appUrl, breadcrumbLd, ORG_ID, organizationLd, pageMeta } from "@/lib/site";

export const metadata = pageMeta(
  "/how-it-works",
  "How it works",
  "Try free CCEA-style questions for GCSE, AS and A2. See how to choose topics, make a class test with a mark scheme and print it or export it to Word.",
);

const steps = [
  { n: "1", t: "Pick the topics", d: "Choose a subject and level, then the unit and topics you’ve taught. You can link a class later." },
  { n: "2", t: "Choose how long", d: "A 10-minute quiz, a 40-mark class test or a full revision booklet." },
  { n: "3", t: "Print or post it", d: "Download a PDF or Word file, or post it straight to Google Classroom." },
];

const features = [
  { t: "Looks like the real exam", d: "Sources, command words, mark splits and layout in the style of CCEA papers, so pupils practise the format they'll sit." },
  { t: "New questions for each paper", d: "New contexts and new figures. Setwise is told to write its own questions and never to copy past papers." },
  { t: "Mark schemes you can use", d: "Levels-based schemes for the long answers, worked answers for calculations and optional model answers." },
  { t: "Fix one question, not the whole paper", d: "Remake a single question easier or harder, go back to any earlier version, or make a Version B for absent pupils." },
  { t: "Honest progress", d: "You see each real step while your paper is written: planning, each question, the mark scheme and the final check." },
  { t: "Built for departments", d: "Share papers and a school template, and give each teacher a fair share of the department's credits." },
];

export default function HowItWorks() {
  const business = getSubject("ccea-business")!;
  const units = business.units;
  const example = samplesFor(business).find(sample => sample.level === "A2")!;
  const { gcse, aLevel } = liveSubjects();
  return (
    <main>
      <JsonLd
        data={[
          organizationLd(),
          breadcrumbLd([
            ["Home", "/"],
            ["How it works", "/how-it-works"],
          ]),
          {
            "@context": "https://schema.org",
            "@type": "SoftwareApplication",
            name: SITE.name,
            url: `${appUrl()}/`,
            applicationCategory: "EducationalApplication",
            operatingSystem: "Web",
            description: SITE.description,
            author: { "@id": ORG_ID() },
            publisher: { "@id": ORG_ID() },
            offers: [
              { "@type": "Offer", name: "Free", price: "0", priceCurrency: "GBP" },
              { "@type": "Offer", name: "Pro", price: (PRO_PENCE / 100).toFixed(2), priceCurrency: "GBP" },
              { "@type": "Offer", name: "Tutor", price: (TUTOR_PENCE / 100).toFixed(2), priceCurrency: "GBP" },
              { "@type": "Offer", name: "School", price: (SEAT_PENCE / 100).toFixed(2), priceCurrency: "GBP", description: "Per teacher a month" },
            ],
            audience: { "@type": "EducationalAudience", educationalRole: "teacher" },
          },
        ]}
      />
      <section className="px-1 pt-12 pb-10 text-center sm:pt-20 sm:pb-14">
        <p className="text-sm font-semibold text-ink">For CCEA GCSE and A level teachers</p>
        <h1 className="tracking-display mx-auto mt-3 max-w-[14ch] text-[44px] leading-[1.04] font-[700] sm:text-[68px]">
          A class test on the topics you’ve taught
        </h1>
        <p className="mx-auto mt-5 max-w-[52ch] text-[19px] text-text-2">
          Pick your subject, topics and time limit. Setwise writes an original practice paper and mark scheme for you to check, edit and print.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <ButtonLink href="/sign-in" size="lg">
            Make your first paper free
          </ButtonLink>
          <ButtonLink href="/subjects" size="lg" variant="outline">
            Try free questions by subject
          </ButtonLink>
        </div>
        <p className="mt-4 text-sm text-text-3">No card needed. You can try the samples without signing in.</p>
      </section>

      <section aria-label="Example paper" className="mx-auto max-w-[920px]">
        <div className="paper-sheet mx-auto max-w-[680px] p-8 text-[14px] leading-[1.55] sm:p-12">
          <p className="m-0 text-[11px] tracking-[0.06em]">A2 BUSINESS STUDIES</p>
          <p className="m-0 mt-1 text-[22px] leading-tight font-bold">{example.title}</p>
          <p className="m-0 mt-1 text-[13px]">Unit {example.unit} · {example.topic}</p>
          <div className="my-4 h-0.5 bg-[#111]" />
          <p className="m-0">{example.context}</p>
          <div className="mt-4 flex gap-3">
            <b>1</b>
            <span className="flex-1">{example.questions[0][0]}</span>
          </div>
          <div className="mt-3 ml-6 flex flex-col">
            <div className="answer-line" />
            <div className="answer-line" />
          </div>
          <details className="mt-4 ml-6">
            <summary className="cursor-pointer py-2 font-semibold text-ink">Check the calculation</summary>
            <p className="mt-1">{example.questions[0][1]}</p>
          </details>
        </div>
        <p className="mt-3 text-center text-sm text-text-3"><Link href="/ccea-business#free-practice">See both Business Studies exercises and answers</Link></p>
        <div className="mt-5 flex flex-col items-center gap-2">
          <ButtonLink href={SAMPLE_PDF} variant="outline" download>
            Download a full sample paper (PDF)
          </ButtonLink>
          <p className="m-0 text-[13px] text-text-3">An AS 1 class test on motivation and leadership: 40 marks, 45 minutes, with levels-based marking for the longer answers.</p>
        </div>
      </section>

      <section aria-labelledby="what" className="mx-auto mt-24 max-w-[760px] px-1">
        <h2 id="what" className="tracking-display text-[32px] font-[680]">
          What is Setwise?
        </h2>
        <p className="mt-3 text-[17px] text-text-2">
          Setwise is a web app that writes practice papers for teachers of CCEA GCSE and A level subjects in Northern Ireland. You choose a class, the topics you've taught
          and the length of the paper. You get an original paper in the CCEA exam style, with a mark scheme, ready to print, edit in Word or
          post to Google Classroom.
        </p>
        <p className="mt-3 text-[17px] text-text-2">
          It covers {aLevel.length} subjects at AS and A2 and {gcse.length} at GCSE. <Link href="/subjects">See every subject and topic</Link>, from Business Studies and Software Systems
          Development to Chemistry, History and French.
        </p>
        <p className="mt-3 text-[17px] text-text-2">
          In A level Business Studies it covers all four units:{" "}
          {units.map((u, i) => (
            <span key={u.code}>
              <Link href={`/ccea-business/${unitSlug(u.code)}`}>
                {u.code} {u.name}
              </Link>
              {i < units.length - 2 ? ", " : i === units.length - 2 ? " and " : "."}
            </span>
          ))}{" "}
          Business mock papers match the real exam: 90 minutes and 80 marks at AS, 120 minutes and 90 marks at A2.
        </p>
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
