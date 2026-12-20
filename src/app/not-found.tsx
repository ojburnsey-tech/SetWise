import { ButtonLink } from "@/components/ui/button";
import { Panel } from "@/components/ui/panel";

export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-[560px] items-center px-4">
      <Panel className="flex w-full flex-col gap-3 p-8">
        <p className="m-0 text-[13px] font-semibold text-text-3">Page not found</p>
        <div aria-hidden="true" className="flex items-baseline justify-between border-b border-dotted border-[#888] pb-2 font-[Arial,Helvetica,sans-serif]">
          <span className="text-[44px] font-bold tracking-[-0.02em]">Q404</span>
          <span className="font-bold">[0 marks]</span>
        </div>
        <h1 className="m-0 mt-1 text-[26px] leading-tight font-[680] tracking-[-0.025em]">This page isn't here</h1>
        <p className="m-0 text-text-2">The link may be old, or the paper may have been deleted by whoever made it.</p>
        <div className="mt-2 flex flex-wrap gap-2">
          <ButtonLink href="/dashboard">Go to your classes</ButtonLink>
          <ButtonLink href="/" variant="ghost">
            Home
          </ButtonLink>
        </div>
      </Panel>
    </main>
  );
}
