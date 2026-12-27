"use client";

import { Button } from "@/components/ui/button";
import type { Drawing } from "@/lib/figures";
import { drawnAngle } from "@/lib/figures/drawing";
import { moveCorner } from "@/lib/figures/handles";
import { Add, drop, Group, NumberBox, Pick, Remove, rowClass, swap, Switch, TextBox, type Panel } from "./fields";

export const DRAWING_TABS = ["Lines", "Points", "Angles", "Shapes", "Words"];

const STYLES = [{ value: "solid", label: "Solid" }, { value: "dashed", label: "Dashed" }, { value: "arrow", label: "Arrow" }];

export function freeName(drawing: Drawing) {
  const taken = new Set(drawing.points.map((p) => p.name));
  return [..."ABCDEFGHIJKLMNOPQRSTUVWXYZ", ...Array.from({ length: 40 }, (_, i) => `P${i + 1}`)].find((name) => !taken.has(name)) ?? "P";
}

function removePoint(drawing: Drawing, index: number): Drawing {
  const { name } = drawing.points[index];
  return {
    ...drawing,
    points: drop(drawing.points, index),
    lines: drawing.lines.filter((l) => l.from !== name && l.to !== name),
    circles: drawing.circles.filter((c) => c.centre !== name),
    arcs: drawing.arcs.filter((a) => ![a.centre, a.from, a.to].includes(name)),
    angles: drawing.angles.filter((a) => ![a.at, a.from, a.to].includes(name)),
    shaded: drawing.shaded.map((s) => s.filter((n) => n !== name)).filter((s) => s.length > 2),
  };
}

function rename(drawing: Drawing, index: number, name: string): Drawing {
  const old = drawing.points[index].name;
  const as = (n: string) => (n === old ? name : n);
  return {
    ...drawing,
    points: swap(drawing.points, index, { ...drawing.points[index], name }),
    lines: drawing.lines.map((l) => ({ ...l, from: as(l.from), to: as(l.to) })),
    circles: drawing.circles.map((c) => ({ ...c, centre: as(c.centre) })),
    arcs: drawing.arcs.map((a) => ({ centre: as(a.centre), from: as(a.from), to: as(a.to) })),
    angles: drawing.angles.map((a) => ({ ...a, at: as(a.at), from: as(a.from), to: as(a.to) })),
    shaded: drawing.shaded.map((s) => s.map(as)),
  };
}

