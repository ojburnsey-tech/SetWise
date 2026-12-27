"use client";

import { useRouter } from "next/navigation";
import { createContext, useCallback, useContext, useMemo, useRef, useState, type KeyboardEvent, type MouseEvent, type PointerEvent, type ReactNode } from "react";
import { binPaper, duplicatePaper, restorePaper } from "@/app/actions/paper-file";
import type { GridPaper } from "@/lib/papers/types";
import { printPaper } from "@/lib/print-paper";
import { showToast } from "@/lib/toast";
import { caughtTrouble, tellTrouble } from "@/lib/trouble";
import { saveFile } from "@/components/ui/download-link";
import { PaperMenu, type MenuItem } from "./menu";
import { QuickLook } from "./quick-look";
import { RenamePaper } from "./rename";

type Place = { x: number; y: number; from: HTMLElement | null; keys: boolean };

type Desk = {
  gone: ReadonlySet<string>;
  names: ReadonlyMap<string, string>;
  bind: (paper: GridPaper, list: GridPaper[]) => {
    onContextMenu: (event: MouseEvent) => void;
    onKeyDown: (event: KeyboardEvent) => void;
    onPointerDown: (event: PointerEvent) => void;
    onClickCapture: (event: MouseEvent) => void;
  };
  menu: (paper: GridPaper, list: GridPaper[], button: HTMLElement) => void;
};

const Context = createContext<Desk | null>(null);

export function useDesk() {
  const desk = useContext(Context);
  if (!desk) throw new Error("No desk");
  return desk;
}

const HOLD = 480;

