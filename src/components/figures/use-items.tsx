"use client";

import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { itemAt, itemName, itemRefs, itemTitle, nextRef, putItem, STARTER_GROUPS, type Item, type ItemRef, type ItemSet } from "@/lib/figures/items";
import { MOST_IN_ONE_PLACE } from "@/lib/figures/limits";
import { Remove } from "./fields";
import { ItemEditor, type Origin } from "./item-editor";

type Open = { ref: ItemRef; item: Item; fresh: boolean; origin: Origin };

const centre = (el: HTMLElement): Origin => {
  const { left, top, width, height } = el.getBoundingClientRect();
  return { x: left + width / 2, y: top + height / 2 };
};

export function useItems(items: ItemSet | null, onChange: (items: ItemSet) => void) {
  const [open, setOpen] = useState<Open | null>(null);
  const [adding, setAdding] = useState(false);
  const opener = useRef<HTMLElement | null>(null);
  const start = (next: Omit<Open, "origin">, from: HTMLElement) => {
    opener.current = from.closest("section")?.querySelector<HTMLElement>("[aria-expanded]") ?? null;
    if (!next.fresh) opener.current = from.matches("button") ? from : from.querySelector("button");
    setOpen({ ...next, origin: centre(from) });
  };
  const close = () => {
    setOpen(null);
    requestAnimationFrame(() => opener.current?.isConnected && opener.current.focus({ preventScroll: true }));
  };
  const edit = (ref: ItemRef, item: Item, from: HTMLElement) => start({ ref, item, fresh: false }, from);

  const editor = open && items ? (
    <ItemEditor
      key={`${open.ref.kind}-${open.ref.index}`}
      {...open}
      onClose={close}
      onDone={(item) => {
        onChange(putItem(items, open.ref, item));
        close();
      }}
    />
  ) : null;

  const list = items ? (
    <section aria-label="Graphs, tables and diagrams" className="grid min-w-0 grid-cols-[minmax(0,1fr)] gap-2">
      {itemRefs(items).map((ref) => {
        const item = itemAt(items, ref);
        if (!item) return null;
        const name = itemName(item);
        return (
          <div key={`${ref.kind}-${ref.index}`} className="flex items-center gap-1 rounded-[14px] py-0.5 pr-0.5 pl-1 shadow-[inset_0_0_0_1px_rgb(21_23_28/0.12)]">
            <button type="button" onClick={(event) => edit(ref, item, event.currentTarget)} className="sw-press min-w-0 flex-1 rounded-xl px-2.5 py-2 text-left hover:bg-ink-soft">
              <span className="block text-[13px] font-semibold text-ink-hover">Edit {name}</span>
              <span className="block truncate text-sm">{itemTitle(item)}</span>
            </button>
            <Remove label={`Remove ${name} ${itemTitle(item)}`} onClick={() => onChange(putItem(items, ref, null))} />
          </div>
        );
      })}
      <Button size="sm" variant="outline" aria-expanded={adding} onClick={() => setAdding(!adding)}>Add a graph, table or picture</Button>
      {adding ? (
        <div className="grid gap-3 rounded-2xl bg-[rgb(21_23_28/0.03)] p-3">
          {STARTER_GROUPS.map(({ title, starters }) => (
            <div key={title} role="group" aria-label={title}>
              <p className="m-0 mb-1.5 text-[13px] font-semibold text-text-2">{title}</p>
              <div className="grid grid-cols-2 gap-1.5">
                {starters.filter(({ id }) => (id !== "equations" || !items.figures.equations?.length) && (id !== "picture" || (items.figures.pictures?.length ?? 0) < MOST_IN_ONE_PLACE)).map(({ id, label, make }) => (
                  <button key={id} type="button" className="sw-press min-h-11 rounded-xl bg-white px-3 py-2 text-left text-[13px] font-semibold shadow-[inset_0_0_0_1px_rgb(21_23_28/0.1)] hover:bg-ink-soft" onClick={(event) => {
                    const item = make();
                    setAdding(false);
                    start({ ref: nextRef(items, item.kind), item, fresh: true }, event.currentTarget);
                  }}>{label}</button>
                ))}
              </div>
            </div>
          ))}
        </div>
      ) : null}
    </section>
  ) : null;

  return { edit, editor, list };
}
