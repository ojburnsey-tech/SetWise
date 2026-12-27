"use client";

import { useRouter } from "next/navigation";
import { useEffect, useEffectEvent, useRef, useState } from "react";
import { GlassMenuSurface } from "@/components/glass/glass-root";
import { Match, wordsOf } from "@/components/ui/match";
import { useApple } from "@/lib/platform";

type Hit = { group: string; title: string; sub: string; href: string };

const OPEN = "sw-open-search";

export function SearchButton() {
  const apple = useApple();
  return (
    <button
      type="button"
      onClick={() => window.dispatchEvent(new Event(OPEN))}
      className="flex h-10 items-center gap-2 rounded-xl px-3 text-sm text-text-2 hover:bg-ink-soft"
      aria-label={`Search, shortcut ${apple ? "Command" : "Control"} K`}
    >
      <svg width="17" height="17" viewBox="0 0 18 18" fill="none" aria-hidden="true">
        <circle cx="8" cy="8" r="5.5" stroke="currentColor" strokeWidth="1.8" />
        <path d="M12.2 12.2L16 16" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      </svg>
      <kbd className="hidden rounded-md px-1.5 text-[11px] text-text-3 shadow-[inset_0_0_0_1px_rgb(21_23_28/0.16)] lg:inline">{apple ? "⌘K" : "Ctrl K"}</kbd>
    </button>
  );
}

