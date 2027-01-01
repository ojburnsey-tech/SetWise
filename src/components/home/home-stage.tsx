"use client";

import Link from "next/link";
import { attempt } from "@/lib/trouble";
import { useCallback, useEffect, useLayoutEffect, useOptimistic, useRef, useState, useTransition } from "react";
import { toggleTopic } from "@/app/actions/classes";
import { mixColour } from "@/lib/class-colours";
import { dragScroll } from "@/lib/motion";
import { PaperDesk } from "@/components/papers/desk/desk";
import type { GridPaper } from "@/lib/papers/types";
import { PaperRail } from "./paper-rail";
import { TopicsDrawer, type DrawerUnit } from "./topics-drawer";

export type HomeSection = {
  id: string;
  classId: string | null;
  tab: string;
  name: string;
  lead: string | null;
  detail: string;
  colour: string;
  units: DrawerUnit[];
  taught: string[];
  papers: GridPaper[];
  more: boolean;
};

const LAST = "sw-last-class";
const chip = "sw-press inline-flex h-10 items-center rounded-full bg-white/14 px-4 text-sm font-semibold whitespace-nowrap text-white no-underline hover:bg-white/24";

export function HomeStage({ sections, start, credits, newYear, firstRun }: { sections: HomeSection[]; start: string | null; credits: number; newYear: boolean; firstRun: boolean }) {
  const pager = useRef<HTMLDivElement>(null);
  const tabs = useRef<HTMLDivElement>(null);
  const back = useRef<HTMLDivElement>(null);
  const pill = useRef<HTMLSpanElement>(null);
  const scroller = useRef<ReturnType<typeof dragScroll> | null>(null);
  const [index, setIndex] = useState(() => Math.max(0, sections.findIndex((s) => s.id === start)));
  const [, begin] = useTransition();
  const [taught, change] = useOptimistic(
    Object.fromEntries(sections.map((s) => [s.id, s.taught])) as Record<string, string[]>,
    (all, c: { id: string; topic: string; on: boolean }) => ({ ...all, [c.id]: c.on ? [...all[c.id], c.topic] : all[c.id].filter((t) => t !== c.topic) }),
  );
  const current = sections[Math.min(index, sections.length - 1)];
  const colours = sections.map((s) => s.colour).join(" ");

  const paint = useCallback(() => {
    const el = pager.current;
    if (!el || !el.clientWidth) return;
    const list = colours.split(" ");
    const f = Math.max(0, Math.min(list.length - 1, el.scrollLeft / el.clientWidth));
    const a = Math.floor(f);
    const b = Math.min(a + 1, list.length - 1);
    const colour = mixColour(list[a], list[b], f - a);
    back.current?.style.setProperty("background-color", colour);
    const names = tabs.current?.querySelectorAll<HTMLElement>('[role="tab"]');
    const from = names?.[a];
    const to = names?.[b];
    if (from && to && pill.current) {
      pill.current.style.width = `${from.offsetWidth + (to.offsetWidth - from.offsetWidth) * (f - a)}px`;
      pill.current.style.transform = `translate3d(${from.offsetLeft + (to.offsetLeft - from.offsetLeft) * (f - a)}px, 0, 0)`;
      names.forEach((n, i) => (n.style.color = Math.abs(i - f) < 0.5 ? colour : "#fff"));
    }
    Array.from(el.children).forEach((node, i) => {
      const off = i - f;
      const title = node.firstElementChild as HTMLElement;
      if (Math.abs(off) >= 1) return;
      title.style.transform = off ? `translate3d(${-off * el.clientWidth * 0.4}px, 0, 0)` : "";
      title.style.opacity = String(Math.max(0, 1 - Math.abs(off) * 2.2));
    });
    const near = Math.round(f);
    setIndex(near);
  }, [colours]);

  useLayoutEffect(() => {
    const el = pager.current;
    if (!el) return;
    let wanted = start;
    try {
      wanted ??= sessionStorage.getItem(LAST);
    } catch {}
    const i = Array.from(el.children).findIndex((n) => (n as HTMLElement).dataset.id === wanted);
    if (i >= 0) el.scrollLeft = i * el.clientWidth;
    paint();
  }, [start, paint]);

  useEffect(() => {
    const el = pager.current;
    if (!el) return;
    let frame = 0;
    let width = el.clientWidth;
    const ask = () => {
      frame ||= requestAnimationFrame(() => {
        frame = 0;
        paint();
      });
    };
    const drag = dragScroll(el, (x) => {
      const here = Math.round(el.scrollLeft / el.clientWidth);
      const next = Math.max(here - 1, Math.min(here + 1, Math.round(x / el.clientWidth)));
      return Math.max(0, Math.min(el.children.length - 1, next)) * el.clientWidth;
    });
    scroller.current = drag;
    const fit = new ResizeObserver(() => {
      if (!el.clientWidth || el.clientWidth === width) return;
      const at = Math.round(el.scrollLeft / width);
      width = el.clientWidth;
      el.scrollLeft = at * width;
      ask();
    });
    fit.observe(el);
    el.addEventListener("scroll", ask, { passive: true });
    return () => {
      if (frame) cancelAnimationFrame(frame);
      fit.disconnect();
      drag.destroy();
      el.removeEventListener("scroll", ask);
    };
  }, [paint]);

  useEffect(() => {
    try {
      sessionStorage.setItem(LAST, current.id);
    } catch {}
    const box = tabs.current;
    const tab = box?.querySelectorAll<HTMLElement>('[role="tab"]')[index];
    if (box && tab) box.scrollTo({ left: tab.offsetLeft - (box.clientWidth - tab.offsetWidth) / 2 });
  }, [current.id, index]);

  const lift = useCallback((amount: number) => {
    const el = back.current;
    if (!el) return;
    el.style.transform = amount ? `translate3d(0, ${14 * amount}px, 0) scale(${1 - 0.05 * amount})` : "";
    el.style.borderRadius = `${26 * amount}px`;
    el.style.opacity = String(1 - 0.3 * amount);
  }, []);

  function go(i: number) {
    const el = pager.current;
    if (el) scroller.current?.go(i * el.clientWidth);
  }

  return (
    <PaperDesk>
    <div className="home-stage relative select-none">
      <h1 className="sr-only">Your classes</h1>
      <div ref={back} className="absolute inset-x-0 -top-16 bottom-0 overflow-hidden pt-16 text-white" style={{ backgroundColor: current.colour }}>
        <div className="on-colour flex justify-center px-4 pt-1">
          <div className="flex max-w-full items-center rounded-full bg-black/20 p-1">
            <div
              ref={tabs}
              role="tablist"
              aria-label="Classes"
              className="no-bar relative flex min-w-0 overflow-x-auto"
              onKeyDown={(e) => {
                const by = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
                if (!by) return;
                e.preventDefault();
                const next = (index + by + sections.length) % sections.length;
                tabs.current?.querySelectorAll<HTMLElement>('[role="tab"]')[next]?.focus({ preventScroll: true });
                go(next);
              }}
            >
              <span ref={pill} aria-hidden="true" className="absolute inset-y-0 left-0 rounded-full bg-white" />
              {sections.map((s, i) => (
                <button
                  key={s.id}
                  type="button"
                  role="tab"
                  id={`tab-${s.id}`}
                  aria-controls={`class-${s.id}`}
                  aria-selected={i === index}
                  tabIndex={i === index ? 0 : -1}
                  onClick={() => go(i)}
                  className="relative h-9 max-w-44 min-w-16 shrink-0 truncate rounded-full px-4 text-[15px] font-semibold outline-offset-[-3px]"
                  style={{ color: i === index ? s.colour : "#fff" }}
                >
                  {s.tab}
                </button>
              ))}
            </div>
            <Link href="/classes/new" aria-label="Add a class" className="flex size-9 shrink-0 items-center justify-center rounded-full text-white hover:bg-white/16">
              <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
                <path d="M8 2.5v11M2.5 8h11" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
              </svg>
            </Link>
          </div>
        </div>
        <div ref={pager} className="no-bar relative flex snap-x snap-mandatory overflow-x-auto overflow-y-hidden">
          {sections.map((s, i) => (
            <section key={s.id} id={`class-${s.id}`} data-id={s.id} role="tabpanel" aria-labelledby={`tab-${s.id}`} inert={i !== index} className="w-full shrink-0 snap-center snap-always">
              <div className="on-colour flex flex-wrap items-end justify-between gap-x-6 gap-y-3 px-(--edge) pt-5 pb-1 sm:pt-7">
                <div className="min-w-0">
                  <h2 className="tracking-display m-0 text-[32px] leading-[1.08] font-[720] sm:text-[44px]">{s.name}</h2>
                  <p className="m-0 mt-1.5 text-[16px] text-white/90 sm:text-[17px]">
                    {s.lead ? <strong className="font-semibold text-white">{s.lead}</strong> : null}
                    {s.lead && s.detail ? ", " : ""}
                    {s.detail}
                  </p>
                </div>
                <div className="no-bar flex max-w-full gap-2 overflow-x-auto">
                  {newYear && s.classId ? <Link href="/classes/new-year" className={chip}>Set up the new year</Link> : null}
                  {firstRun ? <Link href="/classes/new" className={chip}>Add a class</Link> : null}
                  <Link href="/library/starter" className={chip}>10-minute quiz</Link>
                  {s.classId ? <Link href={`/classes/${s.classId}`} className={chip}>Class details</Link> : null}
                  <Link href="/plans" className={`${chip} md:hidden`}>{credits} credits left</Link>
                  <Link href="/phone" className={`${chip} browser-only md:hidden`}>Add to home screen</Link>
                </div>
              </div>
              <PaperRail
                papers={s.papers}
                colour={s.colour}
                createHref={s.classId ? `/papers/new?class=${s.classId}` : "/papers/new"}
                createLabel={s.classId ? `New paper for ${s.name}` : "New paper"}
                moreHref={s.more ? (s.classId ? `/library?class=${s.classId}` : "/library") : null}
              />
            </section>
          ))}
        </div>
      </div>
      {current.classId ? (
        <div className="pointer-events-none absolute inset-0 z-20 overflow-clip">
        <TopicsDrawer
          colour={current.colour}
          units={current.units}
          taught={taught[current.id]}
          onLift={lift}
          onToggle={(topic, on) =>
            begin(async () => {
              change({ id: current.id, topic, on });
              await attempt(() => toggleTopic(current.classId!, topic, on));
            })
          }
        />
        </div>
      ) : null}
    </div>
    </PaperDesk>
  );
}
