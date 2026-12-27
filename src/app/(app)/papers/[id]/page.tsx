import { getSubject, getUnit } from "@/lib/curriculum";
import { unitCode } from "@/lib/curriculum/levels";
import type { Metadata } from "next";
import { ButtonLink } from "@/components/ui/button";
import { Notice } from "@/components/ui/field";
import { Panel } from "@/components/ui/panel";
import { GenerationProgress } from "@/components/papers/progress";
import { PaperBar } from "@/components/papers/paper-bar";
import { Review } from "@/components/papers/review";
import { classColours, NO_CLASS_COLOUR, shortClassName } from "@/lib/class-colours";
import { getBranding, getPaperFor, listClasses } from "@/lib/queries";
import { KIND_LABEL } from "@/lib/papers/types";
import { digest } from "@/lib/studio/papers";
import { editorVersion } from "@/lib/studio/revise";
import { requireTeacher } from "@/lib/session";

export const maxDuration = 300;
export const metadata: Metadata = { title: "Paper" };

export default async function PaperPage({ params }: { params: Promise<{ id: string }> }) {
  const { user, dept } = await requireTeacher();
  const { id } = await params;
  const { paper: p, owner } = await getPaperFor(id, user.id, dept?.org.id);
  const r = p.request;
  const levelLabel = [r.level, getSubject(r.subject)?.name].filter(Boolean).join(" ");

  const mine = owner ? await listClasses(user.id) : [];
  const from = mine.find((c) => c.id === p.classId);
  const back = from ? `/dashboard?class=${from.id}` : "/library";
  const backLabel = from ? shortClassName(from.name) : "All papers";
  const title = p.variant === "A" ? p.title : `${p.title}, version ${p.variant}`;
  const detail = [KIND_LABEL[r.kind], from?.name ?? r.className, unitCode(r.unit)].filter(Boolean).join(" · ");

  if (p.status === "queued" || p.status === "generating") {
    return (
      <>
        <PaperBar settled back={back} backLabel={backLabel} title={title} detail={detail} />
        <div className="px-3 pt-6 pb-32 sm:px-6 md:pb-16">
          <GenerationProgress id={p.id} title={p.title} levelLabel={levelLabel} initial={{ status: p.status, progress: p.progress ?? null, draft: p.progress?.draft, error: p.error }} />
        </div>
      </>
    );
  }

  if (p.status === "failed" || !p.content) {
    return (
      <>
      <PaperBar settled back={back} backLabel={backLabel} title={title} detail={detail} />
      <Panel className="mx-3 mt-8 flex max-w-[560px] flex-col gap-3 bg-white! p-8 sm:mx-auto">
        <p className="m-0 text-[13px] font-semibold text-text-3">Didn't finish</p>
        <h2 className="m-0 text-[26px] font-[680] tracking-[-0.025em]">This paper couldn't be written</h2>
        <p className="m-0 text-text-2">{p.error ?? "Something went wrong. Your credits have been returned."}</p>
        <div className="flex gap-2">
          <ButtonLink href={p.parentId ? `/papers/${p.sourceContent ? p.id : p.parentId}/version-b` : `/papers/new?like=${p.id}`}>Try again</ButtonLink>
          <ButtonLink href="/dashboard" variant="ghost">
            Back to classes
          </ButtonLink>
        </div>
      </Panel>
      </>
    );
  }

  const branding = await getBranding(p.userId, p.organizationId);
  const at = `/papers/${p.id}`;
  const menu = owner
    ? [
        [
          { href: `${at}/share`, label: "Share", phone: true },
          { href: `${at}/board`, label: "Show on the board" },
          { href: `${at}/mark-scheme`, label: "Full mark scheme" },
          { href: `${at}/results`, label: "What did they find hard?" },
          { href: `${at}/version-b`, label: "Make a Version B" },
          { href: `${at}/tools`, label: "Save several questions" },
        ],
        [
          { href: `${at}/history`, label: "Version history" },
          { href: `${at}/settings`, label: "Rename or delete" },
        ],
      ]
    : [[{ href: `${at}/board`, label: "Show on the board" }]];
  return (
    <Review
      id={p.id}
      version={editorVersion(p)}
      contentVersion={digest(p.content)}
      topics={owner ? getUnit(r.subject, r.unit)?.topics ?? r.topics : []}
      defaultTopic={r.topics[0]}
      content={{ ...p.content, title: p.title }}
      kind={r.kind}
      levelLabel={levelLabel}
      branding={branding}
      canEdit={owner}
      bar={{ back, backLabel, title, detail }}
      colour={(from && classColours(mine).get(from.id)) ?? NO_CLASS_COLOUR}
      menu={menu}
      notice={
        p.demo ? (
          <div className="mx-auto mb-5 max-w-[760px]">
            <Notice>This is a sample paper, so you can see how everything works. New papers will be written for you once the paper writer is switched on.</Notice>
          </div>
        ) : null
      }
    />
  );
}
