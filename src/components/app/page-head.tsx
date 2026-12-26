import Link from "next/link";
import type { ReactNode } from "react";

type Props = {
  title: string;
  lede?: ReactNode;
  kicker?: ReactNode;
  back?: { href: string; label: string };
  actions?: ReactNode;
};

export function BackLink({ href, label }: { href: string; label: string }) {
  return (
    <Link href={href} className="sw-press inline-flex h-9 max-w-full items-center gap-1.5 rounded-full bg-[rgb(21_23_28/0.07)] pr-4 pl-3 text-sm font-semibold text-text no-underline hover:bg-[rgb(21_23_28/0.11)]">
      <svg width="8" height="14" viewBox="0 0 8 14" fill="none" aria-hidden="true" className="shrink-0">
        <path d="M6.5 1.5L1.5 7l5 5.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <span className="sr-only">Back to </span>
      <span className="truncate">{label}</span>
    </Link>
  );
}

export function PageHead({ title, lede, kicker, back, actions }: Props) {
  return (
    <header className="mb-6 px-1">
      {back ? <div className="mb-4"><BackLink {...back} /></div> : null}
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-4">
        <div className="min-w-0 max-w-3xl">
          {kicker ? <p className="m-0 mb-1 text-sm font-semibold text-text-2">{kicker}</p> : null}
          <h1 className="tracking-display m-0 text-[34px] leading-[1.1] font-[720] sm:text-[44px]">{title}</h1>
          {lede ? <p className="m-0 mt-2 max-w-2xl text-[17px] text-text-2">{lede}</p> : null}
        </div>
        {actions ? <div className="flex max-w-full flex-wrap gap-2">{actions}</div> : null}
      </div>
    </header>
  );
}
