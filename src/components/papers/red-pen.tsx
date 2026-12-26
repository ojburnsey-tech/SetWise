import type { ReactNode } from "react";
import type { MarkPoint } from "@/lib/papers/types";
import { Listings } from "./paper-view";

export function RedPen({ point, wait, children }: { point: MarkPoint | undefined; wait: number; children: ReactNode }) {
  return (
    <div className="grid">
      <div aria-hidden="true" className={`[grid-area:1/1] ${point ? "opacity-30" : ""}`}>{children}</div>
      {point ? (
        <div className="red-pen [grid-area:1/1] text-[14px] leading-[26px]" style={{ ["--wait" as string]: `${wait}ms` }}>
          {point.guidance.map((g, i) => (
            <p key={i} className="m-0 whitespace-pre-line">{g}</p>
          ))}
          {point.levels?.map((l) => (
            <p key={l.level} className="m-0">
              <b>{/^level/i.test(l.level) ? l.level : `Level ${l.level}`} ({l.marks}).</b> {l.descriptor}
            </p>
          ))}
          <Listings of={point.listings} />
        </div>
      ) : null}
    </div>
  );
}
