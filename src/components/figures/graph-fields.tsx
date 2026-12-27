"use client";

import { Segmented } from "@/components/ui/segmented";
import { Button } from "@/components/ui/button";
import { roomFor, tidyAxis } from "@/lib/figures/axes";
import type { Axis, Graph, Join } from "@/lib/figures";
import { Add, drop, Group, NumberBox, Pick, Remove, rowClass, swap, Switch, TextBox, type Panel } from "./fields";

export const GRAPH_TABS = ["Points", "Lines", "Axes", "Labels"];

const JOIN_NAMES: { value: Join; label: string }[] = [
  { value: "line", label: "Straight lines" },
  { value: "curve", label: "Smooth curve" },
  { value: "points", label: "Crosses only" },
  { value: "plotted line", label: "Crosses and lines" },
  { value: "plotted curve", label: "Crosses and curve" },
  { value: "steps", label: "Steps" },
];

export const lineName = (graph: Graph, index: number) => graph.series[index]?.name.trim() || `Line ${index + 1}`;

function AxisFields({ name, axis, change, words }: { name: string; axis: Axis; change: (axis: Axis, key: string) => void; words?: boolean }) {
  const count = Math.round((axis.max - axis.min) / axis.step);
  const uneven = Math.abs((axis.max - axis.min) / axis.step - count) > 1e-6 || count < 2 || count > 20;
  const labels = axis.names;
  return (
    <Group title={name}>
      <TextBox label="Label" value={axis.label} max={60} onChange={(label) => change({ ...axis, label }, "label")} />
      {labels ? (
        <>
          <p className="m-0 text-[13px] text-text-2">One label for each step, such as a month.</p>
          {labels.map((text, i) => (
            <div key={i} className="flex gap-1">
              <TextBox hidden label={`${name} label ${i + 1}`} value={text} onChange={(next) => change({ ...axis, names: swap(labels, i, next) }, `name-${i}`)} />
              <Remove label={`Remove ${text || `label ${i + 1}`}`} disabled={i !== labels.length - 1 || labels.length <= 3} onClick={() => change({ ...axis, max: axis.max - axis.step, names: labels.slice(0, -1) }, "")} />
            </div>
          ))}
          <Add disabled={labels.length >= 21} onClick={() => change({ ...axis, max: axis.max + axis.step, names: [...labels, ""] }, "")}>Add a label</Add>
        </>
      ) : (
        <div className="grid grid-cols-3 gap-2">
          {(["min", "max", "step"] as const).map((part) => (
            <div key={part} className="grid gap-1 text-sm font-semibold">
              {{ min: "From", max: "To", step: "Every" }[part]}
              <NumberBox label={`${name} ${{ min: "from", max: "to", step: "every" }[part]}`} value={axis[part]} onChange={(value) => change({ ...axis, [part]: value }, part)} />
            </div>
          ))}
        </div>
      )}
      {uneven && <Button size="sm" variant="outline" onClick={() => change(tidyAxis(axis.max > axis.min ? axis : { ...axis, max: axis.min + 10 }), "")}>Fix the numbers on this axis</Button>}
      {words && <Switch label="Words instead of numbers" on={Boolean(labels)} onChange={(on) => {
        const bare = { ...axis };
        delete bare.names;
        change(on ? { ...axis, names: Array.from({ length: count + 1 }, (_, i) => String(Number((axis.min + i * axis.step).toPrecision(10)))) } : bare, "");
      }} />}
    </Group>
  );
}

