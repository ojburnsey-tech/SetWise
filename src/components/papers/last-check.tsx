"use client";

import { useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import type { Finding } from "@/lib/papers/last-check";

const tick = <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true"><path d="M2.5 7.5l3 3 6-7" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>;

export function CheckPill({ findings, open }: { findings: Finding[]; open: (from: HTMLElement) => void }) {
  const musts = findings.filter((finding) => finding.must).length;
  return (
    <button type="button" onClick={(event) => open(event.currentTarget)} aria-haspopup="dialog"
      className={`sw-press inline-flex h-9 items-center gap-1.5 rounded-full px-3 text-sm font-semibold ${findings.length ? (musts ? "bg-danger-bg text-danger-ink" : "bg-warn-bg text-warn-ink") : "bg-ok-bg text-ok-ink"}`}>
      {findings.length ? `${findings.length} ${findings.length === 1 ? "thing" : "things"} to check` : <>{tick} Ready to print</>}
    </button>
  );
}

export function LastCheck({ findings, printing, go, trust, remake, print, close }: {
  findings: Finding[];
  printing: boolean;
  go: (finding: Finding) => void;
  trust: (number: number) => void;
  remake: (number: number) => void;
  print: () => void;
  close: () => void;
}) {
  const box = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = box.current!;
    dialog.showModal();
    return () => dialog.close();
  }, []);
  return (
    <dialog ref={box} aria-labelledby="check-heading" onCancel={(event) => { event.preventDefault(); close(); }} onClick={(event) => { if (event.target === event.currentTarget) close(); }}
      className="sw-dialog m-auto max-h-[86dvh] w-[min(94vw,520px)] overflow-hidden rounded-[24px] border-0 bg-white p-0 text-text shadow-[0_20px_70px_rgb(20_30_60/0.3)] backdrop:bg-[rgb(21_23_28/0.3)] open:flex open:flex-col">
      <div className="flex items-start justify-between gap-3 px-5 pt-5 pb-3">
        <div>
          <h2 id="check-heading" className="m-0 text-xl font-semibold">{findings.length ? "Before you print" : "Ready to print"}</h2>
          <p className="m-0 mt-0.5 text-sm text-text-2" role="status">
            {findings.length ? `${findings.length} ${findings.length === 1 ? "thing is" : "things are"} worth a look. Everything else matches.` : "The marks add up, every part has a mark scheme, and nothing is missing or repeated."}
          </p>
        </div>
        <Button size="sm" variant="ghost" onClick={close}>Done</Button>
      </div>
      {findings.length ? (
        <ul className="m-0 grid min-h-0 list-none gap-2 overflow-y-auto overscroll-contain px-5 py-1">
          {findings.map((finding) => (
            <li key={finding.id} className="sw-gone grid gap-2 rounded-2xl bg-[rgb(21_23_28/0.04)] p-3.5">
              <div className="flex items-start gap-2.5">
                <span aria-hidden="true" className={`mt-1.5 size-2 shrink-0 rounded-full ${finding.must ? "bg-danger" : "bg-[#d18a00]"}`} />
                <p className="m-0 min-w-0 flex-1 text-[15px]"><b className="font-[650]">{finding.where}</b><br />{finding.text}</p>
                <Button size="sm" variant="quiet" className="shrink-0" onClick={() => go(finding)} aria-label={`Show ${finding.where}`}>Show</Button>
              </div>
              {finding.answer && finding.number ? (
                <div className="flex flex-wrap gap-2 pl-4.5">
                  <Button size="sm" variant="outline" onClick={() => trust(finding.number!)}>The answer is right</Button>
                  <Button size="sm" variant="ghost" onClick={() => remake(finding.number!)}>Remake for free</Button>
                </div>
              ) : null}
            </li>
          ))}
        </ul>
      ) : null}
      {printing || !findings.length ? (
        <div className="flex gap-2 px-5 pt-3 pb-5">
          <Button size="lg" className="flex-1" onClick={print}>{findings.length ? "Print anyway" : "Print"}</Button>
        </div>
      ) : <div className="h-5 shrink-0" />}
    </dialog>
  );
}
