import Link from "next/link";
import { after } from "next/server";
import { Suspense } from "react";
import { LogoMark } from "@/components/brand/logo";
import { pageUsage } from "@/lib/credits";
import { rescueNow } from "@/lib/papers/stalled";
import { networkOn } from "@/lib/network/flag";
import { requireTeacher } from "@/lib/session";
import { latestNewsDate } from "@/lib/whats-new";
import { NavLinks } from "./nav-links";
import { SearchButton } from "./command-palette";

async function Right() {
  const { user, profile, dept } = await requireTeacher();
  after(() => rescueNow().catch(() => console.warn("[writer] The check for stopped papers didn't finish")));
  const usage = await pageUsage(user.id, dept?.org.id);
  const left = usage.remaining;
  const unseen = !profile.lastSeenWhatsNew || profile.lastSeenWhatsNew < latestNewsDate();
  const initials = (profile.displayName || user.name || user.email)
    .split(/\s+/)
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
  return (
    <div className="flex items-center gap-1">
      <SearchButton />
      <Link href="/plans" className="hidden items-center gap-2 rounded-xl px-3 py-2 text-sm text-text-2 no-underline hover:bg-ink-soft md:flex">
        <span className="font-semibold text-text">{left}</span> credits left
      </Link>
      <Link href="/whats-new" aria-label={unseen ? "What's new, unread" : "What's new"} className="relative flex size-10 items-center justify-center rounded-xl text-text-2 hover:bg-ink-soft">
        <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
          <path d="M5 8a5 5 0 0110 0v3.5l1.5 2.5h-13L5 11.5z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
          <path d="M8 16.5a2 2 0 004 0" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
        {unseen ? <span aria-hidden="true" className="app-dot absolute top-2 right-2 size-2 rounded-full bg-ink" /> : null}
      </Link>
      <Link href="/settings" aria-label="Settings" className="app-avatar ml-1 flex size-10 items-center justify-center rounded-full bg-ink text-[13px] font-bold text-white no-underline">
        {initials}
      </Link>
    </div>
  );
}

export function TopBar() {
  return (
    <header className="app-bar sw-navigation sticky top-0 z-40 flex h-16 items-center gap-2 px-4 sm:px-6">
      <Link href="/dashboard" className="flex items-center gap-2 pr-2 text-text no-underline" aria-label="Setwise, your classes">
        <span className="app-logo flex">
          <LogoMark />
        </span>
        <span className="hidden text-[17px] font-[650] tracking-[-0.02em] sm:inline">Setwise</span>
      </Link>
      <NavLinks teachers={networkOn()} />
      <div className="flex-1" />
      <Suspense fallback={<div className="h-10 w-40" />}>
        <Right />
      </Suspense>
    </header>
  );
}
