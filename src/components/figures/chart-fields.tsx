"use client";

import { Button } from "@/components/ui/button";
import { roomFor, tidyAxis } from "@/lib/figures/axes";
import type { Chart } from "@/lib/figures";
import { Add, drop, Group, NumberBox, Pick, Remove, rowClass, swap, Switch, TextBox, type Panel } from "./fields";

export const CHART_TABS = ["Bars", "Sets", "Look"];

const totals = (chart: Chart) => chart.groups.flatMap((_, g) => [1, -1].map((sign) => chart.series.reduce((sum, { values }) => sum + (values[g] * sign > 0 ? values[g] : 0), 0)));
const fit = (chart: Chart): Chart => ({ ...chart, y: roomFor(chart.y, chart.layout === "stacked" ? totals(chart) : chart.series.flatMap((s) => s.values)) });

export function ChartFields({ of, change, selected, select, tab }: Panel<Chart>) {
  const { groups, series, y } = of;
  const patch = (next: Partial<Chart>, key = "") => change({ ...of, ...next }, key);

  if (tab === "Bars") {
    return (
      <>
        {groups.map((group, g) => (
          <div key={g} className="grid gap-2 not-first:border-t not-first:border-line not-first:pt-3">
            <div className="flex gap-1">
              <TextBox hidden label={`Name of group ${g + 1}`} value={group} onChange={(name) => patch({ groups: swap(groups, g, name) }, `group-${g}`)} />
              <Remove label={`Remove ${group || `group ${g + 1}`}`} disabled={groups.length < 2} onClick={() => { select(null); patch({ groups: drop(groups, g), series: series.map((s) => ({ ...s, values: drop(s.values, g) })) }); }} />
            </div>
            {series.map((s, i) => {
              const id = `bar-${i}-${g}`;
              return (
                <div key={i} data-row={id} className={`grid items-center gap-2 text-sm ${series.length > 1 ? "grid-cols-[1fr_110px]" : ""} ${rowClass(selected === id)}`}>
                  {series.length > 1 && <span className="truncate pl-1">{s.name || `Set ${i + 1}`}</span>}
                  <NumberBox label={`${group || `Group ${g + 1}`}${s.name ? `, ${s.name}` : ""}`} value={s.values[g]} onFocus={() => select(id)} onChange={(value) => change(fit({ ...of, series: swap(series, i, { ...s, values: swap(s.values, g, value) }) }), id)} />
                </div>
              );
            })}
          </div>
        ))}
        <Add disabled={groups.length >= 12} onClick={() => patch({ groups: [...groups, `Group ${groups.length + 1}`], series: series.map((s) => ({ ...s, values: [...s.values, y.step] })) })}>Add a group</Add>
        <p className="m-0 text-[13px] text-text-2">Use 0 for a bar pupils have to draw.</p>
      </>
    );
  }

  if (tab === "Sets") {
    return (
      <>
        <p className="m-0 text-sm text-text-2">Use more than one set to compare, such as boys and girls.</p>
        {series.map((s, i) => (
          <div key={i} className="flex gap-1">
            <TextBox hidden label={`Name of set ${i + 1}`} placeholder={series.length > 1 ? "Name" : "Name (only needed for two or more)"} value={s.name} onChange={(name) => patch({ series: swap(series, i, { ...s, name }) }, `set-${i}`)} />
            <Remove label={`Remove ${s.name || `set ${i + 1}`}`} disabled={series.length < 2} onClick={() => { select(null); patch({ series: drop(series, i) }); }} />
          </div>
        ))}
        <Add disabled={series.length >= 4} onClick={() => change(fit({ ...of, series: [...series.map((s, i) => (s.name.trim() ? s : { ...s, name: `Set ${i + 1}` })), { name: `Set ${series.length + 1}`, values: groups.map(() => y.step) }] }))}>Add a set of bars</Add>
      </>
    );
  }

  const count = (y.max - y.min) / y.step;
  const uneven = Math.abs(count - Math.round(count)) > 1e-6 || count < 2 || count > 20;
  return (
    <>
      <TextBox label="Title" max={120} value={of.title} onChange={(title) => patch({ title }, "title")} />
      <Pick label="Kind of bar chart" value={of.layout ?? "upright"} options={[{ value: "upright", label: "Upright bars" }, { value: "sideways", label: "Sideways bars" }, { value: "stacked", label: "Stacked bars" }]} onChange={(value) => {
        const next = { ...of };
        delete next.layout;
        change(fit(value === "upright" ? next : { ...of, layout: value as Chart["layout"] }));
      }} />
      <Switch label="Print the value on each bar" on={Boolean(of.values)} onChange={(values) => patch({ values })} />
      <Group title="Scale">
        <TextBox label="Label" max={60} value={y.label} onChange={(label) => patch({ y: { ...y, label } }, "y-label")} />
        <div className="grid grid-cols-3 gap-2">
          {(["min", "max", "step"] as const).map((part) => (
            <div key={part} className="grid gap-1 text-sm font-semibold">
              {{ min: "From", max: "To", step: "Every" }[part]}
              <NumberBox label={`Scale ${{ min: "from", max: "to", step: "every" }[part]}`} value={y[part]} onChange={(value) => patch({ y: { ...y, [part]: value } }, `y-${part}`)} />
            </div>
          ))}
        </div>
        {uneven && <Button size="sm" variant="outline" onClick={() => patch({ y: tidyAxis(y.max > y.min ? y : { ...y, max: y.min + 10 }) })}>Fix the numbers on this scale</Button>}
      </Group>
      <TextBox label="Label for the groups" max={60} value={of.xLabel} onChange={(xLabel) => patch({ xLabel }, "x-label")} />
    </>
  );
}
