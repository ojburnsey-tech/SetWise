"use client";

import { useEffect, useRef } from "react";
import type { RenderTask } from "pdfjs-dist";
import type { PdfPages } from "./use-pdf";

export function PdfPage({ pages, index, label }: { pages: PdfPages; index: number; label: string }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const size = pages.sizes[index];
  useEffect(() => {
    const target = canvas.current;
    if (!target) return;
    let stopped = false;
    let near = false;
    let drawn = 0;
    let task: RenderTask | null = null;
    let frame = 0;

    async function draw() {
      if (stopped || !near || !target) return;
      const width = Math.round(target.clientWidth * Math.min(2, window.devicePixelRatio || 1));
      if (!width || width === drawn) return;
      drawn = width;
      task?.cancel();
      const sheet = document.createElement("canvas");
      try {
        const page = await pages.doc.getPage(index + 1);
        if (stopped || drawn !== width) return;
        const viewport = page.getViewport({ scale: width / size.width });
        sheet.width = width;
        sheet.height = Math.round(viewport.height);
        task = page.render({ canvas: sheet, viewport });
        await task.promise;
        if (stopped || !near || drawn !== width) return;
        target.width = sheet.width;
        target.height = sheet.height;
        target.getContext("2d")?.drawImage(sheet, 0, 0);
        target.dataset.drawn = pages.url;
      } catch {
        if (drawn === width) drawn = 0;
      } finally {
        sheet.width = 0;
      }
    }

    const ask = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => void draw());
    };
    const watcher = new IntersectionObserver(([entry]) => {
      near = entry.isIntersecting;
      if (near) return ask();
      task?.cancel();
      drawn = 0;
      target.width = 0;
      delete target.dataset.drawn;
    }, { rootMargin: "1200px 0px" });
    const sizer = new ResizeObserver(ask);
    watcher.observe(target);
    sizer.observe(target);
    return () => {
      stopped = true;
      cancelAnimationFrame(frame);
      task?.cancel();
      watcher.disconnect();
      sizer.disconnect();
    };
  }, [pages, index, size.width]);

  return (
    <canvas ref={canvas} role="img" aria-label={label} style={{ aspectRatio: `${size.width} / ${size.height}` }}
      className="block w-full bg-white shadow-[0_1px_2px_rgb(20_30_60/0.08),0_12px_32px_rgb(20_30_60/0.1)]" />
  );
}