export function DrawingFields({ of, change, selected, select, tab }: Panel<Drawing>) {
  const { points, lines, angles, circles, arcs, shaded, notes } = of;
  const patch = (next: Partial<Drawing>, key = "") => change({ ...of, ...next }, key);
  const names = points.map((p) => ({ value: p.name, label: p.name }));
  const enough = points.length > 1;
  const middle = { x: Number(((Math.min(...points.map((p) => p.x)) + Math.max(...points.map((p) => p.x))) / 2).toPrecision(4)), y: Number(((Math.min(...points.map((p) => p.y)) + Math.max(...points.map((p) => p.y))) / 2).toPrecision(4)) };

  if (tab === "Lines") {
    return (
      <>
        <TextBox label="Title" max={120} value={of.title} onChange={(title) => patch({ title }, "title")} />
        {lines.map((l, i) => (
          <div key={i} className="grid gap-2 border-t border-line pt-3">
            <div className="grid grid-cols-[1fr_1fr_40px] gap-2">
              <Pick hidden label={`Line ${i + 1} from`} value={l.from} options={names.filter((n) => n.value !== l.to)} onChange={(from) => patch({ lines: swap(lines, i, { ...l, from }) })} />
              <Pick hidden label={`Line ${i + 1} to`} value={l.to} options={names.filter((n) => n.value !== l.from)} onChange={(to) => patch({ lines: swap(lines, i, { ...l, to }) })} />
              <Remove label={`Remove line ${l.from} to ${l.to}`} onClick={() => patch({ lines: drop(lines, i) })} />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <TextBox hidden label={`Label on line ${l.from} to ${l.to}`} placeholder="Label" value={l.label} onChange={(label) => patch({ lines: swap(lines, i, { ...l, label }) }, `line-${i}`)} />
              <Pick hidden label={`Style of line ${l.from} to ${l.to}`} value={l.style} options={STYLES} onChange={(style) => patch({ lines: swap(lines, i, { ...l, style: style as typeof l.style }) })} />
            </div>
          </div>
        ))}
        <Add disabled={!enough || lines.length >= 40} onClick={() => {
          const used = new Set(lines.flatMap((l) => [`${l.from}|${l.to}`, `${l.to}|${l.from}`]));
          const free = points.flatMap((a, i) => points.slice(i + 1).map((b) => [a.name, b.name])).find(([a, b]) => !used.has(`${a}|${b}`)) ?? [points[0].name, points[1].name];
          patch({ lines: [...lines, { from: free[0], to: free[1], label: "", style: "solid" }] });
        }}>Add a line</Add>
        <Switch label="Drawn to scale" note="Turn off to print “Not to scale”" on={of.accurate} onChange={(accurate) => patch({ accurate })} />
      </>
    );
  }

  if (tab === "Points") {
    return (
      <>
        {points.map((p, i) => {
          const id = `corner-${i}`;
          return (
            <div key={i} data-row={id} className={`grid gap-1 ${rowClass(selected === id)}`}>
              <div className="grid grid-cols-[1fr_1fr_1fr_40px] gap-2">
                <TextBox hidden label={`Name of point ${i + 1}`} max={24} value={p.name} onFocus={() => select(id)} onChange={(name) => { if (name.trim() && !points.some((q, k) => k !== i && q.name === name)) change(rename(of, i, name), `${id}-name`); }} />
                <NumberBox label={`Point ${p.name} across`} value={p.x} onFocus={() => select(id)} onChange={(x) => change(moveCorner(of, i, { x, y: p.y }), `${id}-x`)} />
                <NumberBox label={`Point ${p.name} up`} value={p.y} onFocus={() => select(id)} onChange={(y) => change(moveCorner(of, i, { x: p.x, y }), `${id}-y`)} />
                <Remove label={`Remove point ${p.name}`} disabled={points.length < 3} onClick={() => { select(null); change(removePoint(of, i)); }} />
              </div>
              {selected === id && <Switch label="Print its name" on={p.labelled} onChange={(labelled) => patch({ points: swap(points, i, { ...p, labelled }) })} />}
            </div>
          );
        })}
        <Add disabled={points.length >= 40} onClick={() => { select(`corner-${points.length}`); patch({ points: [...points, { name: freeName(of), ...middle, labelled: true }] }); }}>Add a point</Add>
      </>
    );
  }

  if (tab === "Angles") {
    return (
      <>
        <p className="m-0 text-sm text-text-2">Write 90° to print the small square for a right angle.</p>
        {angles.map((a, i) => {
          const at = (name: string) => points.find((p) => p.name === name)!;
          const real = Math.round(drawnAngle(at(a.at), at(a.from), at(a.to)));
          const others = names.filter((n) => n.value !== a.at);
          return (
            <div key={i} className="grid gap-2 not-first:border-t not-first:border-line not-first:pt-3">
              <div className="grid grid-cols-3 gap-2">
                <Pick label="Between" value={a.from} options={others.filter((n) => n.value !== a.to)} onChange={(from) => patch({ angles: swap(angles, i, { ...a, from }) })} />
                <Pick label="Corner" value={a.at} options={names.filter((n) => n.value !== a.from && n.value !== a.to)} onChange={(corner) => patch({ angles: swap(angles, i, { ...a, at: corner }) })} />
                <Pick label="And" value={a.to} options={others.filter((n) => n.value !== a.from)} onChange={(to) => patch({ angles: swap(angles, i, { ...a, to }) })} />
              </div>
              <div className="grid grid-cols-[1fr_auto_40px] items-center gap-2">
                <TextBox hidden label={`Label for the angle at ${a.at}`} placeholder="Label" value={a.label} onChange={(label) => patch({ angles: swap(angles, i, { ...a, label }) }, `angle-${i}`)} />
                <Button size="sm" variant="outline" onClick={() => patch({ angles: swap(angles, i, { ...a, label: `${real}°` }) })}>Use {real}°</Button>
                <Remove label={`Remove the angle at ${a.at}`} onClick={() => patch({ angles: drop(angles, i) })} />
              </div>
            </div>
          );
        })}
        <Add disabled={points.length < 3 || angles.length >= 14} onClick={() => {
          const corner = points.map((p) => ({ p, ends: lines.flatMap((l) => (l.from === p.name ? [l.to] : l.to === p.name ? [l.from] : [])) })).find(({ p, ends }) => ends.length > 1 && !angles.some((a) => a.at === p.name));
          patch({ angles: [...angles, corner ? { at: corner.p.name, from: corner.ends[0], to: corner.ends[1], label: "x" } : { at: points[1].name, from: points[0].name, to: points[2].name, label: "x" }] });
        }}>Mark an angle</Add>
      </>
    );
  }

  if (tab === "Shapes") {
    return (
      <>
        <Group title="Circles">
          {circles.map((c, i) => (
            <div key={i} data-row={`radius-${i}`} className={`grid grid-cols-[1fr_1fr_40px] items-end gap-2 ${rowClass(selected === `radius-${i}`)}`}>
              <Pick label="Centre" value={c.centre} options={names} onChange={(centre) => patch({ circles: swap(circles, i, { ...c, centre }) })} />
              <div className="grid gap-1 text-sm font-semibold">Radius<NumberBox label={`Radius of circle ${i + 1}`} value={c.radius} onChange={(radius) => { if (radius > 0) patch({ circles: swap(circles, i, { ...c, radius }) }, `radius-${i}`); }} /></div>
              <Remove label={`Remove circle ${i + 1}`} onClick={() => { select(null); patch({ circles: drop(circles, i) }); }} />
            </div>
          ))}
          <Add disabled={!points.length || circles.length >= 8} onClick={() => patch({ circles: [...circles, { centre: points[0].name, radius: Number((Math.max(1, Math.hypot(points[1].x - points[0].x, points[1].y - points[0].y)) / 2).toPrecision(3)) }] })}>Add a circle</Add>
        </Group>
        <Group title="Arcs">
          {arcs.map((a, i) => (
            <div key={i} className="flex items-center justify-between gap-2 text-sm">
              <span>{a.from} round to {a.to}, centre {a.centre}</span>
              <Remove label={`Remove the arc from ${a.from} to ${a.to}`} onClick={() => patch({ arcs: drop(arcs, i) })} />
            </div>
          ))}
          <Add disabled={arcs.length >= 12 || points.length > 38} onClick={() => {
            const centre = points[0];
            const radius = Number((Math.max(1, Math.hypot(points[1].x - centre.x, points[1].y - centre.y)) * 0.6).toPrecision(3));
            const one = { name: freeName(of), x: centre.x + radius, y: centre.y, labelled: false };
            const two = { name: freeName({ ...of, points: [...points, one] }), x: centre.x, y: centre.y + radius, labelled: false };
            patch({ points: [...points, one, two], arcs: [...arcs, { centre: centre.name, from: one.name, to: two.name }] });
          }}>Add an arc</Add>
        </Group>
        <Group title="Shaded shapes">
          {shaded.map((corners, i) => (
            <div key={i} className="grid gap-2">
              <div className="flex items-center justify-between gap-2 text-sm"><span>Shape {i + 1}</span><Remove label={`Remove shaded shape ${i + 1}`} onClick={() => patch({ shaded: drop(shaded, i) })} /></div>
              <div role="group" aria-label={`Corners of shaded shape ${i + 1}, in order`} className="flex flex-wrap gap-1.5">
                {points.map((p) => {
                  const on = corners.includes(p.name);
                  return <button key={p.name} type="button" aria-pressed={on} disabled={on && corners.length < 4} onClick={() => patch({ shaded: swap(shaded, i, on ? corners.filter((n) => n !== p.name) : [...corners, p.name]) })} className={`h-9 min-w-9 rounded-full px-3 text-sm ${on ? "bg-ink font-semibold text-white" : "shadow-[inset_0_0_0_1px_rgb(21_23_28/0.14)]"}`}>{p.name}</button>;
                })}
              </div>
            </div>
          ))}
          <Add disabled={points.length < 3 || shaded.length >= 12} onClick={() => patch({ shaded: [...shaded, points.slice(0, 3).map((p) => p.name)] })}>Shade a shape</Add>
        </Group>
      </>
    );
  }

  return (
    <>
      <p className="m-0 text-sm text-text-2">Drag the words on the picture to move them.</p>
      {notes.map((n, i) => (
        <div key={i} data-row={`note-${i}`} className={`flex gap-1 ${rowClass(selected === `note-${i}`)}`}>
          <TextBox hidden label={`Words ${i + 1}`} value={n.text} onFocus={() => select(`note-${i}`)} onChange={(text) => patch({ notes: swap(notes, i, { ...n, text }) }, `note-${i}`)} />
          <Remove label={`Remove ${n.text || `words ${i + 1}`}`} onClick={() => { select(null); patch({ notes: drop(notes, i) }); }} />
        </div>
      ))}
      <Add disabled={notes.length >= 14} onClick={() => { select(`note-${notes.length}`); patch({ notes: [...notes, { ...middle, text: "Words" }] }); }}>Add words</Add>
    </>
  );
}
