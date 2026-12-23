import type { PaperContent } from "@/lib/papers/types";
import type { DesignContext } from "./kit";

export function designContext(o: { content: PaperContent; levelLabel: string; subjectLabel: string; enlarged?: boolean; branding?: { schoolName?: string | null; crest?: string | null; crestOnPapers?: boolean } }): DesignContext {
  return {
    content: o.content,
    subject: `${o.levelLabel} ${o.subjectLabel}`.trim(),
    school: o.branding?.schoolName || undefined,
    crest: o.branding?.crestOnPapers !== false ? o.branding?.crest || undefined : undefined,
    large: Boolean(o.enlarged),
    k: o.enlarged ? 1.4 : 1,
  };
}
