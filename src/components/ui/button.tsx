import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";

type Variant = "solid" | "quiet" | "outline" | "danger" | "ghost";
type Size = "sm" | "md" | "lg";

const base =
  "sw-press inline-flex items-center justify-center gap-2 font-semibold whitespace-nowrap no-underline disabled:cursor-not-allowed disabled:opacity-50 aria-disabled:cursor-not-allowed aria-disabled:opacity-50";

const variants: Record<Variant, string> = {
  solid: "bg-ink text-white hover:bg-ink-hover",
  quiet: "bg-ink-soft text-ink-hover hover:bg-[rgb(35_67_154/0.13)]",
  outline: "sw-outline bg-white/70 text-ink-hover shadow-[inset_0_0_0_1px_rgb(35_67_154/0.28)] hover:bg-white",
  danger: "bg-danger text-white hover:bg-danger-ink",
  ghost: "bg-transparent text-ink-hover hover:bg-ink-soft",
};

const sizes: Record<Size, string> = {
  sm: "h-9 rounded-(--button,11px) px-3.5 text-sm",
  md: "h-11 rounded-(--button,13px) px-4.5 text-[15px]",
  lg: "h-12 rounded-(--button,15px) px-6 text-base",
};

export function buttonClass(variant: Variant = "solid", size: Size = "md", extra = "") {
  return `${base} ${variants[variant]} ${sizes[size]} ${extra}`;
}

export function Button({
  variant = "solid",
  size = "md",
  className = "",
  ...props
}: ComponentProps<"button"> & { variant?: Variant; size?: Size }) {
  return <button type="button" className={buttonClass(variant, size, className)} {...props} />;
}

export function ButtonLink({
  variant = "solid",
  size = "md",
  className = "",
  href,
  children,
  ...props
}: Omit<ComponentProps<typeof Link>, "className"> & { variant?: Variant; size?: Size; className?: string; children: ReactNode }) {
  return (
    <Link href={href} className={buttonClass(variant, size, className)} {...props}>
      {children}
    </Link>
  );
}
