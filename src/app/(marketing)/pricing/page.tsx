import { JsonLd } from "@/components/json-ld";
import { ButtonLink } from "@/components/ui/button";
import { Panel } from "@/components/ui/panel";
import { KIND_CREDITS } from "@/lib/papers/types";
import { SITE, appUrl, authorLd, breadcrumbLd, ORG_ID, pageMeta } from "@/lib/site";

const TITLE = "Pricing: Free, Pro at £7.99 a month, and School plans";

export const metadata = pageMeta(
  "/pricing",
  TITLE,
  "Start with 20 credits a week at no cost. Pro is £7.99 a month for 120 credits a week. School is £5 per teacher a month for a shared department pool.",
);

const plans = [
  {
    name: "Free",
    price: "£0",
    amount: "0",
    per: "",
    summary: "20 credits a week, about 10 class tests",
    lines: ["The Minimal template", "PDF and Word downloads", "Mark schemes included"],
    cta: "Start now",
    href: "/sign-in",
  },
  {
    name: "Pro",
    price: "£7.99",
    amount: "7.99",
    per: "a month",
    summary: "120 credits a week, about 60 class tests",
    lines: ["Revision booklets and full mocks", "Your own templates and school crest", "Post to Google Classroom", "Cancel in two clicks"],
    cta: "Try it, upgrade later",
    href: "/sign-in",
    featured: true,
  },
  {
    name: "School",
    price: "£5",
    amount: "5",
    per: "per teacher a month",
    summary: "A shared pool of 1,200 credits a term",
    lines: ["Set a fair limit for each teacher", "Shared library and school template", "Pay by card or invoice"],
    cta: "Set up a department",
    href: "/sign-in",
  },
];

const costs = [
  ["Quiz", "10 marks, about 10 minutes", KIND_CREDITS.quiz],
  ["Class test", "40 marks, about 30 minutes", KIND_CREDITS["class-test"]],
  ["Mock paper", "The full length and marks of the unit exam", KIND_CREDITS.mock],
  ["Revision booklet", "About 60 marks of practice questions", KIND_CREDITS.booklet],
  ["Remake one question", "Easier, harder or just different", 1],
  ["Version B", "A parallel paper for absent pupils", 1],
] as const;

const billing = [
  {
    q: "What happens when I run out of credits?",
    a: "Free and Pro credits refresh every Monday. There is also a short-term limit of 8 credits every five hours on Free and 40 on Pro, so one busy evening can't use the whole week.",
  },
  {
    q: "Can I cancel or pause?",
    a: "Cancel Pro in two clicks and keep it until the end of the month you've paid for. You can pause billing over the summer holidays and pick up again in September.",
  },
  {
    q: "Do failed papers use credits?",
    a: "No. If a paper can't be finished, the credits go straight back to your allowance.",
  },
  {
    q: "Can the school pay by invoice?",
    a: "Yes. The School plan can be paid by card or invoice, and the department lead decides how the term's credits are shared.",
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
          SetAndMark has three plans. Free gives each teacher 20 credits a week, enough for about 10 class tests. Pro costs £7.99 a month for 120 credits a week. School costs £5
          per teacher a month and gives the department a shared pool of 1,200 credits a term.
        </p>
      </header>
      <div className="grid gap-4 md:grid-cols-3">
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
      <p className="mt-4 px-1 text-sm text-text-3">Prices are the full amount you pay, including any VAT. Pro and School renew every month until you cancel. Cancel Pro within 14 days for a full refund. Last updated {SITE.updatedLabel}.</p>

      <section aria-labelledby="credits" className="mt-14">
        <h2 id="credits" className="tracking-display px-1 text-[28px] font-[680]">
          What a credit buys
        </h2>
        <p className="mt-2 max-w-[62ch] px-1 text-text-2">Credits measure how much writing a paper takes. Longer papers use more.</p>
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
