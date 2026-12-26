"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Input } from "@/components/ui/field";
import { Panel } from "@/components/ui/panel";
import { Segmented } from "@/components/ui/segmented";
import type { Level } from "@/lib/curriculum/levels";
import { matchSubject } from "@/lib/subject-search";

type Group = {
  title: string;
  levels: Level[];
  list: { board: string; name: string; path: string }[];
};

export function SubjectDirectory({ groups }: { groups: Group[] }) {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("All");
  const search = useRef<HTMLInputElement>(null);
  useEffect(() => {
    const typed = search.current?.value;
    if (typed) setQuery(typed);
  }, []);
  const matches = groups.filter(g => filter === "All" || g.title === filter).map(g => ({
    ...g, list: g.list.filter(s => matchSubject(query, s.name, g.levels, s.board)),
  }));
  const count = matches.reduce((n, g) => n + g.list.length, 0);
  function reset() {
    setQuery("");
    setFilter("All");
    search.current?.focus();
  }
  return (
    <section aria-label="Subject guides">
      <div className="grid items-end gap-3 px-1 md:grid-cols-[minmax(0,1fr)_21rem]">
        <div>
          <label htmlFor="guide-search" className="mb-1.5 block text-sm font-semibold">Search subjects</label>
          <Input ref={search} id="guide-search" type="search" value={query} placeholder="Try maths, French or SSD"
            onChange={event => setQuery(event.target.value)} />
        </div>
        <div className="whitespace-nowrap">
          <Segmented label="Qualification" value={filter} onChange={setFilter} options={["All", ...groups.map(g => g.title)].map(label => ({ value: label, label }))} />
        </div>
      </div>
      <div className="my-3 flex min-h-9 items-center justify-between gap-3 px-1 text-sm">
        <p role="status" className="m-0 text-text-2">
          {count ? `${count} ${count === 1 ? "guide" : "guides"} with free samples` : "No matches. Try another level or a shorter name."}
        </p>
        {query || filter !== "All" ? (
          <button type="button" className="min-h-9 shrink-0 font-semibold text-ink underline underline-offset-4" onClick={reset}>Clear filters</button>
        ) : null}
      </div>
      {matches.map(g => g.list.length ? (
        <Panel key={g.title} className="mb-6 max-sm:p-5">
          <h2 className="m-0 text-[21px] font-[680]">{g.title}</h2>
          <ul className="mt-3 mb-0 grid list-none gap-x-6 p-0 sm:grid-cols-2 lg:grid-cols-3">
            {g.list.map(s => (
              <li key={s.path} className="border-t border-line">
                <Link href={s.path} prefetch={false} className="flex min-h-11 items-center justify-between gap-3 py-2 text-ink-hover no-underline hover:underline">
                  <span>{s.name}<span className="sr-only"> {g.title}</span></span>
                  <span aria-hidden="true" className="text-lg text-ink">→</span>
                </Link>
              </li>
            ))}
          </ul>
        </Panel>
      ) : null)}
    </section>
  );
}
