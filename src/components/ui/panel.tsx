import type { ComponentProps, ElementType } from "react";

export function Panel<T extends ElementType = "section">({
  as,
  className = "",
  ...props
}: { as?: T; className?: string } & Omit<ComponentProps<T>, "as" | "className">) {
  const Tag = (as ?? "section") as ElementType;
  return <Tag data-glass className={`rounded-[24px] p-6 ${className}`} {...props} />;
}

export function PageTitle({ kicker, title, lede }: { kicker?: string; title: string; lede?: string }) {
  return (
    <header className="mb-6 px-1">
      {kicker ? <p className="text-sm font-semibold text-ink">{kicker}</p> : null}
      <h1 className="tracking-display mt-1 text-[34px] leading-[1.1] font-[680] sm:text-[38px]">{title}</h1>
      {lede ? <p className="mt-2 max-w-2xl text-[17px] text-text-3">{lede}</p> : null}
    </header>
  );
}

export function Meter({ value, max, label, tone = "ink" }: { value: number; max: number; label: string; tone?: "ink" | "danger" }) {
  const pct = max > 0 ? Math.min(100, Math.round((value / max) * 100)) : 0;
  return (
    <div role="meter" aria-label={label} aria-valuenow={value} aria-valuemin={0} aria-valuemax={max} className="h-2 overflow-hidden rounded-full bg-[rgb(35_67_154/0.12)]">
      <div className={`h-2 rounded-full ${tone === "danger" ? "bg-danger" : "bg-ink"}`} style={{ width: `${pct}%` }} />
    </div>
  );
}

export function Pill({ children, tone = "ink" }: { children: React.ReactNode; tone?: "ink" | "warn" | "grey" }) {
  const t = tone === "warn" ? "bg-warn-bg text-warn-ink" : tone === "grey" ? "bg-[rgb(21_23_28/0.06)] text-text-2" : "bg-ink-soft text-ink-hover";
  return <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${t}`}>{children}</span>;
}
