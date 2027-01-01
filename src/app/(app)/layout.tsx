import { Suspense } from "react";
import { AppStage } from "@/components/app/app-stage";
import { TopBar } from "@/components/app/top-bar";
import { PhoneApp } from "@/components/phone/phone-app";
import { TabBar } from "@/components/app/nav-links";
import { CommandPalette } from "@/components/app/command-palette";
import { Toasts } from "@/components/app/toasts";
import { TroubleNotice } from "@/components/app/trouble-notice";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
    <div className="app-shell min-h-dvh">
      <Suspense fallback={null}>
        <AppStage />
      </Suspense>
      <a href="#main" className="sr-only z-50 rounded-xl bg-white p-3 text-ink-hover focus:not-sr-only focus:absolute focus:top-3 focus:left-3">Skip to content</a>
      <Suspense fallback={<div className="app-bar h-16" />}>
        <TopBar />
      </Suspense>
      <main id="main" tabIndex={-1} className="mx-auto max-w-[1200px] px-3 pt-8 pb-[calc(7rem+env(safe-area-inset-bottom))] outline-none sm:px-6 md:pb-16">
        {children}
      </main>
      <Suspense fallback={null}>
        <TabBar />
      </Suspense>
      <CommandPalette />
    </div>
    <Suspense fallback={null}>
      <PhoneApp />
    </Suspense>
    <TroubleNotice />
    <Toasts />
    </>
  );
}
