"use client";

import { useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from "react";
import { boundsOf, sheetOf, type Figure, type View } from "@/lib/figures";
import { handlesOf, type Handle, type Spot } from "@/lib/figures/handles";
import { rubber, spring } from "@/lib/motion";

type Box = { x: number; y: number; width: number; height: number };
type Drag = { id: string; from: Figure; handle: Handle; view?: View; grab: Spot; start: Spot; at: Spot; moved: boolean };

const PAD = 14;
const REACH = 26;
const STEPS: Record<string, [number, number]> = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] };

function boxOf(figure: Figure, view?: View): Box {
  const { left, right, top, bottom } = boundsOf(sheetOf(figure, view));
  return { x: left - PAD, y: top - PAD, width: right - left + PAD * 2, height: bottom - top + PAD * 2 };
}

const mix = (a: Box, b: Box, t: number): Box => ({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t, width: a.width + (b.width - a.width) * t, height: a.height + (b.height - a.height) * t });
const text = (b: Box) => `${b.x} ${b.y} ${b.width} ${b.height}`;

export function Canvas({ figure, selected, onSelect, onDrag, onDrop, onNudge, placing, onPlace, hint }: {
  figure: Figure;
  selected: string | null;
  onSelect: (id: string | null) => void;
  onDrag: (figure: Figure) => void;
  onDrop: () => void;
  onNudge: (figure: Figure) => void;
  placing: boolean;
  onPlace: (spot: Spot, handle: Handle | undefined, view?: View) => void;
  hint: string;
}) {
  const svg = useRef<SVGSVGElement>(null);
  const [drag, setDrag] = useState<Drag | null>(null);
  const live = useRef<Drag | null>(null);
  const [size, setSize] = useState({ width: 600, height: 400 });
  const [box, setBox] = useState<Box>(() => boxOf(figure));
  const shown = useRef({ box, view: sheetOf(figure).view });
  const stop = useRef(() => {});
  const help = useId();

  const view = drag?.moved ? drag.view : undefined;
  const sheet = useMemo(() => sheetOf(figure, view), [figure, view]);
  const handles = useMemo(() => handlesOf(figure, sheet.view), [figure, sheet]);
  const scale = Math.min(size.width / box.width, size.height / box.height) || 1;
  const picked = handles.find((h) => h.id === (drag?.id ?? selected));

  useEffect(() => {
    const el = svg.current;
    if (!el) return;
    const watch = new ResizeObserver(([entry]) => setSize({ width: entry.contentRect.width, height: entry.contentRect.height }));
    watch.observe(el);
    return () => watch.disconnect();
  }, []);

  const dragging = drag !== null;
  useLayoutEffect(() => {
    if (dragging) return;
    const now = sheetOf(figure).view;
    const target = boxOf(figure);
    let from = shown.current.box;
    const old = shown.current.view;
    if (old && now && (old.scale !== now.scale || old.minX !== now.minX || old.maxY !== now.maxY)) {
      const by = now.scale / old.scale;
      from = { x: (old.minX + from.x / old.scale - now.minX) * now.scale, y: (now.maxY - (old.maxY - from.y / old.scale)) * now.scale, width: from.width * by, height: from.height * by };
    }
    stop.current();
    const paint = (t: number) => {
      const next = mix(from, target, t);
      shown.current = { box: next, view: now };
      setBox(next);
    };
    if (text(from) === text(target)) paint(1);
    else {
      paint(0);
      stop.current = spring(0, 1, paint, { response: 0.35 });
    }
    return () => stop.current();
  }, [figure, dragging]);

  function spotOf(event: { clientX: number; clientY: number }): Spot {
    const matrix = svg.current?.getScreenCTM();
    if (!matrix) return { x: 0, y: 0 };
    const p = new DOMPoint(event.clientX, event.clientY).matrixTransform(matrix.inverse());
    return { x: p.x, y: p.y };
  }

  function nearest(spot: Spot) {
    const gap = (h: Handle) => Math.hypot(h.x - spot.x, h.y - spot.y);
    const close = handles.filter((h) => gap(h) * scale < REACH).sort((a, b) => gap(a) - gap(b));
    return close.find((h) => h.id === selected && gap(h) * scale < 14) ?? close[0];
  }

  function down(event: React.PointerEvent<SVGSVGElement>) {
    if (event.button || live.current) return;
    const spot = spotOf(event);
    const handle = nearest(spot);
    if (placing) {
      onPlace(spot, handle, sheet.view);
      return;
    }
    onSelect(handle?.id ?? null);
    if (!handle) return;
    svg.current?.querySelector<SVGGElement>(`[data-handle="${handle.id}"]`)?.focus({ preventScroll: true });
    event.preventDefault();
    if (!handle.move) return;
    stop.current();
    event.currentTarget.setPointerCapture(event.pointerId);
    live.current = { id: handle.id, from: figure, handle, view: sheet.view, grab: { x: spot.x - handle.x, y: spot.y - handle.y }, start: { x: event.clientX, y: event.clientY }, at: { x: handle.x, y: handle.y }, moved: false };
    setDrag(live.current);
  }

  function move(event: React.PointerEvent<SVGSVGElement>) {
    const now = live.current;
    if (!now) return;
    if (!now.moved && Math.hypot(event.clientX - now.start.x, event.clientY - now.start.y) < (event.pointerType === "mouse" ? 2 : 6)) return;
    const spot = spotOf(event);
    const at = { x: spot.x - now.grab.x, y: spot.y - now.grab.y };
    live.current = { ...now, at, moved: true };
    setDrag(live.current);
    const next = now.handle.move?.(at);
    if (next && JSON.stringify(next.of) !== JSON.stringify(figure.of)) onDrag(next);
  }

  function up() {
    const now = live.current;
    if (!now) return;
    live.current = null;
    setDrag(null);
    if (now.moved) onDrop();
  }

  function cancel() {
    const now = live.current;
    if (!now) return;
    live.current = null;
    setDrag(null);
    if (now.moved) {
      onDrag(now.from);
      onDrop();
    }
  }

  function key(event: React.KeyboardEvent, handle: Handle) {
    if (event.key === "Escape" && live.current) {
      event.preventDefault();
      event.stopPropagation();
      cancel();
      return;
    }
    const step = STEPS[event.key];
    if (placing && (event.key === "Enter" || event.key === " ")) {
      event.preventDefault();
      onPlace(handle, handle, sheet.view);
      return;
    }
    if (!step || !handle.nudge) return;
    event.preventDefault();
    const by = event.shiftKey ? 5 : 1;
    onNudge(handle.nudge(step[0] * by, step[1] * by));
  }

  const ring = (h: Handle) => {
    if (drag?.id !== h.id || !drag.moved) return h;
    const [dx, dy] = [drag.at.x - h.x, drag.at.y - h.y];
    const room = 60 / scale;
    return { x: h.x + rubber(dx, room), y: h.y + rubber(dy, room) };
  };
  const bubble = picked && picked.value ? ring(picked) : null;
  const words = picked?.value ?? "";
  const width = (words.length * 7.4 + 20) / scale;
  const tall = 26 / scale;
  const above = bubble ? bubble.y - 20 / scale - tall > box.y : true;

  return (
    <div className="relative size-full min-h-0">
      <p id={help} className="sr-only">Use the arrow keys to move the chosen point. Hold Shift to move it further. You can also type its numbers in the panel.</p>
      <svg
        ref={svg}
        role="group"
        aria-label={hint}
        viewBox={text(box)}
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={cancel}
        className={`block size-full touch-none select-none ${placing ? "cursor-crosshair" : drag?.moved ? "cursor-grabbing" : ""}`}
      >
        <g aria-hidden="true">
          {sheet.image ? <image href={sheet.image.data} x={sheet.image.x} y={sheet.image.y} width={sheet.image.width} height={sheet.image.height} preserveAspectRatio="none" /> : null}
          {sheet.shapes.map((s, i) => <path key={i} d={s.d} fill={s.fill ?? "none"} stroke={s.stroke} strokeWidth={s.stroke ? (s.width ?? 1) : undefined} strokeDasharray={s.dash} />)}
          {sheet.letters.map((l, i) => (
            <text key={`t${i}`} x={l.x} y={l.y} textAnchor={l.anchor ?? "middle"} fill={l.fill} fontSize={l.size} fontWeight={l.heavy ? 700 : 400} fontFamily="Verdana, 'DejaVu Sans', Geneva, sans-serif">{l.text}</text>
          ))}
          {drag?.moved && picked ? <line x1={drag.handle.x} y1={drag.handle.y} x2={picked.x} y2={picked.y} stroke="#23439a" strokeWidth={1.5 / scale} strokeDasharray={`${4 / scale} ${4 / scale}`} /> : null}
          {drag?.moved ? <circle cx={drag.handle.x} cy={drag.handle.y} r={5 / scale} fill="#fff" stroke="#23439a" strokeWidth={1.5 / scale} /> : null}
        </g>
        {handles.map((h) => {
          const on = h.id === picked?.id;
          const { x, y } = ring(h);
          return (
            <g
              key={h.id}
              data-handle={h.id}
              tabIndex={0}
              role="button"
              aria-roledescription={h.move ? "movable point" : undefined}
              aria-pressed={on}
              aria-label={h.value ? `${h.name}: ${h.value}` : h.name}
              aria-describedby={h.move ? help : undefined}
              onFocus={() => { if (!live.current && !placing) onSelect(h.id); }}
              onKeyDown={(event) => key(event, h)}
              className="figure-handle outline-none"
              style={{ cursor: placing ? "crosshair" : h.move ? "grab" : "pointer" }}
            >
              <circle cx={x} cy={y} r={(h.move ? 14 : 18) / scale} fill={on ? "rgb(35 67 154 / 0.16)" : "transparent"} className={h.move ? undefined : "hover:fill-[rgb(35_67_154/0.1)]"} />
              <circle cx={x} cy={y} r={(on ? 7.5 : 5.5) / scale} fill={on ? "#23439a" : "#fff"} fillOpacity={h.move ? (on ? 1 : 0.9) : 0} stroke={on ? "#fff" : "#23439a"} strokeWidth={h.move ? 2 / scale : 0} />
            </g>
          );
        })}
        {bubble ? (
          <g aria-hidden="true" pointerEvents="none" transform={`translate(${Math.min(box.x + box.width - width / 2, Math.max(box.x + width / 2, bubble.x))} ${above ? bubble.y - 20 / scale - tall : bubble.y + 20 / scale})`}>
            <rect x={-width / 2} width={width} height={tall} rx={9 / scale} fill="#15171c" />
            <text y={17.5 / scale} textAnchor="middle" fill="#fff" fontSize={13 / scale} fontWeight={600} className="tabular-nums">{words}</text>
          </g>
        ) : null}
      </svg>
      <p aria-live="polite" className="sr-only">{picked?.value && drag === null ? `${picked.name}: ${picked.value}` : ""}</p>
    </div>
  );
}
