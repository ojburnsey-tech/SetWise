import { JsonLd } from "@/components/json-ld";
import { ButtonLink } from "@/components/ui/button";
import { Panel } from "@/components/ui/panel";
import { allowance, classTests, creditsFor, MARKS_PER_CREDIT, PLANS, refills } from "@/lib/credits-plans";
import { pounds, PRO_PENCE, SEAT_PENCE, TUTOR_PENCE } from "@/lib/legal/offer";
import { BUILT_IN } from "@/lib/templates";
import { SITE, appUrl, authorLd, breadcrumbLd, ORG_ID, pageMeta } from "@/lib/site";

const PRO = pounds(PRO_PENCE);
const TUTOR = pounds(TUTOR_PENCE);
const SEAT = `£${SEAT_PENCE / 100}`;
const POOL = PLANS.school.monthlyPerSeat;
const TITLE = `Pricing: Free, Pro at ${PRO} a month, Tutor and School plans`;

export const metadata = pageMeta(
  "/pricing",
  TITLE,
  `Start with ${allowance("free")} at no cost. Pro is ${PRO} a month for ${allowance("pro")}. Tutor is ${TUTOR} a month for ${allowance("tutor")}. School is ${SEAT} per teacher a month for a shared department pool.`,
);

const plans = [
  {
    name: "Free",
    price: "£0",
    amount: "0",
    per: "",
    summary: `${allowance("free")}: a class test and a quiz`,
    lines: ["Quizzes and class tests with mark schemes", `All ${BUILT_IN.length} built-in designs`, "Edit anything on the page", "PDF and Word downloads"],
    cta: "Start now",
    href: "/sign-in",
  },
  {
    name: "Pro",
    price: PRO,
    amount: (PRO_PENCE / 100).toFixed(2),
    per: "a month",
    summary: `${allowance("pro")}, about ${classTests("pro")} class tests`,
    lines: ["Revision booklets and full mocks", "Your own templates and school crest", "Post to Google Classroom", "Cancel in two clicks"],
    cta: "Try it, upgrade later",
    href: "/sign-in",
    featured: true,
  },
  {
    name: "Tutor",
    price: TUTOR,
    amount: (TUTOR_PENCE / 100).toFixed(2),
    per: "a month",
    summary: `${allowance("tutor")}, about ${classTests("tutor")} class tests`,
    lines: ["For private tutors teaching CCEA", "Everything in Pro", "Your own name and logo on papers", "Cancel in two clicks"],
    cta: "Try it, upgrade later",
    href: "/sign-in",
  },
  {
    name: "School",
    price: SEAT,
    amount: String(SEAT_PENCE / 100),
    per: "per teacher a month",
    summary: `${POOL} credits a month for each teacher, in one shared pool`,
    lines: ["Everything in Pro for every teacher", "Set a fair limit for each teacher", "Shared library and school template", "Pay by card or invoice"],
    cta: "Set up a department",
    href: "/sign-in",
  },
];

const costs = [
  ["Quiz", "10 marks, about 10 minutes", creditsFor(10)],
  ["Class test", "40 marks, about 30 minutes", creditsFor(40)],
  ["Mock paper", "The full length and marks of the unit exam, such as 80 or 120 marks", `${creditsFor(80)} or ${creditsFor(120)}`],
  ["Revision booklet", "About 60 marks of practice questions", creditsFor(60)],
  ["Remake one question", "Easier, harder or just different", 1],
  ["Version B", "A parallel paper for absent pupils", "Same as the original"],
] as const;

const billing = [
  {
    q: "What happens when I run out of credits?",
    a: `Free credits refill ${refills("free")}. Pro and Tutor credits and School pools refill ${refills("pro")}. You can still open, edit and download everything you've made.`,
  },
  {
    q: "Can I cancel or pause?",
    a: "Cancel Pro or Tutor in two clicks and keep it until the end of the month you've paid for. From May to August you can pause it until September and pay nothing in between.",
  },
  {
    q: "Do failed papers use credits?",
    a: "No. If a paper can't be finished, the credits go straight back to your allowance.",
  },
  {
    q: "Can the school pay by invoice?",
    a: "Yes. The School plan can be paid by card or invoice, and the department lead decides how the month's credits are shared.",
  },
];

