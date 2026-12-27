"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import type { DataTable } from "@/lib/papers/types";
import { drop, swap, TextBox, type Panel } from "./fields";

type Cell = { row: number; column: number };

export function TableGrid({ of, change, selected, select }: Omit<Panel<DataTable>, "tab">) {
  const cell = "field-sizing-content block min-h-10 w-full min-w-24 resize-none border-0 bg-transparent px-2.5 py-2 text-[15px] leading-snug outline-none focus:shadow-[inset_0_0_0_2px_#23439a]";
  const move = (event: React.KeyboardEvent<HTMLTextAreaElement>, { row, column }: Cell) => {
    if (event.key !== "Enter" || event.shiftKey) return;
    event.preventDefault();
    event.currentTarget.closest("table")?.querySelector<HTMLTextAreaElement>(`[data-cell="${row + 1}-${column}"]`)?.focus();
  };
  const at = (row: number, column: number) => ({ "data-cell": `${row}-${column}`, onFocus: () => select(`cell-${row}-${column}`), className: `${cell} ${selected === `cell-${row}-${column}` ? "bg-ink-soft" : ""}` });
  return (
    <div className="size-full overflow-auto p-4 sm:p-8">
      <table className="mx-auto border-collapse bg-white font-sans">
        <thead>
          <tr>
            {of.columns.map((heading, c) => (
              <th key={c} scope="col" className="border border-[#111] p-0 text-left align-top">
                <textarea rows={1} maxLength={120} aria-label={`Heading ${c + 1}`} value={heading} {...at(-1, c)} className={`${at(-1, c).className} font-bold`} onKeyDown={(event) => move(event, { row: -1, column: c })} onChange={(event) => change({ ...of, columns: swap(of.columns, c, event.target.value) }, `cell--1-${c}`)} />
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {of.rows.map((row, r) => (
            <tr key={r}>
              {row.map((value, c) => (
                <td key={c} className="border border-[#111] p-0 align-top">
                  <textarea rows={1} maxLength={600} aria-label={`Row ${r + 1}, ${of.columns[c] || `column ${c + 1}`}`} value={value} {...at(r, c)} onKeyDown={(event) => move(event, { row: r, column: c })} onChange={(event) => change({ ...of, rows: swap(of.rows, r, swap(row, c, event.target.value)) }, `cell-${r}-${c}`)} />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function TableFields({ of, change, selected, select }: Panel<DataTable>) {
  const [, row, column] = (selected?.match(/^cell-(-?\d+)-(\d+)$/) ?? []).map(Number);
  const [last, setLast] = useState<Cell>({ row: 0, column: 0 });
  if (row !== undefined && (row !== last.row || column !== last.column)) setLast({ row, column });
  const at = { row: Math.min(last.row, of.rows.length - 1), column: Math.min(last.column, of.columns.length - 1) };
  const put = <T,>(list: T[], index: number, item: T) => [...list.slice(0, index), item, ...list.slice(index)];
  const shift = <T,>(list: T[], index: number, by: number) => {
    const next = [...list];
    [next[index], next[index + by]] = [next[index + by], next[index]];
    return next;
  };
  const columns = (edit: <T>(list: T[], blank: T) => T[]) => change({ ...of, columns: edit(of.columns, ""), rows: of.rows.map((r) => edit(r, "")) });
  const go = (r: number, c: number) => { setLast({ row: r, column: c }); select(`cell-${r}-${c}`); };
  const button = { size: "sm", variant: "outline", className: "px-2!" } as const;
  return (
    <>
      <TextBox label="Title" max={200} value={of.caption} onChange={(caption) => change({ ...of, caption }, "caption")} />
      <p className="m-0 text-sm text-text-2">Tap a cell to type in it. Leave it empty for pupils to fill in.</p>
      <fieldset className="m-0 grid grid-cols-2 gap-2 border-0 border-t border-line p-0 pt-4">
        <legend className="float-left col-span-2 mb-2 w-full p-0 text-[15px] font-[650]">{at.row < 0 ? "Headings" : `Row ${at.row + 1}`}</legend>
        <Button {...button} disabled={of.rows.length >= 40} onClick={() => { change({ ...of, rows: put(of.rows, at.row + 1, of.columns.map(() => "")) }); go(at.row + 1, at.column); }}>Add below</Button>
        <Button {...button} disabled={at.row < 0 || of.rows.length < 2} onClick={() => { change({ ...of, rows: drop(of.rows, at.row) }); go(Math.max(0, at.row - 1), at.column); }}>Remove row</Button>
        <Button {...button} disabled={at.row < 1} onClick={() => { change({ ...of, rows: shift(of.rows, at.row, -1) }); go(at.row - 1, at.column); }}>↑ Move up</Button>
        <Button {...button} disabled={at.row < 0 || at.row >= of.rows.length - 1} onClick={() => { change({ ...of, rows: shift(of.rows, at.row, 1) }); go(at.row + 1, at.column); }}>↓ Move down</Button>
      </fieldset>
      <fieldset className="m-0 grid grid-cols-2 gap-2 border-0 border-t border-line p-0 pt-4">
        <legend className="float-left col-span-2 mb-2 w-full truncate p-0 text-[15px] font-[650]">{of.columns[at.column]?.trim() || `Column ${at.column + 1}`}</legend>
        <Button {...button} disabled={of.columns.length >= 12} onClick={() => { columns((list, blank) => put(list, at.column + 1, blank)); go(at.row, at.column + 1); }}>Add to the right</Button>
        <Button {...button} disabled={of.columns.length < 2} onClick={() => { columns((list) => drop(list, at.column)); go(at.row, Math.max(0, at.column - 1)); }}>Remove column</Button>
        <Button {...button} disabled={at.column < 1} onClick={() => { columns((list) => shift(list, at.column, -1)); go(at.row, at.column - 1); }}>← Move left</Button>
        <Button {...button} disabled={at.column >= of.columns.length - 1} onClick={() => { columns((list) => shift(list, at.column, 1)); go(at.row, at.column + 1); }}>→ Move right</Button>
      </fieldset>
    </>
  );
}
