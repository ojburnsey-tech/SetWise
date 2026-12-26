import Link from "next/link";

export function LogoMark({ size = 24 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 26 26" fill="none" aria-hidden="true">
      <path d="M6 3.5h10l4.5 4.5v14.5H6z" stroke="#23439A" strokeWidth="1.8" strokeLinejoin="round" />
      <path d="M9.5 13.5l2.2 2.2 4.6-4.6" stroke="#23439A" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function Logo({ href = "/" }: { href?: string }) {
  return (
    <Link href={href} className="flex items-center gap-2 text-text no-underline" aria-label="Set &amp; Mark home">
      <LogoMark />
      <span className="whitespace-nowrap text-[18px] font-[650] tracking-[-0.02em]">Set &amp; Mark</span>
    </Link>
  );
}
