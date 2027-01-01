"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { Board } from "@/app/(app)/papers/[id]/board/board";
import { MarkSchemeTabs } from "@/app/(app)/papers/[id]/mark-scheme/tabs";
import { LogoMark } from "@/components/brand/logo";
import { CaseStudyView, PaperHeader, QuestionView } from "@/components/papers/paper-view";
import { buttonClass } from "@/components/ui/button";
import { Segmented } from "@/components/ui/segmented";
import { readPocket, POCKET_EVENT } from "@/lib/phone/pocket";
import type { Pocket, PocketPaper } from "@/lib/phone/types";
import { caseStudyFor } from "@/lib/papers/types";

const VIEWS = ["paper", "scheme", "board"] as const;
type View = (typeof VIEWS)[number];

function watchHash(run: () => void) {
  window.addEventListener("hashchange", run);
  return () => window.removeEventListener("hashchange", run);
}

function watchLine(run: () => void) {
  window.addEventListener("online", run);
  window.addEventListener("offline", run);
  return () => {
    window.removeEventListener("online", run);
    window.removeEventListener("offline", run);
  };
}

function wantedPage() {
  const to = new URLSearchParams(window.location.search).get("to") ?? "";
  return /^\/(?![\\/])/.test(to) && !to.startsWith("/offline") ? to : "/dashboard";
}