export function PaperDesk({ children, onChange }: { children: ReactNode; onChange?: () => void }) {
  const router = useRouter();
  const [gone, setGone] = useState<ReadonlySet<string>>(new Set());
  const [names, setNames] = useState<ReadonlyMap<string, string>>(new Map());
  const [menu, setMenu] = useState<{ paper: GridPaper; list: GridPaper[]; place: Place } | null>(null);
  const [look, setLook] = useState<{ list: GridPaper[]; id: string } | null>(null);
  const [rename, setRename] = useState<GridPaper | null>(null);
  const swallow = useRef(false);

  const changed = useCallback(() => {
    router.refresh();
    onChange?.();
  }, [router, onChange]);

  const hide = useCallback((id: string, hidden: boolean) => setGone((now) => {
    const next = new Set(now);
    if (hidden) next.add(id);
    else next.delete(id);
    return next;
  }), []);

  const tell = useCallback(async (run: () => Promise<{ ok: true; id?: string } | { error: string }>) => {
    try {
      const result = await run();
      if ("error" in result) {
        showToast({ text: result.error, tone: "problem" });
        return null;
      }
      return result;
    } catch (error) {
      tellTrouble(caughtTrouble(error));
      return null;
    }
  }, []);

  const remove = useCallback(async (paper: GridPaper) => {
    hide(paper.id, true);
    const done = await tell(() => binPaper(paper.id));
    if (!done) return hide(paper.id, false);
    changed();
    if (paper.status === "failed") return showToast({ text: "Deleted." });
    showToast({
      text: `“${paper.title.length > 40 ? `${paper.title.slice(0, 38)}…` : paper.title}” deleted.`,
      action: { label: "Undo", run: () => void tell(() => restorePaper(paper.id)).then((back) => {
        if (!back) return;
        hide(paper.id, false);
        changed();
      }) },
    });
  }, [changed, hide, tell]);

  const duplicate = useCallback(async (paper: GridPaper) => {
    const made = await tell(() => duplicatePaper(paper.id, crypto.randomUUID()));
    if (!made?.id) return;
    changed();
    showToast({ text: "Copy made.", action: { label: "Open it", run: () => router.push(`/papers/${made.id}`) } });
  }, [changed, router, tell]);

  const items = useCallback((paper: GridPaper, list: GridPaper[]): MenuItem[][] => {
    const open = { label: "Open", run: () => router.push(`/papers/${paper.id}`) };
    const away = { label: "Delete", danger: true, run: () => void remove(paper) };
    if (paper.status === "failed") return paper.shared ? [[open]] : [[open], [away]];
    if (paper.status !== "ready") return [[open]];
    const file = (format: string, what = "paper") => () => void saveFile(`/api/papers/${paper.id}/file?format=${format}&what=${what}`);
    return [
      [open, { label: "Quick Look", hint: "Space", run: () => setLook({ list, id: paper.id }) }],
      [
        { label: "Print", run: () => void printPaper(paper.id) },
        { label: "Download PDF", run: file("pdf") },
        { label: "Download Word", run: file("docx") },
      ],
      ...(paper.shared ? [[{ label: "Make another like this", run: () => router.push(`/papers/new?like=${paper.id}`) }]] : [
        [
          { label: "Make another like this", run: () => router.push(`/papers/new?like=${paper.id}`) },
          { label: "Duplicate", run: () => void duplicate(paper) },
          { label: "Rename", run: () => setRename(paper) },
        ],
        [away],
      ]),
    ];
  }, [duplicate, remove, router]);

  const desk = useMemo<Desk>(() => ({
    gone,
    names,
    menu: (paper, list, button) => {
      const box = button.getBoundingClientRect();
      setMenu({ paper, list, place: { x: box.left, y: box.bottom + 6, from: button, keys: true } });
    },
    bind: (paper, list) => ({
      onContextMenu: (event) => {
        if (swallow.current) return event.preventDefault();
        event.preventDefault();
        const link = event.currentTarget.querySelector<HTMLElement>("a");
        const keys = event.button !== 2 || (!event.clientX && !event.clientY);
        const box = event.currentTarget.getBoundingClientRect();
        setMenu({ paper, list, place: { x: keys ? box.left + 24 : event.clientX, y: keys ? box.top + 48 : event.clientY, from: link, keys } });
      },
      onKeyDown: (event) => {
        if (event.key !== " " || (event.target as HTMLElement).tagName !== "A" || event.metaKey || event.ctrlKey || event.altKey) return;
        event.preventDefault();
        if (paper.status === "ready" && !event.repeat) setLook({ list, id: paper.id });
      },
      onPointerDown: (event) => {
        swallow.current = false;
        if (event.pointerType === "mouse") return;
        const { clientX: x, clientY: y } = event;
        const from = event.currentTarget.querySelector<HTMLElement>("a");
        const abort = new AbortController();
        const timer = window.setTimeout(() => {
          abort.abort();
          swallow.current = true;
          navigator.vibrate?.(8);
          setMenu({ paper, list, place: { x, y, from, keys: false } });
        }, HOLD);
        const stop = () => {
          window.clearTimeout(timer);
          abort.abort();
        };
        window.addEventListener("pointermove", (move) => {
          if (Math.hypot(move.clientX - x, move.clientY - y) > 10) stop();
        }, { signal: abort.signal });
        window.addEventListener("pointerup", stop, { signal: abort.signal });
        window.addEventListener("pointercancel", stop, { signal: abort.signal });
      },
      onClickCapture: (event) => {
        if (!swallow.current) return;
        swallow.current = false;
        event.preventDefault();
        event.stopPropagation();
      },
    }),
  }), [gone, names]);

  const looking = look ? look.list.filter((p) => p.status === "ready" && !gone.has(p.id)) : [];
  return (
    <Context value={desk}>
      {children}
      {menu ? <PaperMenu key={menu.paper.id} title={names.get(menu.paper.id) ?? menu.paper.title} groups={items(menu.paper, menu.list)} place={menu.place} close={() => setMenu(null)} /> : null}
      {look && looking.some((p) => p.id === look.id) ? <QuickLook papers={looking} at={look.id} go={(id) => setLook((now) => now && { ...now, id })} close={() => setLook(null)} /> : null}
      {rename ? (
        <RenamePaper paper={rename} name={names.get(rename.id) ?? rename.name} close={() => setRename(null)} done={(name) => {
          setNames((now) => new Map(now).set(rename.id, name));
          setRename(null);
          changed();
        }} />
      ) : null}
    </Context>
  );
}

export function shownTitle(paper: GridPaper, names: ReadonlyMap<string, string>) {
  const name = names.get(paper.id);
  return name === undefined ? paper.title : paper.title.replace(paper.name, () => name);
}

export function PaperMore({ paper, list, onColour = false }: { paper: GridPaper; list: GridPaper[]; onColour?: boolean }) {
  const desk = useDesk();
  return (
    <button type="button" aria-label={`More for ${paper.title}`} aria-haspopup="menu" onClick={(event) => desk.menu(paper, list, event.currentTarget)}
      className={`paper-more sw-press -my-1.5 flex size-9 shrink-0 items-center justify-center rounded-full ${onColour ? "text-white hover:bg-white/18" : "text-text-2 hover:bg-[rgb(21_23_28/0.07)]"}`}>
      <svg width="16" height="4" viewBox="0 0 18 4" fill="currentColor" aria-hidden="true">
        <circle cx="2" cy="2" r="1.7" />
        <circle cx="9" cy="2" r="1.7" />
        <circle cx="16" cy="2" r="1.7" />
      </svg>
    </button>
  );
}
