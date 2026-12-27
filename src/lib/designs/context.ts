import type { PaperContent } from "@/lib/papers/types";
import type { DesignContext } from "./kit";

export function designContext(o: { content: PaperContent; levelLabel: string; subjectLabel: string; enlarged?: boolean; branding?: { schoolName?: string | null; crest?: string | null; crestOnPapers?: boolean } }): DesignContext {
  const k = o.enlarged ? 1.4 : 1;
  return {
    content: { ...o.content, questions: o.content.questions.map((q) => ({ ...q, scale: k })) },
    subject: `${o.levelLabel} ${o.subjectLabel}`.trim(),
    school: o.branding?.schoolName || undefined,
    crest: o.branding?.crestOnPapers !== false ? o.branding?.crest || undefined : undefined,
    large: Boolean(o.enlarged),
    k,
    apart: !o.content.fit,
  };
}
