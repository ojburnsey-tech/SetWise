import type { ReactNode } from "react";
import { PageHead } from "@/components/app/page-head";
import { unitCode } from "@/lib/curriculum/levels";
import { KIND_LABEL, type PaperRequest } from "@/lib/papers/types";
import { PaperBar } from "./paper-bar";

type Props = {
  paper: { id: string; title: string; variant: string; request: PaperRequest };
  title: string;
  lede?: ReactNode;
  actions?: ReactNode;
  bar?: ReactNode;
  width?: string;
  className?: string;
  children: ReactNode;
};

export function PaperScreen({ paper, title, lede, actions, bar, width = "max-w-[720px]", className = "", children }: Props) {
  const name = paper.variant === "A" ? paper.title : `${paper.title}, version ${paper.variant}`;
  return (
    <>
      <PaperBar settled nameAs="p" back={`/papers/${paper.id}`} backLabel="Paper" title={name}
        detail={[KIND_LABEL[paper.request.kind], unitCode(paper.request.unit)].filter(Boolean).join(" · ")}>
        {bar}
      </PaperBar>
      <div className={`mx-auto w-full px-3 pt-8 pb-28 sm:px-6 md:pb-16 print:max-w-none print:p-0 ${width} ${className}`}>
        <div className="print:hidden">
          <PageHead title={title} kicker={<span className="md:hidden">{name}</span>} lede={lede} actions={actions} />
        </div>
        {children}
      </div>
    </>
  );
}
