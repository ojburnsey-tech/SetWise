import { JsonLd } from "@/components/json-ld";
import { Panel } from "@/components/ui/panel";
import { FAQ, FAQ_GROUPS } from "@/lib/faq";
import { SITE, appUrl, authorLd, breadcrumbLd, ORG_ID, pageMeta, supportEmail } from "@/lib/site";

export const metadata = pageMeta(
  "/help",
  "Help and FAQs",
  "Answers to teachers' questions about SetAndMark: how papers are written, editing, Google Classroom, credits, cancelling and your data.",
);

const slug = (g: string) => `faq-${g.toLowerCase().replace(/[^a-z]+/g, "-")}`;

export default function Help() {
  const email = supportEmail();
  return (
    <main className="pt-14">
      <JsonLd
        data={[
          {
            "@context": "https://schema.org",
            "@type": "FAQPage",
            name: "Help and FAQs",
            url: `${appUrl()}/help`,
            dateModified: SITE.updated,
            author: authorLd(),
            publisher: { "@id": ORG_ID() },
            mainEntity: FAQ.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
          },
          breadcrumbLd([
            ["Home", "/"],
            ["Help", "/help"],
          ]),
        ]}
      />
      <header className="mb-8 px-1">
        <h1 className="tracking-display text-[34px] leading-[1.1] font-[680] sm:text-[40px]">Help and FAQs</h1>
        <p className="mt-3 max-w-[62ch] text-[17px] text-text-2">
          Quick answers to the questions teachers ask most.{" "}
          {email ? (
            <>
              Still stuck? Email <a href={`mailto:${email}`}>{email}</a> and we aim to reply within two working days.
            </>
          ) : null}
        </p>
        <p className="mt-2 text-sm text-text-3">Last updated {SITE.updatedLabel}</p>
      </header>
      {FAQ_GROUPS.map((g) => (
        <section key={g} aria-labelledby={slug(g)} className="mb-10">
          <h2 id={slug(g)} className="tracking-display mb-3 px-1 text-[24px] font-[680]">
            {g}
          </h2>
          <div className="grid gap-3">
            {FAQ.filter((f) => f.group === g).map((f) => (
              <Panel as="details" key={f.q} className="p-5">
                <summary className="cursor-pointer text-[17px] font-[650]">
                  <h3 className="inline text-[17px] font-[650]">{f.q}</h3>
                </summary>
                <p className="m-0 mt-2 text-text-2">{f.a}</p>
              </Panel>
            ))}
          </div>
        </section>
      ))}
    </main>
  );
}
