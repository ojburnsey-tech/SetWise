import { Suspense } from "react";
import { TopBar } from "@/components/app/top-bar";
import { TabBar } from "@/components/app/nav-links";
import { CommandPalette } from "@/components/app/command-palette";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="mx-auto max-w-[1200px] px-3 pb-28 sm:px-6 md:pb-16">
      <a href="#main" className="sr-only z-50 rounded-xl bg-white p-3 focus:not-sr-only focus:absolute focus:top-3">Skip to content</a>
      <Suspense fallback={<div data-glass className="mt-3 h-14 rounded-[22px]" />}>
        <TopBar />
      </Suspense>
      <main id="main" tabIndex={-1} className="pt-8">
        {children}
      </main>
      <Suspense fallback={null}>
        <TabBar />
      </Suspense>
      <CommandPalette />
    </div>
  );
}
