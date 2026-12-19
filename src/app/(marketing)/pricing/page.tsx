import type { Metadata } from "next";
import { JsonLd } from "@/components/json-ld";
import { ButtonLink } from "@/components/ui/button";
import { Panel, PageTitle } from "@/components/ui/panel";

export const metadata: Metadata = {
  title: "Pricing",
  description: "Setwise is free to start. Pro is £7.99 a month for teachers who make papers every week. Schools can pay for a whole department.",
  alternates: { canonical: "/pricing" },
};

const plans = [
  {
    name: "Free",
    price: "£0",
    per: "",
    lines: ["About 10 class tests a week", "The Minimal template", "PDF and Word downloads", "Mark schemes included"],
    cta: "Start free",
    href: "/sign-in",
  },
  {
    name: "Pro",
    price: "£7.99",
    per: "a month",
    lines: ["About 60 class tests a week", "Revision booklets and full mocks", "Your own templates and school crest", "Post to Google Classroom", "Cancel in two clicks"],
    cta: "Start free, upgrade later",
    href: "/sign-in",
    featured: true,
  },
  {
    name: "School",
    price: "£5",
    per: "per teacher a month",
    lines: ["A shared credit pool for the department", "Set a fair limit for each teacher", "Shared library and school template", "Pay by card or invoice"],
    cta: "Set up a department",
    href: "/sign-in",
  },
];

export default function Pricing() {
  return (
    <main className="pt-14">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Product",
          name: "Setwise",
          offers: plans.map((p) => ({ "@type": "Offer", name: p.name, price: p.price.replace("£", ""), priceCurrency: "GBP" })),
        }}
      />
      <PageTitle title="Simple pricing" lede="Start free. Pay only if Setwise saves you time every week." />
      <div className="grid gap-4 md:grid-cols-3">
        {plans.map((p) => (
          <Panel key={p.name} className={`flex flex-col gap-4 ${p.featured ? "ring-2 ring-ink" : ""}`}>
            <h2 className="m-0 text-[20px] font-[680]">{p.name}</h2>
            <p className="m-0">
              <span className="text-[40px] font-[700] tracking-[-0.03em]">{p.price}</span> <span className="text-text-3">{p.per}</span>
            </p>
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
      <p className="mt-6 px-1 text-sm text-text-3">Prices include VAT where it applies. A class test uses about 2 credits and a revision booklet about 6.</p>
    </main>
  );
}
