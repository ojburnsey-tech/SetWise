import Link from "next/link";
import { Suspense } from "react";
import { AlreadySignedIn } from "@/app/(auth)/sign-in/already-signed-in";
import { SignInFields } from "@/app/(auth)/sign-in/sign-in-form";
import { LogoMark } from "@/components/brand/logo";
import { JsonLd } from "@/components/json-ld";
import { Panel } from "@/components/ui/panel";
import { providers } from "@/lib/auth";
import { ORG_ID, SITE, SITE_ID, appUrl, organizationLd, pageMeta } from "@/lib/site";

export const metadata = pageMeta("/", `${SITE.name}: ${SITE.tagline}`, SITE.shortDescription, {
  title: { absolute: `${SITE.name}: ${SITE.tagline}` },
});

export default function Opening() {
  return (
    <div className="mx-auto flex min-h-dvh max-w-[460px] flex-col px-4">
      <Suspense fallback={null}>
        <AlreadySignedIn />
      </Suspense>
      <JsonLd
        data={[
          organizationLd(),
          {
            "@context": "https://schema.org",
            "@type": "WebSite",
            "@id": SITE_ID(),
            name: SITE.name,
            url: `${appUrl()}/`,
            inLanguage: "en-GB",
            publisher: { "@id": ORG_ID() },
          },
        ]}
      />
      <main className="flex flex-1 flex-col justify-center py-8">
        <Panel className="px-6 py-8 sm:p-10">
          <p className="m-0 flex items-center gap-2">
            <LogoMark size={28} />
            <span className="text-[21px] font-[650] tracking-[-0.02em]">Setwise</span>
          </p>
          <h1 className="m-0 mt-6 text-[27px] leading-[1.15] font-[680] tracking-[-0.028em] text-balance sm:text-[30px]">
            Class tests and mark schemes in the style of CCEA exams
          </h1>
          <SignInFields google={providers.google} microsoft={providers.microsoft} />
          <p className="m-0 mt-5 text-[15px]">
            3 free credits every week. No card needed. <a href="/samples/setwise-sample-as1-class-test.pdf" target="_blank" rel="noreferrer" className="font-semibold">See a sample paper</a>
          </p>
          <p className="m-0 mt-3 text-[13px] text-text-3">
            New here? The same button creates your account. You'll be asked to agree to the <Link href="/terms">terms</Link>. See our{" "}
            <Link href="/privacy">privacy notice</Link>.
          </p>
        </Panel>
      </main>
      <footer className="pb-6 text-center text-[13px] text-text-3">
        <nav aria-label="More about Setwise" className="flex flex-wrap justify-center gap-x-1">
          {[
            ["/how-it-works", "How it works"],
            ["/subjects", "Subjects"],
            ["/pricing", "Pricing"],
            ["/help", "Help"],
          ].map(([href, label]) => (
            <Link key={href} href={href} className="rounded-lg px-3 py-2 text-text-2 no-underline hover:bg-ink-soft">
              {label}
            </Link>
          ))}
        </nav>
        <p className="m-0 mt-1">Independent and not endorsed by CCEA.</p>
      </footer>
    </div>
  );
}
