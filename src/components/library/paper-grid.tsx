"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ViewTransition, useCallback, useEffect, useEffectEvent, useLayoutEffect, useRef, useState, type RefObject } from "react";
import { restorePaper } from "@/app/actions/paper-file";
import { PaperDesk, PaperMore, shownTitle, useDesk } from "@/components/papers/desk/desk";
import { PageThumb } from "@/components/papers/page-thumb";
import { Match, around, wordsOf } from "@/components/ui/match";
import { calm } from "@/lib/motion";
import type { GridPaper } from "@/lib/papers/types";
import { showToast } from "@/lib/toast";
import { attempt, readTrouble, tellTrouble } from "@/lib/trouble";

export type GridClass = { id: string; name: string; colour: string };
type Page = { papers: GridPaper[]; next: string | null };

type Props = { page: Page; classes: GridClass[]; startClass: string | null; q: string; scope: string | null; scopes: { value: string; label: string }[]; deleted: string | null };

export function PaperGrid(props: Props) {
  const reload = useRef(() => {});
  const changed = useCallback(() => reload.current(), []);
  return (
    <PaperDesk onChange={changed}>
      <Grid {...props} reloadRef={reload} />
    </PaperDesk>
  );
}

function Grid({ page, classes, startClass, q, scope, scopes, deleted, reloadRef }: Props & { reloadRef: RefObject<() => void> }) {
  const router = useRouter();
  const desk = useDesk();
  const [only, setOnly] = useState(startClass);
  const [find, setFind] = useState(q);
  const [held, setHeld] = useState(page);
  const [settled, setSettled] = useState({ only: startClass, find: q });
  const [state, setState] = useState<"" | "more" | "problem">("");
  const list = useRef<HTMLUListElement>(null);
  const was = useRef<Map<string, DOMRect> | null>(null);
  const big = useRef<HTMLHeadingElement>(null);
  const small = useRef<HTMLSpanElement>(null);
  const foot = useRef<HTMLDivElement>(null);
  const asked = useRef<AbortController | null>(null);
  const words = wordsOf(find);
  const waiting = settled.only !== only || settled.find !== find;
  const has = (p: GridPaper) => words.every((w) => `${p.title} ${p.className ?? ""} ${p.found?.text ?? ""} ${p.preview?.questions.map((x) => x.text).join(" ") ?? ""}`.toLowerCase().includes(w.toLowerCase()));
  const shown = held.papers.filter((p) => !desk.gone.has(p.id) && (!waiting || ((!only || p.classId === only) && has(p))));
  const key = shown.map((p) => p.id).join();

  function address(view: { only: string | null; find: string }, after?: string) {
    const to = new URLSearchParams();
    if (scope) to.set("scope", scope);
    if (view.only) to.set("class", view.only);
    if (view.find.trim()) to.set("q", view.find.trim());
    if (after) to.set("after", after);
    return String(to);
  }

  function remember() {
    was.current = new Map(Array.from(list.current?.children ?? []).map((n) => [(n as HTMLElement).dataset.id!, n.getBoundingClientRect()]));
  }

  async function load(view: { only: string | null; find: string }, after?: string) {
    asked.current?.abort();
    const control = new AbortController();
    asked.current = control;
    if (after) setState("more");
    try {
      const response = await fetch(`/api/library?${address(view, after)}`, { signal: control.signal });
      if (response.status === 401) tellTrouble(readTrouble({ digest: "SIGNED_OUT" }));
      if (!response.ok) throw new Error("Not loaded");
      const next: Page = await response.json();
      if (control.signal.aborted) return;
      remember();
      setHeld((now) => after ? { papers: [...now.papers, ...next.papers.filter((p) => !now.papers.some((x) => x.id === p.id))], next: next.next } : next);
      setSettled(view);
      setState("");
    } catch {
      if (!control.signal.aborted) setState("problem");
    }
  }

  function choose(view: { only: string | null; find: string }) {
    remember();
    setOnly(view.only);
    setFind(view.find);
    const to = address(view);
    window.history.replaceState(window.history.state, "", `/library${to ? `?${to}` : ""}`);
  }

  const run = useEffectEvent((view: { only: string | null; find: string }, after?: string) => load(view, after));
  useEffect(() => {
    if (settled.only === only && settled.find === find) return;
    const timer = window.setTimeout(() => void run({ only, find }), settled.find === find ? 0 : 180);
    return () => window.clearTimeout(timer);
  }, [only, find, settled]);

  useEffect(() => {
    reloadRef.current = () => void run({ only, find });
  }, [reloadRef, only, find]);

  useEffect(() => () => asked.current?.abort(), []);

  const more = held.next;
  useEffect(() => {
    if (!foot.current || !more || waiting || state) return;
    const watcher = new IntersectionObserver(([entry]) => entry.isIntersecting && void run({ only, find }, more), { rootMargin: "900px 0px" });
    watcher.observe(foot.current);
    return () => watcher.disconnect();
  }, [more, waiting, state, only, find]);

  useEffect(() => {
    if (!deleted) return;
    const url = new URL(window.location.href);
    url.searchParams.delete("deleted");
    window.history.replaceState(window.history.state, "", url);
    showToast({
      text: "Paper deleted.",
      action: { label: "Undo", run: () => void attempt(async () => {
        await restorePaper(deleted);
        reloadRef.current();
        router.refresh();
      }) },
    });
  }, [deleted, reloadRef, router]);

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
                    onClick={() => choose({ only: c.id, find })}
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
                  <Link key={s.value} href={`/library?scope=${s.value}${find.trim() ? `&q=${encodeURIComponent(find.trim())}` : ""}`} aria-current={on ? "page" : undefined} className={`flex h-8 shrink-0 items-center rounded-full px-3.5 text-sm whitespace-nowrap text-text no-underline ${on ? "bg-white font-semibold shadow-[0_1px_3px_rgb(20_30_60/0.14)]" : ""}`}>
                    {s.label}
                  </Link>
                );
              })}
            </nav>
          ) : null}
          <form role="search" action="/library" onSubmit={(e) => e.preventDefault()} className="w-full sm:w-72">
            {scope ? <input type="hidden" name="scope" value={scope} /> : null}
            <input
              type="search"
              name="q"
              value={find}
              onChange={(e) => choose({ only, find: e.target.value })}
              maxLength={80}
              placeholder="Search titles and questions"
              aria-label="Search titles and questions"
              className="h-10 w-full rounded-full border-0 bg-[rgb(21_23_28/0.07)] px-4 text-[15px] placeholder:text-text-3"
            />
          </form>
        </div>
      </div>
      <p aria-live="polite" className="sr-only">{waiting ? "Searching" : `${shown.length}${more ? " or more" : ""} ${shown.length === 1 && !more ? "paper" : "papers"}`}</p>
      <ul ref={list} className="m-0 grid list-none grid-cols-2 gap-x-5 gap-y-8 px-1 pt-4 sm:grid-cols-[repeat(auto-fill,minmax(180px,1fr))] sm:gap-x-8 sm:gap-y-10">
        {shown.map((p) => {
          const c = classes.find((x) => x.id === p.classId);
          return (
            <li key={p.id} data-id={p.id} data-paper={p.id} className="relative [container-type:inline-size]" {...desk.bind(p, shown)}>
              <Link href={`/papers/${p.id}${words.length && p.found ? `#question-${p.found.number}` : ""}`} className="block text-text no-underline">
                <ViewTransition name={`paper-${p.id}`} share="sheet" default="none">
                  <span className="page-lift block">
                    <PageThumb title={p.title} heading={p.heading} preview={p.preview} accent={p.accent} note={p.note} />
                  </span>
                </ViewTransition>
                <span className="mt-3 mr-9 line-clamp-2 text-[15px] leading-snug font-semibold"><Match text={shownTitle(p, desk.names)} words={words} /></span>
                {words.length && p.found ? (
                  <span className="mt-1 line-clamp-3 text-[13px] leading-snug text-text-2">Question {p.found.number}: <Match text={around(p.found.text, words)} words={words} /></span>
                ) : null}
                <span className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-[13px] text-text-2">
                  {p.className ? (
                    <span className="max-w-32 truncate rounded-full px-2 py-px font-semibold" style={c ? { background: c.colour, color: "#fff" } : { background: "rgb(21 23 28 / 0.08)" }}>
                      {p.className}
                    </span>
                  ) : null}
                  <span>{p.shared ? `Shared by a colleague. ${p.meta}` : p.meta}</span>
                </span>
              </Link>
              <span className="absolute right-0 top-[calc((100cqw*1.414)+10px)] flex"><PaperMore paper={p} list={shown} /></span>
            </li>
          );
        })}
      </ul>
      <div ref={foot} className="flex min-h-10 justify-center pt-8 text-[15px] text-text-2">
        {state === "problem" ? (
          <button type="button" className={`${pill} bg-[rgb(21_23_28/0.07)] text-text`} onClick={() => void load({ only, find }, waiting ? undefined : more ?? undefined)}>We couldn’t load more papers. Try again</button>
        ) : more && !waiting ? (
          <button type="button" className={`${pill} bg-[rgb(21_23_28/0.07)] text-text`} disabled={state === "more"} onClick={() => void load({ only, find }, more)}>{state === "more" ? "Loading…" : "Show more"}</button>
        ) : null}
      </div>
      {!shown.length && !waiting ? (
        <div className="px-1 py-10 text-[17px] text-text-2">
          <p className="m-0">{find ? `No paper or question mentions "${find.trim()}".` : only ? "No papers for this class yet." : "No papers yet. Your first one takes about two minutes."}</p>
          <Link href={only ? `/papers/new?class=${only}` : "/papers/new"} className="mt-3 inline-block font-semibold">Make a paper</Link>
        </div>
      ) : null}
    </div>
  );
}
