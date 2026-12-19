import type { Metadata } from "next";
import { Suspense } from "react";
import { Panel } from "@/components/ui/panel";
import { CheckEmailDetails, DevLink } from "./details";

export const metadata: Metadata = { title: "Check your email", robots: { index: false } };

export default function CheckEmail({ searchParams }: { searchParams: Promise<{ email?: string }> }) {
  return (
    <Panel as="main" className="w-full max-w-[460px] p-8">
      <svg width="44" height="44" viewBox="0 0 44 44" fill="none" aria-hidden="true">
        <rect x="5" y="10" width="34" height="24" rx="5" stroke="#23439A" strokeWidth="2.2" />
        <path d="M7 13l15 11 15-11" stroke="#23439A" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <h1 className="m-0 mt-3 text-[30px] leading-[1.12] font-[680] tracking-[-0.03em]">Check your email</h1>
      <Suspense fallback={<p className="mt-2 text-text-2">We've sent you a sign-in link.</p>}>
        <CheckEmailDetails searchParams={searchParams} />
      </Suspense>
      <ul className="mt-4 mb-0 flex flex-col gap-1.5 pl-5 text-sm text-text-2">
        <li>The link works once and lasts 15 minutes.</li>
        <li>Can't see it? Check junk. School filters sometimes hold new senders for a few minutes.</li>
      </ul>
      <Suspense fallback={null}>
        <DevLink />
      </Suspense>
      <p className="m-0 mt-6 text-sm">
        <a href="/sign-in">Use a different email</a>
      </p>
    </Panel>
  );
}