export default function Pricing() {
  return (
    <main className="pt-14">
      <JsonLd
        data={[
          {
            "@context": "https://schema.org",
            "@type": "SoftwareApplication",
            name: SITE.name,
            url: `${appUrl()}/`,
            applicationCategory: "EducationalApplication",
            operatingSystem: "Web",
            description: SITE.description,
            publisher: { "@id": ORG_ID() },
            offers: plans.map((p) => ({
              "@type": "Offer",
              name: p.name,
              price: p.amount,
              priceCurrency: "GBP",
              description: `${p.summary}. ${p.lines.join(". ")}.`,
              url: `${appUrl()}/pricing`,
            })),
          },
          {
            "@context": "https://schema.org",
            "@type": "WebPage",
            name: TITLE,
            url: `${appUrl()}/pricing`,
            dateModified: SITE.updated,
            author: authorLd(),
            publisher: { "@id": ORG_ID() },
          },
          breadcrumbLd([
            ["Home", "/"],
            ["Pricing", "/pricing"],
          ]),
        ]}
      />
      <header className="mb-8 px-1">
        <h1 className="tracking-display text-[34px] leading-[1.1] font-[680] sm:text-[40px]">Simple pricing</h1>
        <p className="mt-3 max-w-[62ch] text-[17px] text-text-2">
          Setwise has four plans. Free gives everyone {allowance("free")}, enough for a class test and a quiz. Pro costs {PRO} a month for {allowance("pro")}. Tutor is for private tutors and costs {TUTOR} a month for {allowance("tutor")}.
          School costs {SEAT} per teacher a month and adds {POOL} credits a month to a shared department pool for each one.
        </p>
      </header>
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {plans.map((p) => (
          <Panel key={p.name} className={`flex flex-col gap-4 ${p.featured ? "ring-2 ring-ink" : ""}`}>
            <h2 className="m-0 text-[20px] font-[680]">{p.name}</h2>
            <p className="m-0">
              <span className="text-[40px] font-[700] tracking-[-0.03em]">{p.price}</span> <span className="text-text-3">{p.per}</span>
            </p>
            <p className="m-0 font-semibold">{p.summary}</p>
            <ul className="m-0 flex list-none flex-col gap-2 p-0">
              {p.lines.map((l) => (
                <li key={l} className="flex gap-2.5">
                  <span aria-hidden="true" className="font-bold text-ink">
                    ✓
                  </span>
                  {l}
                </li>
              ))}
            </ul>
            <div className="mt-auto">
              <ButtonLink href={p.href} variant={p.featured ? "solid" : "outline"} className="w-full">
                {p.cta}
              </ButtonLink>
            </div>
          </Panel>
        ))}
      </div>
      <p className="mt-4 px-1 text-sm text-text-3">Prices are the full amount you pay, including any VAT. Paid plans renew every month until you cancel. Cancel Pro or Tutor within 14 days for a full refund. Last updated {SITE.updatedLabel}.</p>

      <section aria-labelledby="credits" className="mt-14">
        <h2 id="credits" className="tracking-display px-1 text-[28px] font-[680]">
          What a credit buys
        </h2>
        <p className="mt-2 max-w-[62ch] px-1 text-text-2">Every {MARKS_PER_CREDIT} marks uses 1 credit, rounded up. Editing and downloading never use any.</p>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[480px] border-collapse text-left">
            <thead>
              <tr className="border-b border-line text-sm text-text-3">
                <th className="py-2 pr-4 font-semibold">What you make</th>
                <th className="py-2 pr-4 font-semibold">Size</th>
                <th className="py-2 font-semibold">Credits</th>
              </tr>
            </thead>
            <tbody>
              {costs.map(([name, size, credits]) => (
                <tr key={name} className="border-b border-line">
                  <td className="py-2.5 pr-4 font-semibold">{name}</td>
                  <td className="py-2.5 pr-4 text-text-2">{size}</td>
                  <td className="py-2.5">{credits}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section aria-labelledby="billing" className="mt-14">
        <h2 id="billing" className="tracking-display px-1 text-[28px] font-[680]">
          Billing questions
        </h2>
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          {billing.map((b) => (
            <Panel key={b.q}>
              <h3 className="m-0 text-[18px] font-[650]">{b.q}</h3>
              <p className="m-0 mt-1.5 text-text-2">{b.a}</p>
            </Panel>
          ))}
        </div>
      </section>
    </main>
  );
}