function savedWhen(iso: string) {
  return new Date(iso).toLocaleString("en-GB", { weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
}

function fromAddress(to: string): { id: string; view: View } | null {
  const [, id, rest] = to.match(/^\/papers\/([\w-]{8,})(?:\/([\w-]+))?/) ?? [];
  return id ? { id, view: rest === "mark-scheme" ? "scheme" : rest === "board" ? "board" : "paper" } : null;
}

function OpenPaper({ paper, view, pocket }: { paper: PocketPaper; view: View; pocket: Pocket }) {
  const { content } = paper;
  const show = (next: string) => window.location.replace(`#${paper.id}/${next}`);
  if (view === "board") return <Board back="#list" content={content} held={false} onClose={() => show("paper")} />;
  const hasScheme = content.questions.some((q) => q.markScheme.length);
  return (
    <>
      <div className="mx-auto mb-5 max-w-[860px]">
        <button type="button" onClick={() => { window.location.hash = "list"; }} className="sw-press mb-4 h-11 rounded-full bg-[rgb(21_23_28/0.07)] px-4 text-sm font-semibold">All saved papers</button>
        <h1 className="tracking-display m-0 text-[28px] leading-[1.15] font-[720] wrap-anywhere">{paper.title}</h1>
        <p className="m-0 mt-1 text-text-2">{paper.detail}</p>
        <div className="mt-4 flex flex-wrap items-center gap-2">
          {hasScheme ? <Segmented label="Show" value={view} onChange={show} options={[{ value: "paper", label: "Paper" }, { value: "scheme", label: "Mark scheme" }]} /> : null}
          <button type="button" onClick={() => show("board")} className={buttonClass("outline")}>One question at a time</button>
        </div>
      </div>
      <div className="mx-auto max-w-[860px]">
        {view === "scheme" && hasScheme ? <MarkSchemeTabs content={content} levelLabel={paper.levelLabel} branding={pocket.branding} /> : (
          <article aria-label="Question paper" className="paper-sheet min-w-0 px-5 py-8 text-[15px] leading-[1.55] [overflow-wrap:anywhere] sm:px-12 sm:py-11">
            <PaperHeader c={content} levelLabel={paper.levelLabel} branding={pocket.branding} />
            {content.instructions.length ? <ul className="mt-0 mb-5 pl-5">{content.instructions.map((line, i) => <li key={i}>{line}</li>)}</ul> : null}
            <div className="flex flex-col gap-6">
              {content.questions.map((q, i) => {
                const source = caseStudyFor(content, q);
                const first = source >= 0 && content.questions.findIndex((x) => caseStudyFor(content, x) === source) === i;
                return (
                  <div key={q.number}>
                    {first ? <div className="mb-5"><CaseStudyView cs={content.caseStudies[source]} /></div> : null}
                    <QuestionView q={q} lines={false} />
                  </div>
                );
              })}
            </div>
          </article>
        )}
      </div>
    </>
  );
}

export function KeptPapers({ name }: { name: string }) {
  const [pocket, setPocket] = useState<Pocket | null | undefined>(undefined);
  const hash = useSyncExternalStore(watchHash, () => window.location.hash.slice(1), () => "");
  const online = useSyncExternalStore(watchLine, () => navigator.onLine, () => false);
  const to = useSyncExternalStore(watchHash, wantedPage, () => "/dashboard");

  useEffect(() => {
    let alive = true;
    const load = (first: boolean) => readPocket().then((kept) => {
      if (!alive) return;
      setPocket(kept);
      const asked = first && !window.location.hash ? fromAddress(wantedPage()) : null;
      if (asked && kept?.papers.some((paper) => paper.id === asked.id)) window.location.hash = `${asked.id}/${asked.view}`;
    });
    const again = () => void load(false);
    void load(true);
    window.addEventListener(POCKET_EVENT, again);
    return () => {
      alive = false;
      window.removeEventListener(POCKET_EVENT, again);
    };
  }, []);

  const [id, asked] = hash.split("/");
  const paper = pocket?.papers.find((entry) => entry.id === id);
  const view = VIEWS.find((entry) => entry === asked) ?? "paper";

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [id, view]);

  return (
    <div className="app-shell min-h-dvh">
      <header className="app-bar sw-navigation sticky top-0 z-40 flex h-16 items-center gap-2 px-4 sm:px-6">
        <LogoMark />
        <p role="status" className="m-0 min-w-0 flex-1 truncate text-[15px] font-semibold">{online ? "You're back online" : "No internet"}</p>
        <a href={to} className={buttonClass(online ? "solid" : "outline", "sm")}>{online ? `Back to ${name}` : "Try again"}</a>
      </header>
      <main id="main" className="px-3 pt-6 pb-[calc(3rem+env(safe-area-inset-bottom))] sm:px-6">
        {pocket === undefined ? <p role="status" className="mx-auto max-w-[620px] text-text-2">Opening your saved papers…</p> : paper && pocket ? <OpenPaper key={paper.id} paper={paper} view={view} pocket={pocket} /> : (
          <div className="mx-auto max-w-[620px]">
            <h1 className="tracking-display m-0 text-[34px] leading-[1.1] font-[720]">{pocket?.papers.length ? "Saved on this phone" : "You're offline"}</h1>
            {pocket?.papers.length ? (
              <>
                <p className="mt-2 mb-5 text-[17px] text-text-2">You can read these papers and their mark schemes without internet. Saved {savedWhen(pocket.savedAt)}.</p>
                <ul className="m-0 grid list-none gap-2 p-0">
                  {pocket.papers.map((entry) => (
                    <li key={entry.id}>
                      <a href={`#${entry.id}/paper`} className="sw-press flex min-h-16 items-center gap-3 rounded-[18px] bg-white px-5 py-3 text-text no-underline">
                        <span className="min-w-0 flex-1">
                          <span className="block font-semibold wrap-anywhere">{entry.title}</span>
                          <span className="block text-sm text-text-2">{entry.detail} · {entry.content.totalMarks} marks</span>
                        </span>
                        <svg width="8" height="14" viewBox="0 0 8 14" fill="none" aria-hidden="true" className="shrink-0 text-text-3"><path d="M1.5 1.5l5 5.5-5 5.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>
                      </a>
                    </li>
                  ))}
                </ul>
              </>
            ) : <p className="mt-2 text-[17px] text-text-2">No papers are saved on this phone yet. Add {name} to your home screen and open it once with internet, and your newest papers will be here next time.</p>}
          </div>
        )}
      </main>
    </div>
  );
}
