import type { ComponentProps, ReactNode } from "react";

export const inputClass =
  "h-11 w-full rounded-xl border-0 bg-white/85 px-3.5 text-[15px] text-text shadow-[inset_0_0_0_1px_rgb(21_23_28/0.14)] outline-none placeholder:text-muted focus:shadow-[inset_0_0_0_2px_var(--color-ink)]";

export function Field({ label, hint, children, htmlFor }: { label: string; hint?: string; children: ReactNode; htmlFor?: string }) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={htmlFor} className="text-sm font-semibold">
        {label} {hint ? <span className="font-normal text-text-3">{hint}</span> : null}
      </label>
      {children}
    </div>
  );
}

export function Input(props: ComponentProps<"input">) {
  return <input {...props} className={`${inputClass} ${props.className ?? ""}`} />;
}

export function Textarea(props: ComponentProps<"textarea">) {
  return <textarea {...props} className={`${inputClass} h-auto py-2.5 ${props.className ?? ""}`} />;
}

export function Check({ label, ...props }: ComponentProps<"input"> & { label: ReactNode }) {
  return (
    <label className="flex cursor-pointer items-start gap-2.5">
      <input type="checkbox" {...props} className="mt-0.5 size-[18px] shrink-0 accent-[var(--color-ink)]" />
      <span>{label}</span>
    </label>
  );
}

export function Notice({ tone = "warn", children }: { tone?: "warn" | "info" | "danger"; children: ReactNode }) {
  const t = tone === "warn" ? "bg-warn-bg text-warn-ink" : tone === "danger" ? "bg-[#FDECEA] text-danger-ink" : "bg-ink-soft text-ink-hover";
  return <div role={tone === "info" ? "status" : "alert"} className={`rounded-2xl px-4 py-3 text-sm ${t}`}>{children}</div>;
}
