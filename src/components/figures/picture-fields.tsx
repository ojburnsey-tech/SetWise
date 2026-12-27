"use client";

import { useEffect, useRef, useState, type ClipboardEvent, type DragEvent } from "react";
import { Button } from "@/components/ui/button";
import { Notice } from "@/components/ui/field";
import { Segmented } from "@/components/ui/segmented";
import type { Picture } from "@/lib/figures/types";
import { PICTURE_TYPES, readPicture } from "@/lib/figures/upload";
import { Add, drop, Group, Remove, rowClass, swap, Switch, TextBox, type Panel } from "./fields";

export const PICTURE_TABS = ["Picture", "Labels"];
const RIGHTS = "Only add pictures you have permission to use. Please don’t add photos of pupils.";
const SIZES = [{ value: "small", label: "Small" }, { value: "medium", label: "Medium" }, { value: "large", label: "Large" }] as const;

export function usePictureFile(picture: Picture | null, change: (of: Picture) => void) {
  const [state, setState] = useState<{ busy: boolean; error: string }>({ busy: false, error: "" });
  const latest = useRef({ picture, change, turn: 0 });
  useEffect(() => {
    latest.current = { ...latest.current, picture, change };
  });

  async function take(file: File | undefined | null) {
    if (!file || !latest.current.picture) return;
    const turn = ++latest.current.turn;
    setState({ busy: true, error: "" });
    try {
      const read = await readPicture(file);
      if (turn !== latest.current.turn || !latest.current.picture) return;
      latest.current.change({ ...latest.current.picture, ...read });
      setState({ busy: false, error: "" });
    } catch (error) {
      if (turn === latest.current.turn) setState({ busy: false, error: error instanceof Error ? error.message : "That picture couldn’t be added." });
    }
  }

  const image = (files: FileList) => [...files].find((file) => file.type.startsWith("image/"));
  return {
    ...state,
    take,
    onPaste: (event: ClipboardEvent) => {
      const file = picture && image(event.clipboardData.files);
      if (!file) return;
      event.preventDefault();
      void take(file);
    },
    onDragOver: (event: DragEvent) => {
      if (picture && event.dataTransfer.types.includes("Files")) event.preventDefault();
    },
    onDrop: (event: DragEvent) => {
      if (!picture || !event.dataTransfer.files.length) return;
      event.preventDefault();
      void take(image(event.dataTransfer.files) ?? event.dataTransfer.files[0]);
    },
  };
}

type Upload = ReturnType<typeof usePictureFile>;

function Choose({ upload, label, variant }: { upload: Upload; label: string; variant: "solid" | "outline" }) {
  const input = useRef<HTMLInputElement>(null);
  return (
    <>
      <input ref={input} type="file" accept={PICTURE_TYPES} aria-label={label} tabIndex={-1} className="sr-only" onChange={(event) => {
        void upload.take(event.target.files?.[0]);
        event.target.value = "";
      }} />
      <Button size="sm" variant={variant} disabled={upload.busy} onClick={() => input.current?.click()}>{upload.busy ? "Adding…" : label}</Button>
    </>
  );
}

export function PictureDrop({ upload }: { upload: Upload }) {
  return (
    <div className="grid size-full place-content-center justify-items-center gap-3 p-5 text-center">
      <Choose upload={upload} label="Choose a picture" variant="solid" />
      <p className="m-0 max-w-[34ch] text-sm text-text-2">You can also paste one or drop it here. JPEG, PNG and WebP all work.</p>
      {upload.error ? <Notice tone="danger">{upload.error}</Notice> : null}
    </div>
  );
}

export function PictureFields({ of, change, selected, select, tab, upload }: Panel<Picture> & { upload: Upload }) {
  const put = (patch: Partial<Picture>, key = "") => change({ ...of, ...patch }, key);
  if (!of.data) return <p className="m-0 text-sm text-text-2">{RIGHTS}</p>;
  if (tab === "Labels") {
    const on = selected ? Number(selected.split("-")[1]) : -1;
    return (
      <>
        {of.labels.length ? null : <p className="m-0 text-sm text-text-2">Add letters or words on top of the picture, then drag them into place.</p>}
        {of.labels.map((l, i) => {
          const set = (patch: Partial<Picture["labels"][number]>, key = "") => put({ labels: swap(of.labels, i, { ...l, ...patch }) }, key);
          return (
            <div key={i} data-row={`label-${i}`} className={rowClass(on === i)}>
              <div className="flex items-end gap-1">
                <div className="min-w-0 flex-1"><TextBox label={`Label ${i + 1}`} value={l.text} onFocus={() => select(`label-${i}`)} onChange={(text) => set({ text }, `label-${i}`)} /></div>
                <Remove label={`Remove label ${l.text || i + 1}`} onClick={() => { select(null); put({ labels: drop(of.labels, i) }); }} />
              </div>
              <Switch label="Line to a spot on the picture" on={Boolean(l.target)} onChange={(line) => set({ target: line ? { x: Number(Math.min(0.95, l.x + 0.15).toFixed(3)), y: Number(Math.min(0.95, l.y + 0.15).toFixed(3)) } : undefined })} />
            </div>
          );
        })}
        <Add disabled={of.labels.length >= 12} onClick={() => {
          const i = of.labels.length;
          put({ labels: [...of.labels, { text: String.fromCharCode(65 + i), x: Number((0.2 + (i % 4) * 0.2).toFixed(3)), y: Number((0.2 + Math.floor(i / 4) * 0.25).toFixed(3)) }] });
          select(`label-${i}`);
        }}>Add a label</Add>
      </>
    );
  }
  return (
    <>
      <TextBox label="Title above the picture" max={120} placeholder="Figure 1" value={of.title} onChange={(title) => put({ title }, "title")} />
      <div className="grid gap-1">
        <TextBox label="What it shows" max={300} placeholder="A map with five towns marked" value={of.shows} onChange={(shows) => put({ shows }, "shows")} />
        <p className="m-0 text-[13px] text-text-2">Read out by screen readers. It isn’t printed.</p>
      </div>
      <TextBox label="Where it came from (printed underneath)" max={160} placeholder="Photo: M. Quinn" value={of.credit} onChange={(credit) => put({ credit }, "credit")} />
      <div className="grid gap-1.5">
        <span className="text-sm font-semibold">Size on the page</span>
        <Segmented size="sm" label="Size on the page" value={of.size} onChange={(size) => put({ size: size as Picture["size"] })} options={[...SIZES]} />
      </div>
      <Group title="Swap the picture">
        <Choose upload={upload} label="Choose a different picture" variant="outline" />
        {upload.error ? <Notice tone="danger">{upload.error}</Notice> : null}
        <p className="m-0 text-[13px] text-text-2">{RIGHTS}</p>
      </Group>
    </>
  );
}