export function GraphFields({ of, change, selected, select, tab, line, setLine }: Panel<Graph> & { line: number; setLine: (line: number) => void }) {
  const series = of.series[line] ?? of.series[0];
  const s = of.series.indexOf(series);
  const patch = (next: Partial<Graph>, key = "") => change({ ...of, ...next }, key);
  const setLineOf = (index: number, next: Partial<Graph["series"][number]>, key = "") => patch({ series: swap(of.series, index, { ...of.series[index], ...next }) }, key);

  if (tab === "Points") {
    if (!series) return <p className="m-0 text-sm text-text-2">These axes are blank, ready for pupils to draw on. Add a line under Lines if you want one printed.</p>;
    const axisName = series.right && of.right ? "right" : "y";
    const axis = axisName === "right" ? of.right! : of.y;
    const place = (i: number, next: { x: number; y: number }, key: string) => change({
      ...of,
      x: roomFor(of.x, [next.x]),
      [axisName]: roomFor(axis, [next.y]),
      series: swap(of.series, s, { ...series, points: swap(series.points, i, next) }),
    }, key);
    return (
      <>
        {of.series.length > 1 && <Segmented size="sm" label="Line" value={String(s)} onChange={(value) => { setLine(Number(value)); select(null); }} options={of.series.map((_, i) => ({ value: String(i), label: lineName(of, i) }))} />}
        <div className="grid gap-1">
          <div aria-hidden="true" className="grid grid-cols-[1fr_1fr_40px] gap-2 px-1 text-[13px] font-semibold text-text-2">
            <span className="truncate">{of.x.label || "Across"}</span>
            <span className="truncate">{axis.label || "Up"}</span>
          </div>
          {series.points.map((p, i) => {
            const id = `point-${s}-${i}`;
            return (
              <div key={i} data-row={id} className={`grid grid-cols-[1fr_1fr_40px] gap-2 ${rowClass(selected === id)}`}>
                {of.x.names ? (
                  <Pick hidden label={`Point ${i + 1} across`} value={String(Math.round((p.x - of.x.min) / of.x.step))} onChange={(value) => place(i, { ...p, x: of.x.min + Number(value) * of.x.step }, "")} options={of.x.names.map((label, k) => ({ value: String(k), label: label || `Step ${k + 1}` }))} />
                ) : (
                  <NumberBox label={`Point ${i + 1} across`} value={p.x} onFocus={() => select(id)} onChange={(x) => place(i, { ...p, x }, `${id}-x`)} />
                )}
                <NumberBox label={`Point ${i + 1} up`} value={p.y} onFocus={() => select(id)} onChange={(y) => place(i, { ...p, y }, `${id}-y`)} />
                <Remove label={`Remove point ${i + 1}`} disabled={series.points.length <= (series.join === "points" ? 1 : 2)} onClick={() => { select(null); setLineOf(s, { points: drop(series.points, i) }); }} />
              </div>
            );
          })}
        </div>
        <Add disabled={series.points.length >= 40} onClick={() => {
          const last = series.points[series.points.length - 1];
          const x = Math.min(of.x.max, last.x + of.x.step);
          const next = x > last.x ? { x, y: last.y } : { x: Number(((series.points[series.points.length - 2]?.x ?? of.x.min) / 2 + last.x / 2).toPrecision(6)), y: last.y };
          const points = x > last.x ? [...series.points, next] : [...series.points.slice(0, -1), next, last];
          select(`point-${s}-${points.indexOf(next)}`);
          setLineOf(s, { points });
        }}>Add a point</Add>
      </>
    );
  }

  if (tab === "Lines") {
    return (
      <>
        {of.series.map((l, i) => (
          <Group key={i} title={lineName(of, i)}>
            <TextBox label="Name in the key" value={l.name} placeholder={of.series.length > 1 ? "" : "Only printed with two or more lines"} onChange={(name) => setLineOf(i, { name }, `line-${i}`)} />
            <Pick label="Drawn as" value={l.join} options={JOIN_NAMES} onChange={(join) => setLineOf(i, { join: join as Join, points: join.endsWith("curve") ? [...l.points].sort((a, b) => a.x - b.x).filter((p, k, all) => !k || p.x > all[k - 1].x) : l.points })} />
            {of.right && <Switch label="Use the right-hand axis" on={Boolean(l.right)} onChange={(right) => change({ ...of, ...(right ? { right: roomFor(of.right!, l.points.map((p) => p.y)) } : { y: roomFor(of.y, l.points.map((p) => p.y)) }), series: swap(of.series, i, { ...l, right }) })} />}
            <Button size="sm" variant="ghost" className="text-danger-ink!" onClick={() => { select(null); setLine(0); patch({ series: drop(of.series, i) }); }}>Remove {lineName(of, i)}</Button>
          </Group>
        ))}
        {!of.series.length && <p className="m-0 text-sm text-text-2">No lines, so pupils get blank axes to draw on.</p>}
        <Add disabled={of.series.length >= 4} onClick={() => {
          const names = of.series.map((l, i) => l.name.trim() || `Line ${i + 1}`);
          const taken = new Set(names);
          const name = [1, 2, 3, 4, 5].map((n) => `Line ${n}`).find((n) => !taken.has(n)) ?? "New line";
          setLine(of.series.length);
          const [low, high] = [of.y.min + of.y.step, of.y.max - of.y.step];
          patch({ series: [...of.series.map((l, i) => (l.name.trim() ? l : { ...l, name: names[i] })), { name: of.series.length ? name : "", join: "line", points: [{ x: of.x.min, y: low }, { x: of.x.max, y: high }] }] });
        }}>Add a line</Add>
      </>
    );
  }

  if (tab === "Axes") {
    const outside = of.series.some((l) => l.points.some((p) => p.x < of.x.min || p.x > of.x.max || (!l.right && (p.y < of.y.min || p.y > of.y.max))));
    return (
      <>
        <TextBox label="Title" max={120} value={of.title} onChange={(title) => patch({ title }, "title")} />
        <AxisFields name="Across the bottom" words axis={of.x} change={(x, key) => patch({ x }, `x-${key}`)} />
        <AxisFields name="Up the side" axis={of.y} change={(y, key) => patch({ y }, `y-${key}`)} />
        {outside && <Button size="sm" variant="outline" onClick={() => patch({ x: roomFor(of.x, of.series.flatMap((l) => l.points.map((p) => p.x))), y: roomFor(of.y, of.series.filter((l) => !l.right).flatMap((l) => l.points.map((p) => p.y))) })}>Make room for every point</Button>}
        <Group title="Look">
          <Pick label="Grid" value={of.grid ?? "small"} options={[{ value: "small", label: "Small squares" }, { value: "large", label: "Large squares" }, { value: "none", label: "No grid" }]} onChange={(value) => {
            const next = { ...of };
            delete next.grid;
            change(value === "small" ? next : { ...of, grid: value as Graph["grid"] });
          }} />
          <Switch label="Sketch axes" note="Leaves out the numbers" on={Boolean(of.plain)} onChange={(plain) => patch({ plain })} />
          <Switch label="Second axis on the right" on={Boolean(of.right)} onChange={(on) => {
            const next = { ...of };
            delete next.right;
            change(on ? { ...of, right: { ...of.y, label: "Second axis" } } : { ...next, y: roomFor(of.y, of.series.flatMap((l) => l.points.map((p) => p.y))), series: of.series.map((l) => ({ ...l, right: false })) });
          }} />
        </Group>
        {of.right && <AxisFields name="Up the right" axis={of.right} change={(right, key) => patch({ right }, `right-${key}`)} />}
      </>
    );
  }

  const [labels, guides, bands] = [of.labels ?? [], of.guides ?? [], of.bands ?? []];
  const middle = { x: Number(((of.x.min + of.x.max) / 2).toPrecision(6)), y: Number(((of.y.min + of.y.max) / 2).toPrecision(6)) };
  return (
    <>
      <Group title="Words and marked points">
        {labels.map((l, i) => (
          <div key={i} data-row={`label-${i}`} className={`grid gap-2 ${rowClass(selected === `label-${i}`)}`}>
            <div className="flex gap-1">
              <TextBox hidden label={`Label ${i + 1}`} value={l.text} onFocus={() => select(`label-${i}`)} onChange={(words) => patch({ labels: swap(labels, i, { ...l, text: words }) }, `label-${i}`)} />
              <Remove label={`Remove label ${l.text || i + 1}`} onClick={() => { select(null); patch({ labels: drop(labels, i) }); }} />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <NumberBox label={`Label ${i + 1} across`} value={l.x} onChange={(x) => patch({ labels: swap(labels, i, { ...l, x }) }, `label-${i}-x`)} />
              <NumberBox label={`Label ${i + 1} up`} value={l.y} onChange={(y) => patch({ labels: swap(labels, i, { ...l, y }) }, `label-${i}-y`)} />
            </div>
            <Switch label="Mark it with a dot" on={l.dot} onChange={(dot) => patch({ labels: swap(labels, i, { ...l, dot }) })} />
          </div>
        ))}
        <Add disabled={labels.length >= 12} onClick={() => { select(`label-${labels.length}`); patch({ labels: [...labels, { ...middle, text: String.fromCharCode(65 + labels.length), dot: true }] }); }}>Add a label</Add>
      </Group>
      <Group title="Guide lines">
        {guides.map((g, i) => (
          <div key={i} data-row={`guide-${i}`} className={`grid gap-2 ${rowClass(selected === `guide-${i}`)}`}>
            <div className="flex gap-1">
              <TextBox hidden label={`Guide line ${i + 1} words`} placeholder="Words (optional)" value={g.label} onFocus={() => select(`guide-${i}`)} onChange={(label) => patch({ guides: swap(guides, i, { ...g, label }) }, `guide-${i}`)} />
              <Remove label={`Remove guide line ${i + 1}`} onClick={() => { select(null); patch({ guides: drop(guides, i) }); }} />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <Pick hidden label={`Guide line ${i + 1} direction`} value={g.axis} options={[{ value: "x", label: "Up and down" }, { value: "y", label: "Across" }]} onChange={(axis) => patch({ guides: swap(guides, i, { ...g, axis: axis as "x" | "y", at: middle[axis as "x" | "y"] }) })} />
              <NumberBox label={`Guide line ${i + 1} position`} value={g.at} onChange={(at) => patch({ guides: swap(guides, i, { ...g, at }) }, `guide-${i}-at`)} />
            </div>
          </div>
        ))}
        <Add disabled={guides.length >= 6} onClick={() => { select(`guide-${guides.length}`); patch({ guides: [...guides, { axis: "x", at: middle.x, label: "" }] }); }}>Add a guide line</Add>
      </Group>
      <Group title="Shaded parts">
        {bands.map((b, i) => (
          <div key={i} className="grid grid-cols-[1fr_1fr_40px] gap-2">
            <NumberBox label={`Shaded part ${i + 1} from`} value={b.from} onChange={(from) => patch({ bands: swap(bands, i, { ...b, from }) }, `band-${i}-from`)} />
            <NumberBox label={`Shaded part ${i + 1} to`} value={b.to} onChange={(to) => patch({ bands: swap(bands, i, { ...b, to }) }, `band-${i}-to`)} />
            <Remove label={`Remove shaded part ${i + 1}`} onClick={() => patch({ bands: drop(bands, i) })} />
          </div>
        ))}
        <Add disabled={bands.length >= 4} onClick={() => patch({ bands: [...bands, { from: of.x.min, to: of.x.min + of.x.step }] })}>Shade part of the graph</Add>
      </Group>
    </>
  );
}
