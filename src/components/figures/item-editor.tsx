"use client";

import { useEffect, useMemo, useReducer, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Notice } from "@/components/ui/field";
import { Segmented } from "@/components/ui/segmented";
import type { Figure, View } from "@/lib/figures";
import { drawingSpot, pointAt, type Handle, type Spot } from "@/lib/figures/handles";
import { canDraw, figureFaults } from "@/lib/figures/issues";
import { itemName, type Item } from "@/lib/figures/items";
import { Canvas } from "./canvas";
import { CHART_TABS, ChartFields } from "./chart-fields";
import { CircuitFields } from "./circuit-fields";
import { DRAWING_TABS, DrawingFields, freeName } from "./drawing-fields";
import { EquationFields } from "./equation-fields";
import { ExtraFields, extraTabs, tabOf } from "./extra-fields";
import { GRAPH_TABS, GraphFields } from "./graph-fields";
import { PICTURE_TABS, PictureDrop, PictureFields, usePictureFile } from "./picture-fields";
import { TableFields, TableGrid } from "./table-editor";

type History = { past: Item[]; now: Item; future: Item[]; base: Item | null; key: string; at: number };
type Step = { type: "change"; item: Item; key: string; at: number } | { type: "live"; item: Item } | { type: "drop" | "undo" | "redo" };

const alike = (a: Item, b: Item) => JSON.stringify(a.of) === JSON.stringify(b.of);

function record(state: History, step: Step): History {
  switch (step.type) {
    case "change": {
      if (alike(step.item, state.now)) return state;
      const joined = step.key !== "" && step.key === state.key && step.at - state.at < 1200;
      return { past: joined ? state.past : [...state.past, state.now].slice(-100), now: step.item, future: [], base: null, key: step.key, at: step.at };
    }
    case "live":
      return { ...state, base: state.base ?? state.now, now: step.item };
    case "drop":
      return !state.base || alike(state.base, state.now) ? { ...state, base: null } : { ...state, past: [...state.past, state.base].slice(-100), future: [], base: null, key: "" };
    case "undo": {
      const last = state.past.at(-1);
      return last ? { ...state, past: state.past.slice(0, -1), now: last, future: [state.now, ...state.future], base: null, key: "" } : state;
    }
    case "redo": {
      const [next, ...future] = state.future;
      return next ? { ...state, past: [...state.past, state.now], now: next, future, base: null, key: "" } : state;
    }
  }
}

const TABS: Partial<Record<Item["kind"], string[]>> = { graph: GRAPH_TABS, chart: CHART_TABS, drawing: DRAWING_TABS, picture: PICTURE_TABS };
const HOME: Record<string, string> = { point: "Points", label: "Labels", guide: "Labels", bar: "Bars", corner: "Points", note: "Words", target: "Labels", radius: "Shapes" };

export type Origin = { x: number; y: number } | null;

