"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { PDFDocumentProxy, PDFWorker } from "pdfjs-dist";
import { readFill } from "@/lib/papers/page-fill";

export type PageSize = { width: number; height: number };
export type PdfPages = { url: string; doc: PDFDocumentProxy; sizes: PageSize[]; filled: number[] };

const KEPT = 4;
const TROUBLE = "The pages couldn't be loaded. Check your connection and try again.";

class PreviewError extends Error {}

let reader: Promise<{ pdfjs: typeof import("pdfjs-dist"); worker: PDFWorker }> | null = null;

function loadReader() {
  reader ??= import("pdfjs-dist/legacy/build/pdf.mjs").then((pdfjs) => {
    pdfjs.GlobalWorkerOptions.workerSrc = new URL("pdfjs-dist/legacy/build/pdf.worker.min.mjs", import.meta.url).toString();
    return { pdfjs, worker: new pdfjs.PDFWorker() };
  }).catch((error) => {
    reader = null;
    throw error;
  });
  return reader;
}

async function openPdf(url: string, signal: AbortSignal): Promise<PdfPages> {
  const [{ pdfjs, worker }, response] = await Promise.all([loadReader(), fetch(url, { signal })]);
  if (response.status === 401) throw new PreviewError("You've been signed out. Sign in again in another tab, then try again here.");
  if (response.status === 404) throw new PreviewError("This paper isn't available any more. Go back to All papers.");
  if (!response.ok) throw new PreviewError("The pages couldn't be made this time. Try again in a moment.");
  const data = new Uint8Array(await response.arrayBuffer());
  signal.throwIfAborted();
  const doc = await pdfjs.getDocument({ data, worker, standardFontDataUrl: "/pdf-fonts/", useSystemFonts: false, useWasm: false }).promise;
  const sizes = await Promise.all(Array.from({ length: doc.numPages }, async (_, index) => {
    const { width, height } = (await doc.getPage(index + 1)).getViewport({ scale: 1 });
    return { width, height };
  }));
  if (signal.aborted) {
    void doc.loadingTask.destroy();
    signal.throwIfAborted();
  }
  return { url, doc, sizes, filled: readFill(response.headers.get("x-page-fill")) };
}

export function usePdf(url: string) {
  const opened = useRef(new Map<string, PdfPages>());
  const [pages, setPages] = useState<PdfPages | null>(null);
  const [failure, setFailure] = useState<{ attempt: string; message: string } | null>(null);
  const [tries, setTries] = useState(0);
  const attempt = `${tries}:${url}`;

  useEffect(() => {
    const control = new AbortController();
    const kept = opened.current;
    const ready = kept.get(url);
    (ready ? Promise.resolve(ready) : openPdf(url, control.signal)).then((next) => {
      if (control.signal.aborted) return;
      kept.delete(url);
      kept.set(url, next);
      setPages(next);
      for (const [key, old] of kept) {
        if (kept.size <= KEPT) break;
        kept.delete(key);
        void old.doc.loadingTask.destroy();
      }
    }).catch((error) => {
      if (control.signal.aborted) return;
      setFailure({ attempt, message: error instanceof PreviewError ? error.message : TROUBLE });
    });
    return () => control.abort();
  }, [url, attempt]);

  useEffect(() => {
    const kept = opened.current;
    return () => {
      for (const { doc } of kept.values()) void doc.loadingTask.destroy();
      kept.clear();
    };
  }, []);

  const problem = failure?.attempt === attempt && pages?.url !== url ? failure.message : null;
  const retry = useCallback(() => setTries((n) => n + 1), []);
  return { pages, problem, busy: !problem && pages?.url !== url, retry };
}
