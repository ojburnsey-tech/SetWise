import type { Axis } from "./types";

const tidy = (value: number) => Number(value.toPrecision(10));

export function niceStep(span: number, most = 10) {
  const rough = span / most;
  const power = 10 ** Math.floor(Math.log10(rough) + 1e-9);
  return tidy([1, 2, 5, 10].map((n) => n * power).find((step) => span / step <= most + 1e-9) ?? 10 * power);
}

export function tidyAxis(axis: Axis, values: number[] = []): Axis {
  const least = Math.min(axis.min, ...values);
  const most = Math.max(axis.max, ...values);
  const span = most - least > 0 ? most - least : Math.abs(most) || 1;
  const keep = axis.step > 0 && span / axis.step >= 2 - 1e-9 && span / axis.step <= 20 + 1e-9;
  const step = keep ? axis.step : niceStep(span);
  const from = least === axis.min ? axis.min : Math.floor(least / step + 1e-9) * step;
  let count = Math.max(2, Math.ceil((least + span - from) / step - 1e-6));
  if (count > 20) return tidyAxis({ ...axis, min: least, max: most, step: niceStep(span) });
  if (from + count * step < most) count++;
  return { ...axis, min: tidy(from), max: tidy(from + count * step), step };
}

export function roomFor(axis: Axis, values: number[]): Axis {
  return axis.names || values.every((v) => v >= axis.min && v <= axis.max) ? axis : tidyAxis(axis, values);
}