export function ItemEditor({ item: first, fresh, origin, onDone, onClose }: { item: Item; fresh: boolean; origin: Origin; onDone: (item: Item) => void; onClose: () => void }) {
  const box = useRef<HTMLDialogElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const [state, step] = useReducer(record, { past: [], now: first, future: [], base: null, key: "", at: 0 });
  const [selected, select] = useState<string | null>(null);
  const tabs = first.kind === "extra" ? extraTabs(first.of.type) : TABS[first.kind];
  const [tab, setTab] = useState(tabs?.[0] ?? "");
  const [line, setLine] = useState(0);
  const [mode, setMode] = useState<"" | "point" | "join">("");
  const [joining, setJoining] = useState<string | null>(null);
  const [discard, setDiscard] = useState(false);
  const { now } = state;
  const dirty = fresh || !alike(first, now);
  const faults = useMemo(() => (now.kind === "table" ? { stop: [], warn: [] } : figureFaults(now)), [now]);
  const [drawn, setDrawn] = useState<Figure | null>(first.kind === "table" ? null : first);
  if (now.kind !== "table" && drawn !== now && canDraw(now)) setDrawn(now);

  useEffect(() => {
    const dialog = box.current!;
    if (origin) {
      const r = { left: (window.innerWidth - dialog.offsetWidth) / 2, top: (window.innerHeight - dialog.offsetHeight) / 2 };
      dialog.style.setProperty("--sw-origin", `${origin.x - r.left}px ${origin.y - r.top}px`);
    }
    dialog.showModal();
    return () => dialog.close();
  }, [origin]);

  function pick(id: string | null) {
    select(id);
    if (!id) return;
    const [kind, set] = id.split("-");
    if (now.kind === "extra") setTab(tabOf(now.of.type, kind));
    else if (HOME[kind] && tabs) setTab(HOME[kind]);
    if (kind === "point") setLine(Number(set));
    requestAnimationFrame(() => panel.current?.querySelector(`[data-row="${id}"], [data-row="${kind}-${set}"]`)?.scrollIntoView({ block: "nearest" }));
  }

  const change = (of: unknown, key = "") => {
    setDiscard(false);
    step({ type: "change", item: { kind: now.kind, of } as Item, key, at: Date.now() });
  };

  function place(spot: Spot, handle: Handle | undefined, view?: View) {
    if (now.kind === "graph") {
      const next = pointAt(now.of, spot, line);
      if (!next) return;
      const index = next.series[line].points.findIndex((p, i) => p !== now.of.series[line].points[i]);
      change(next);
      pick(`point-${line}-${index < 0 ? next.series[line].points.length - 1 : index}`);
      return;
    }
    if (now.kind !== "drawing") return;
    const drawing = now.of;
    if (mode === "point") {
      if (!view || drawing.points.length >= 40) return;
      change({ ...drawing, points: [...drawing.points, { name: freeName(drawing), ...drawingSpot(view, spot, drawing.points), labelled: true }] });
      pick(`corner-${drawing.points.length}`);
      return;
    }
    const index = handle?.id.startsWith("corner-") ? Number(handle.id.slice(7)) : -1;
    const name = drawing.points[index]?.name;
    if (!name) return;
    select(`corner-${index}`);
    if (!joining || joining === name) {
      setJoining(name);
      return;
    }
    if (drawing.lines.length < 40 && !drawing.lines.some((l) => [l.from, l.to].includes(name) && [l.from, l.to].includes(joining))) change({ ...drawing, lines: [...drawing.lines, { from: joining, to: name, label: "", style: "solid" }] });
    setJoining(null);
  }

  function setPlacing(next: typeof mode) {
    setMode(mode === next ? "" : next);
    setJoining(null);
    if (next === "point" && now.kind === "graph") setTab("Points");
  }

  function dismiss() {
    if (mode) return setPlacing(mode);
    if (dirty && state.past.length && !discard) return setDiscard(true);
    onClose();
  }

  const upload = usePictureFile(now.kind === "picture" ? now.of : null, change);
  const empty = now.kind === "picture" && !now.of.data;
  const shared = { change, selected, select, tab };
  const title = `${fresh ? "Add" : "Edit"} ${itemName(now)}`;
  const tool = (on: boolean) => `sw-press inline-flex h-10 items-center rounded-full px-3.5 text-[13px] font-semibold whitespace-nowrap disabled:opacity-35 ${on ? "bg-white text-[#15171c]" : "text-white hover:bg-white/15"}`;
  const says = mode === "point" ? "Tap the picture to add a point" : mode === "join" ? (joining ? `Now tap the other end. From ${joining}` : "Tap the first point") : "";

  return (
    <dialog
      ref={box}
      aria-labelledby="item-heading"
      onPaste={upload.onPaste}
      onDragOver={upload.onDragOver}
      onDrop={upload.onDrop}
      onCancel={(event) => {
        event.preventDefault();
        dismiss();
      }}
      onKeyDown={(event) => {
        if (!(event.metaKey || event.ctrlKey) || !["z", "y"].includes(event.key.toLowerCase())) return;
        event.preventDefault();
        step({ type: event.shiftKey || event.key.toLowerCase() === "y" ? "redo" : "undo" });
      }}
      className="figure-editor sw-pop m-auto max-h-none max-w-none overflow-hidden border-0 bg-white p-0 font-sans text-text backdrop:bg-black/35 open:flex open:flex-col max-lg:size-full max-lg:h-dvh lg:h-[min(760px,92dvh)] lg:w-[min(1120px,95vw)] lg:rounded-[24px] lg:shadow-[0_24px_80px_rgb(20_30_60/0.35)]"
    >
      <header className="flex shrink-0 items-center gap-2 border-b border-line px-3 py-2.5 sm:px-5">
        <div className="flex flex-1"><Button size="sm" variant="ghost" className={discard ? "text-danger-ink!" : ""} onClick={dismiss}>{discard ? "Discard" : "Cancel"}</Button></div>
        <h2 id="item-heading" className="m-0 truncate text-[17px] font-[650] tracking-[-0.01em]">{title}</h2>
        <div className="flex flex-1 justify-end"><Button size="sm" disabled={!dirty || faults.stop.length > 0} onClick={() => onDone(now)}>Done</Button></div>
      </header>
      <div className="flex min-h-0 flex-1 flex-col lg:flex-row">
        <div className="relative h-[42dvh] shrink-0 bg-[#f1f2f5] lg:h-auto lg:min-w-0 lg:flex-1">
          <div className="absolute inset-0 overflow-hidden p-2 pb-15 sm:p-5 sm:pb-18">
            <div className="size-full overflow-hidden rounded-[14px] bg-white shadow-[0_1px_4px_rgb(20_30_60/0.12)]">
              {now.kind === "table" ? <TableGrid of={now.of} {...shared} /> : now.kind === "picture" && empty ? <PictureDrop upload={upload} /> : drawn ? (
                <Canvas
                  figure={state.base ? (now as Figure) : drawn}
                  selected={selected}
                  onSelect={pick}
                  onDrag={(item) => { setDiscard(false); step({ type: "live", item }); }}
                  onDrop={() => step({ type: "drop" })}
                  onNudge={(item) => change(item.of, `nudge-${selected}`)}
                  placing={mode !== ""}
                  onPlace={place}
                  hint={itemName(now)}
                />
              ) : null}
            </div>
          </div>
          {says ? <p role="status" className="pointer-events-none absolute inset-x-0 top-3 m-0 text-center"><span className="rounded-full bg-ink px-3.5 py-1.5 text-[13px] font-semibold text-white">{says}</span></p> : null}
          <div role="toolbar" aria-label="Tools" className="figure-tools absolute bottom-2.5 left-1/2 flex max-w-[96%] -translate-x-1/2 gap-0.5 overflow-x-auto rounded-full p-1 sm:bottom-4">
            {now.kind === "graph" && now.of.series.length ? <button type="button" aria-pressed={mode === "point"} className={tool(mode === "point")} onClick={() => setPlacing("point")}>Add points</button> : null}
            {now.kind === "drawing" ? (
              <>
                <button type="button" aria-pressed={mode === "point"} className={tool(mode === "point")} onClick={() => setPlacing("point")}>Add points</button>
                <button type="button" aria-pressed={mode === "join"} className={tool(mode === "join")} onClick={() => setPlacing("join")}>Join points</button>
              </>
            ) : null}
            <button type="button" className={tool(false)} disabled={!state.past.length} onClick={() => step({ type: "undo" })}>Undo</button>
            <button type="button" className={tool(false)} disabled={!state.future.length} onClick={() => step({ type: "redo" })}>Redo</button>
          </div>
        </div>
        <div className="flex min-h-0 flex-1 flex-col border-line max-lg:border-t lg:w-[350px] lg:flex-none lg:border-l">
          {tabs && tabs.length > 1 && !empty ? <div className="shrink-0 px-4 pt-3"><Segmented size="sm" label="What to change" value={tab} onChange={setTab} options={tabs.map((value) => ({ value, label: value }))} /></div> : null}
          {discard || (!empty && (faults.stop.length || faults.warn.length)) ? (
            <div className="grid shrink-0 gap-2 px-4 pt-3">
              {discard && <Notice>Your changes here will be lost. Choose Discard to leave them, or Done to keep them.</Notice>}
              {!empty && faults.stop.map((fault) => <Notice key={fault} tone="danger">{fault}</Notice>)}
              {!empty && faults.warn.slice(0, 2).map((fault) => <Notice key={fault}>{fault}</Notice>)}
            </div>
          ) : null}
          <div ref={panel} className="grid min-h-0 flex-1 content-start gap-4 overflow-y-auto overscroll-contain px-4 py-4">
            {now.kind === "graph" && <GraphFields of={now.of} {...shared} line={line} setLine={setLine} />}
            {now.kind === "chart" && <ChartFields of={now.of} {...shared} />}
            {now.kind === "drawing" && <DrawingFields of={now.of} {...shared} />}
            {now.kind === "circuit" && <CircuitFields of={now.of} {...shared} />}
            {now.kind === "equations" && <EquationFields of={now.of} {...shared} />}
            {now.kind === "extra" && <ExtraFields key={now.of.type} of={now.of} {...shared} />}
            {now.kind === "picture" && <PictureFields of={now.of} {...shared} upload={upload} />}
            {now.kind === "table" && <TableFields of={now.of} {...shared} />}
          </div>
        </div>
      </div>
    </dialog>
  );
}
