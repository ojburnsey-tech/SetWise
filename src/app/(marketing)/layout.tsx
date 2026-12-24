import Link from "next/link";
import { Logo } from "@/components/brand/logo";
import { networkOn } from "@/lib/network/flag";
import { ButtonLink } from "@/components/ui/button";

export default function MarketingLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="mx-auto max-w-[1200px] px-4 sm:px-6">
      <header data-glass className="sticky top-3 z-40 mt-3 flex items-center gap-3 rounded-[22px] py-2.5 pr-2.5 pl-5">
        <Logo />
        <nav aria-label="Site" className="ml-4 hidden gap-1 text-sm sm:flex">
          <Link href="/how-it-works" className="rounded-lg px-3 py-1.5 text-text-2 no-underline hover:bg-ink-soft">
            How it works
          </Link>
          <Link href="/subjects" className="rounded-lg px-3 py-1.5 text-text-2 no-underline hover:bg-ink-soft">
            Subjects
          </Link>
          <Link href="/pricing" className="rounded-lg px-3 py-1.5 text-text-2 no-underline hover:bg-ink-soft">
            Pricing
          </Link>
          <Link href="/help" className="rounded-lg px-3 py-1.5 text-text-2 no-underline hover:bg-ink-soft">
            Help
          </Link>
        </nav>
        <div className="flex-1" />
        <Link href="/sign-in" className="px-3 text-sm font-semibold no-underline">
          Sign in
        </Link>
        <ButtonLink href="/sign-in" size="sm">
          Try it free
        </ButtonLink>
      </header>
      {children}
      <footer className="mt-24 mb-10 flex flex-col gap-4 border-t border-line pt-8 text-sm text-text-3 sm:flex-row sm:items-center">
        <Logo />
        <p className="m-0">Exam-style practice papers for teachers in Northern Ireland. Independent and not endorsed by CCEA.</p>
        <div className="flex-1" />
        <nav aria-label="Footer" className="flex flex-wrap gap-4">
          <Link href="/how-it-works">How it works</Link>
          <Link href="/about">About</Link>
          <Link href="/subjects">Subjects</Link>
          <Link href="/ccea-business">CCEA Business</Link>
          <Link href="/pricing">Pricing</Link>
          <Link href="/help">Help</Link>
          <Link href="/privacy">Privacy</Link>
          <Link href="/terms">Terms</Link>
          {networkOn() ? <Link href="/safety">Sharing safely</Link> : null}
          <Link href="/cancelling">Cancelling</Link>
          <Link href="/school-terms">School terms</Link>
          <Link href="/school-data-agreement">School data agreement</Link>
        </nav>
      </footer>
    </div>
  );
}
