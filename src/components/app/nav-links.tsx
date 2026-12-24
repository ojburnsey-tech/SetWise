"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export const NAV = [
  { href: "/dashboard", label: "Classes", match: ["/dashboard", "/classes"] },
  { href: "/library", label: "All papers", match: ["/library", "/papers"] },
  { href: "/templates", label: "Templates", match: ["/templates"] },
  { href: "/school", label: "School", match: ["/school", "/department"] },
];

const TEACHERS = { href: "/teachers", label: "Teachers", match: ["/teachers"] };

export function NavLinks({ teachers = false }: { teachers?: boolean }) {
  const path = usePathname();
  return (
    <nav aria-label="Main" className="hidden gap-0.5 md:flex">
      {(teachers ? [...NAV, TEACHERS] : NAV).map((n) => {
        const on = n.match.some((m) => path === m || path.startsWith(`${m}/`));
        return (
          <Link
            key={n.href}
            href={n.href}
            aria-current={on ? "page" : undefined}
            className={`rounded-[11px] px-3 py-2 text-sm no-underline ${on ? "bg-ink-soft font-semibold text-ink-hover" : "text-text-2 hover:bg-ink-soft"}`}
          >
            {n.label}
          </Link>
        );
      })}
    </nav>
  );
}

export function TabBar() {
  const path = usePathname();
  const items = [...NAV.slice(0, 2), { href: "/papers/new", label: "New", match: ["/papers/new"] }, ...NAV.slice(2)];
  return (
    <nav aria-label="Main" className="sw-navigation fixed inset-x-3 bottom-3 z-40 flex h-16 items-center justify-around rounded-[22px] px-1 md:hidden">
      {items.map((n) => {
        const on = n.match.some((m) => path === m || path.startsWith(`${m}/`));
        if (n.href === "/papers/new")
          return (
            <Link key={n.href} href={n.href} aria-label="Create a paper" className="flex size-12 items-center justify-center rounded-[16px] bg-ink text-white">
              <svg width="22" height="22" viewBox="0 0 22 22" aria-hidden="true">
                <path d="M11 4v14M4 11h14" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" />
              </svg>
            </Link>
          );
        return (
          <Link key={n.href} href={n.href} aria-current={on ? "page" : undefined} className={`min-w-14 px-0.5 py-2 text-center text-[12px] font-semibold no-underline ${on ? "text-ink-hover" : "text-text-3"}`}>
            {n.label}
          </Link>
        );
      })}
    </nav>
  );
}
