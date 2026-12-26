import Link from "next/link";
import { JsonLd } from "@/components/json-ld";
import { ButtonLink } from "@/components/ui/button";
import { Panel } from "@/components/ui/panel";
import { SITE, appUrl, authorLd, breadcrumbLd, ORG_ID, organizationLd, pageMeta, supportEmail } from "@/lib/site";

export const metadata = pageMeta(
  "/about",
  "About SetAndMark",
  "SetAndMark writes original CCEA-style practice papers and mark schemes for GCSE and A level teachers in Northern Ireland. How it works and what it won't do.",
);

const steps = [
  { t: "Plan", d: "SetAndMark reads the unit, the topics you've taught and the length you chose, then plans the paper: the case study, the command words and the marks for each part." },
  { t: "Write", d: "Each question is written in the CCEA style, with its own context and figures, rather than one taken from a past paper." },
  { t: "Mark", d: "It writes the mark scheme alongside the questions: levels for extended answers, worked answers for calculations, and optional model answers." },
  { t: "Check", d: "A final step makes sure the marks add up to the total you asked for, then lays the paper out ready for you to check and print." },
];

export default function About() {
  const email = supportEmail();
  return (
    <main className="pt-14">
      <JsonLd
        data={[
          {
            "@context": "https://schema.org",
            "@type": "AboutPage",
            name: "About SetAndMark",
            url: `${appUrl()}/about`,
            dateModified: SITE.updated,
            author: authorLd(),
            mainEntity: { "@id": ORG_ID() },
          },
          organizationLd(),
          breadcrumbLd([
            ["Home", "/"],
            ["About", "/about"],
          ]),
        ]}
      />
      <header className="mb-8 px-1">
        <h1 className="tracking-display text-[34px] leading-[1.1] font-[680] sm:text-[40px]">About SetAndMark</h1>
        <p className="mt-3 max-w-[62ch] text-[17px] text-text-2">
          SetAndMark makes original practice papers for teachers of CCEA GCSE and A level subjects in Northern Ireland. It exists so a good class test takes two minutes to make,
          not an evening.
        </p>
        <p className="mt-2 text-sm text-text-3">Last updated {SITE.updatedLabel}</p>
      </header>

      <section aria-labelledby="how" className="mb-12">
        <h2 id="how" className="tracking-display px-1 text-[28px] font-[680]">
          How a paper is written
        </h2>
        <p className="mt-2 max-w-[62ch] px-1 text-text-2">
          SetAndMark uses Claude, an AI model made by Anthropic, guided by the CCEA specification and exam formats. Each paper goes through four steps, and you can watch
          them happen.
        </p>
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((s, i) => (
            <Panel key={s.t}>
              <p className="m-0 text-sm font-semibold text-ink">Step {i + 1}</p>
              <h3 className="mt-1 text-[19px] font-[650]">{s.t}</h3>
              <p className="m-0 mt-1 text-text-2">{s.d}</p>
            </Panel>
          ))}
        </div>
      </section>

      <section aria-labelledby="promises" className="mb-12">
        <h2 id="promises" className="tracking-display px-1 text-[28px] font-[680]">
          What SetAndMark won't do
        </h2>
        <ul className="mt-3 grid max-w-[66ch] list-disc gap-2 pl-6 text-text-2">
          <li>Set out to copy or reword past papers. SetAndMark is told to write its own questions, and we look into any that seem too close.</li>
          <li>Ask for pupils' names. A class is a year group, a level and a list of topics.</li>
          <li>Use your papers or classes to train AI models.</li>
          <li>Claim to be official. SetAndMark is independent and is not endorsed by CCEA.</li>
        </ul>
        <p className="mt-3 max-w-[66ch] px-1 text-text-2">
          Papers are a starting point for your judgement. Read each one before your class sits it; you can remake or edit any question first. Read more in the{" "}
          <Link href="/privacy">privacy notice</Link> and <Link href="/terms">terms</Link>.
        </p>
      </section>

      <section aria-labelledby="contact" className="mb-10">
        <h2 id="contact" className="tracking-display px-1 text-[28px] font-[680]">
          Get in touch
        </h2>
        <p className="mt-2 max-w-[62ch] px-1 text-text-2">
          {email ? (
            <>
              Email <a href={`mailto:${email}`}>{email}</a>. A person reads every message, and we aim to reply within two working days.
            </>
          ) : (
            <>
              Answers to most questions are on the <Link href="/help">help page</Link>.
            </>
          )}
        </p>
      </section>

      <ButtonLink href="/sign-in" size="lg">
        Make your first paper
      </ButtonLink>
    </main>
  );
}