export function CommandPalette() {
  const apple = useApple();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const [found, setFound] = useState<{ q: string | null; hits: Hit[]; failed?: boolean }>({ q: null, hits: [] });
  const [sel, setSel] = useState(0);
  const { hits } = found;
  const current = found.q === q;
  const eager = useRef(false);
  const list = useRef<HTMLDivElement>(null);
  const opened = useRef(false);
  const input = useRef<HTMLInputElement>(null);
  const back = useRef<HTMLElement | null>(null);

  const hide = useEffectEvent(() => close());
  const arrived = useEffectEvent((next: { q: string; hits: Hit[]; failed?: boolean }) => {
    setFound(next);
    setSel(0);
    if (eager.current) go(next.hits[0]);
    eager.current = false;
  });

  useEffect(() => {
    const show = () => {
      if (opened.current) return;
      opened.current = true;
      back.current = document.activeElement as HTMLElement;
      setOpen(true);
    };
    const key = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && !e.altKey && !e.shiftKey && e.key.toLowerCase() === "k") {
        e.preventDefault();
        if (opened.current) hide();
        else show();
      }
    };
    window.addEventListener(OPEN, show);
    window.addEventListener("keydown", key);
    return () => {
      window.removeEventListener(OPEN, show);
      window.removeEventListener("keydown", key);
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    input.current?.focus();
    const ctrl = new AbortController();
    const t = setTimeout(() => {
      fetch(`/api/search?q=${encodeURIComponent(q)}`, { signal: ctrl.signal })
        .then((r) => (r.ok ? r.json() : Promise.reject(new Error("Search failed"))))
        .then((h: Hit[]) => arrived({ q, hits: h }))
        .catch(() => { if (!ctrl.signal.aborted) arrived({ q, hits: [], failed: true }); });
    }, 120);
    return () => {
      clearTimeout(t);
      ctrl.abort();
    };
  }, [q, open]);

  function close() {
    opened.current = false;
    eager.current = false;
    setOpen(false);
    setQ("");
    setSel(0);
    back.current?.focus();
  }

  function go(h: Hit | undefined) {
    if (!h) return;
    close();
    router.push(h.href);
  }

  function move(to: number) {
    setSel(to);
    list.current?.querySelector(`#sw-hit-${to}`)?.scrollIntoView({ block: "nearest" });
  }

  if (!open) return null;
  const groups = [...new Set(hits.map((h) => h.group))];
  let i = -1;
  return (
    <div className="fixed inset-0 z-[60]" role="presentation">
      <div aria-hidden="true" className="absolute inset-0 bg-[rgb(21_23_28/0.18)]" onClick={close} />
      <GlassMenuSurface className="sw-pop absolute top-[12vh] left-1/2 w-[min(640px,calc(100vw-24px))] -translate-x-1/2 rounded-[22px]" style={{ ["--sw-origin" as string]: "top center" }}>
        <div role="dialog" aria-modal="true" aria-label="Search">
          <div className="flex h-15 items-center gap-3 border-b border-line px-4">
            <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true">
              <circle cx="8" cy="8" r="5.5" stroke="#4A5160" strokeWidth="1.8" />
              <path d="M12.2 12.2L16 16" stroke="#4A5160" strokeWidth="1.8" strokeLinecap="round" />
            </svg>
            <input
              ref={input}
              value={q}
              onChange={(e) => { eager.current = false; setQ(e.target.value); }}
              onKeyDown={(e) => {
                if (e.key === "Escape") close();
                if (e.key === "ArrowDown") {
                  e.preventDefault();
                  if (hits.length) move((sel + 1) % hits.length);
                }
                if (e.key === "ArrowUp") {
                  e.preventDefault();
                  if (hits.length) move((sel - 1 + hits.length) % hits.length);
                }
                if (e.key === "Tab") e.preventDefault();
                if (e.key === "Enter" && !e.nativeEvent.isComposing) {
                  if (current) go(hits[sel]);
                  else eager.current = true;
                }
              }}
              placeholder="Search papers, questions, classes or a printed code"
              aria-label="Search papers, questions, classes or a printed code"
              role="combobox"
              aria-expanded="true"
              aria-controls="sw-search-results"
              aria-activedescendant={hits.length ? `sw-hit-${sel}` : undefined}
              className="h-full flex-1 bg-transparent text-[18px] outline-none"
            />
            <kbd className="rounded-md px-1.5 text-xs text-text-3 shadow-[inset_0_0_0_1px_rgb(21_23_28/0.16)]">esc</kbd>
          </div>
          <div ref={list} id="sw-search-results" role="listbox" aria-label="Results" className="max-h-[60vh] overflow-auto p-2">
            {groups.map((g) => (
              <div key={g} role="group" aria-label={g}>
                <div className="px-3 pt-2.5 pb-1 text-xs font-semibold text-text-3">{g}</div>
                {hits
                  .filter((h) => h.group === g)
                  .map((h) => {
                    i++;
                    const idx = i;
                    const on = idx === sel;
                    return (
                      <div
                        key={`${h.href}-${idx}`}
                        id={`sw-hit-${idx}`}
                        role="option"
                        aria-selected={on}
                        onMouseMove={() => { if (!on) setSel(idx); }}
                        onClick={() => go(h)}
                        className={`flex cursor-pointer items-center justify-between gap-3 rounded-xl px-3 py-2 ${on ? "bg-ink text-white" : ""}`}
                      >
                        <span className="flex min-w-0 flex-col">
                          <span className="truncate font-semibold"><Match text={h.title} words={wordsOf(found.q ?? "")} /></span>
                          <span className={`text-[13px] ${on ? "text-white/80" : "text-text-3"}`}><Match text={h.sub} words={wordsOf(found.q ?? "")} /></span>
                        </span>
                        <span aria-hidden="true" className={on ? "" : "invisible"}>
                          ↵
                        </span>
                      </div>
                    );
                  })}
              </div>
            ))}
            {!hits.length && found.q !== null ? <p role="status" className="m-0 px-4 py-7 text-center text-text-2">{found.failed ? "Search isn’t working right now. Check your connection and type again." : `Nothing matches “${found.q}”.`}</p> : null}
          </div>
          <div className="flex gap-4 border-t border-line px-4 py-2.5 text-xs text-text-3">
            <span>↑ ↓ to move</span>
            <span>↵ to open</span>
            <span>{apple ? "⌘K" : "Ctrl K"} from anywhere</span>
          </div>
        </div>
      </GlassMenuSurface>
    </div>
  );
}
