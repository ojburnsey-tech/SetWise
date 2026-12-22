"use client";

import { Button } from "@/components/ui/button";
import { Panel } from "@/components/ui/panel";

export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <main className="mx-auto flex min-h-[70dvh] max-w-[560px] items-center px-4">
      <Panel className="flex w-full flex-col gap-3 p-8">
        <p className="m-0 text-[13px] font-semibold text-text-3">Please check your work</p>
        <h1 className="m-0 text-[26px] leading-tight font-[680] tracking-[-0.025em]">We couldn't confirm that change</h1>
        <p className="m-0 text-text-2">Check your library and plan before trying again. Your last request may have gone through.</p>
        {error.digest ? (
          <p className="m-0 text-sm text-text-2">
            If it happens again, send us this code: <span className="font-mono text-text">{error.digest}</span>
          </p>
        ) : null}
        <div className="mt-2 flex gap-2">
          <Button onClick={reset}>Try again</Button>
          <a href="/help" className="inline-flex h-11 items-center px-3 font-semibold no-underline">
            Contact us
          </a>
        </div>
      </Panel>
    </main>
  );
}
