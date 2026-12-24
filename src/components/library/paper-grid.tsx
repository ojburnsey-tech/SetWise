"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ViewTransition, useEffect, useLayoutEffect, useRef, useState } from "react";
import { PageThumb } from "@/components/papers/page-thumb";
import { calm } from "@/lib/motion";
import type { PagePreview } from "@/lib/papers/types";

export type GridPaper = {
  id: string; title: string; heading: string; meta: string; note: string | null; accent: string | null; preview: PagePreview | null;
  classId: string | null; className: string | null; shared: boolean;
};

export type GridClass = { id: string; name: string; colour: string };

type Props = { papers: GridPaper[]; classes: GridClass[]; startClass: string | null; q: string; scope: string | null; scopes: { value: string; label: string }[] };

export function PaperGrid({ papers, classes, startClass, q, scope, scopes }: Props) {
  const router = useRouter();
  const [only, setOnly] = useState(classes.some((c) => c.id === startClass) ? startClass : null);
  const [find, setFind] = useState(q);
  const list = useRef<HTMLUListElement>(null);
  const was = useRef<Map<string, DOMRect> | null>(null);
  const big = useRef<HTMLHeadingElement>(null);
  const small = useRef<HTMLSpanElement>(null);
  const words = find.toLowerCase().split(/\s+/).filter(Boolean);
  const shown = papers.filter((p) => (!only || p.classId === only) && words.every((w) => `${p.title} ${p.className ?? ""}`.toLowerCase().includes(w)));
  const key = shown.map((p) => p.id).join();

  function remember() {
    was.current = new Map(Array.from(list.current?.children ?? []).map((n) => [(n as HTMLElement).dataset.id!, n.getBoundingClientRect()]));
  }

  useLayoutEffect(() => {
    const before = was.current;
    was.current = null;
    if (!before || calm()) return;
    for (const node of Array.from(list.current?.children ?? []) as HTMLElement[]) {
      const now = node.getBoundingClientRect();
      if (now.top > innerHeight * 1.3) break;
      const old = before.get(node.dataset.id!);
      const from = old
        ? { transform: `translate3d(${old.left - now.left}px, ${Math.max(-innerHeight, Math.min(innerHeight, old.top - now.top))}px, 0)` }
        : { opacity: 0, transform: "scale(0.88)" };
      node.animate([from, { opacity: 1, transform: "none" }], { duration: 460, easing: "cubic-bezier(0.2, 0.9, 0.25, 1)" });
    }
  }, [key]);

  useEffect(() => {
    let frame = 0;
    const paint = () => {
      frame = 0;
      const t = Math.max(0, Math.min(1, window.scrollY / 56));
      if (big.current) {
        big.current.style.opacity = String(1 - t);
        big.current.style.transform = `scale(${1 - 0.3 * t})`;
      }
      if (small.current) {
        small.current.style.width = `${104 * t}px`;
        small.current.style.opacity = String(Math.max(0, t * 2 - 1));
        small.current.style.transform = `translate3d(0, ${8 * (1 - t)}px, 0)`;
      }
    };
    const ask = () => {
      frame ||= requestAnimationFrame(paint);
    };
    paint();
    window.addEventListener("scroll", ask, { passive: true });
    return () => {
      if (frame) cancelAnimationFrame(frame);
      window.removeEventListener("scroll", ask);
    };
  }, []);

  const pill = "sw-press h-9 shrink-0 rounded-full px-4 text-sm font-semibold whitespace-nowrap";
  return (
    <div className="px-3 pb-28 sm:px-(--gutter) md:pb-16" style={{ ["--gutter" as string]: "clamp(24px, 5vw, 72px)" }}>
      <div className="flex flex-wrap items-center justify-between gap-3 px-1 pt-7">
        <h1 ref={big} className="tracking-display m-0 origin-bottom-left text-[34px] leading-[1.1] font-[720] sm:text-[44px]">All papers</h1>
        <div className="flex flex-wrap gap-2">
          <Link href="/library/questions" className={`${pill} inline-flex items-center bg-[rgb(21_23_28/0.07)] text-text no-underline hover:bg-[rgb(21_23_28/0.11)]`}>Question bank</Link>
          <Link href="/library/starter" className={`${pill} inline-flex items-center bg-[rgb(21_23_28/0.07)] text-text no-underline hover:bg-[rgb(21_23_28/0.11)]`}>10-minute quiz</Link>
          <Link href="/papers/new" className={`${pill} inline-flex items-center bg-ink text-white no-underline hover:bg-ink-hover`}>New paper</Link>
        </div>
      </div>
      <div className="sticky top-16 z-30 -mx-3 bg-[#eceef1]/92 px-4 py-3 backdrop-blur-xl sm:-mx-(--gutter) sm:px-[calc(var(--gutter)+4px)]">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2.5">
          <span ref={small} aria-hidden="true" className="hidden overflow-hidden text-[17px] font-semibold whitespace-nowrap opacity-0 lg:-mr-4 lg:block" style={{ width: 0 }}>All papers</span>
          {classes.length ? (
            <div role="group" aria-label="Class" className="no-bar flex min-w-0 gap-1.5 overflow-x-auto max-sm:w-full lg:mr-auto">
              {[{ id: null, name: "Every class", colour: "#15171C" }, ...classes].map((c) => {
                const on = only === c.id;
                return (
                  <button
                    key={c.id ?? "all"}
                    type="button"
                    aria-pressed={on}
                    onClick={() => {
                      remember();
                      setOnly(c.id);
                    }}
                    className={`${pill} max-w-44 truncate outline-offset-[-3px]`}
                    style={on ? { background: c.colour, color: "#fff", outlineColor: "#fff" } : { background: "rgb(21 23 28 / 0.07)" }}
                  >
                    {c.name}
                  </button>
                );
              })}
            </div>
          ) : null}
          {scopes.length ? (
            <nav aria-label="Whose papers" className="no-bar flex max-w-full gap-0.5 overflow-x-auto rounded-full bg-[rgb(21_23_28/0.07)] p-0.5">
              {scopes.map((s) => {
                const on = (scope ?? "all") === s.value;
                return (
                  <Link key={s.value} href={`/library?scope=${s.value}${q ? `&q=${encodeURIComponent(q)}` : ""}`} aria-current={on ? "page" : undefined} className={`flex h-8 shrink-0 items-center rounded-full px-3.5 text-sm whitespace-nowrap text-text no-underline ${on ? "bg-white font-semibold shadow-[0_1px_3px_rgb(20_30_60/0.14)]" : ""}`}>
                    {s.label}
                  </Link>
                );
              })}
            </nav>
          ) : null}
          <form role="search" action="/library" className="w-full sm:w-64">
            {scope ? <input type="hidden" name="scope" value={scope} /> : null}
            <input
              type="search"
              name="q"
              value={find}
              onChange={(e) => {
                remember();
                setFind(e.target.value);
                if (q && !e.target.value) router.replace(`/library${scope ? `?scope=${scope}` : ""}`);
              }}
              placeholder="Search by title"
              aria-label="Search papers by title"
              className="h-10 w-full rounded-full border-0 bg-[rgb(21_23_28/0.07)] px-4 text-[15px] placeholder:text-text-3"
            />
          </form>
        </div>
      </div>
      <p aria-live="polite" className="sr-only">{shown.length === 1 ? "1 paper" : `${shown.length} papers`}</p>
      <ul ref={list} className="m-0 grid list-none grid-cols-2 gap-x-5 gap-y-8 px-1 pt-4 sm:grid-cols-[repeat(auto-fill,minmax(180px,1fr))] sm:gap-x-8 sm:gap-y-10">
        {shown.map((p) => {
          const c = classes.find((x) => x.id === p.classId);
          return (
            <li key={p.id} data-id={p.id}>
              <Link href={`/papers/${p.id}`} className="block text-text no-underline">
                <ViewTransition name={`paper-${p.id}`} share="sheet" default="none">
                  <span className="page-lift block">
                    <PageThumb title={p.title} heading={p.heading} preview={p.preview} accent={p.accent} note={p.note} />
                  </span>
                </ViewTransition>
                <span className="mt-3 line-clamp-2 text-[15px] leading-snug font-semibold">{p.title}</span>
                <span className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-[13px] text-text-2">
                  {p.className ? (
                    <span className="max-w-32 truncate rounded-full px-2 py-px font-semibold" style={c ? { background: c.colour, color: "#fff" } : { background: "rgb(21 23 28 / 0.08)" }}>
                      {p.className}
                    </span>
                  ) : null}
                  <span>{p.shared ? `Shared by a colleague. ${p.meta}` : p.meta}</span>
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
      {!shown.length ? (
        <div className="px-1 py-10 text-[17px] text-text-2">
          <p className="m-0">{find ? `Nothing called "${find}" yet.` : only ? "No papers for this class yet." : "No papers yet. Your first one takes about two minutes."}</p>
          <Link href={only ? `/papers/new?class=${only}` : "/papers/new"} className="mt-3 inline-block font-semibold">Make a paper</Link>
        </div>
      ) : null}
    </div>
  );
}
