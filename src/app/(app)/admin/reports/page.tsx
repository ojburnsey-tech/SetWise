import type { Metadata } from "next";
import { PageHead } from "@/components/app/page-head";
import { About, Back, PaperPreview, SchemePreview } from "@/components/network/parts";
import { AppealDecisionForm, DecisionForm } from "@/components/network/forms";
import { Notice } from "@/components/ui/field";
import { Panel, Pill } from "@/components/ui/panel";
import { payloadContent } from "@/lib/network/types";
import { reportQueue } from "@/lib/network/reports";
import { requireAdmin } from "@/lib/session";

export const metadata: Metadata = { title: "Reports about teachers" };

const when = (date: Date) => date.toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short", timeZone: "Europe/London" });

export default async function Reports() {
  await requireAdmin();
  const rows = await reportQueue();
  return (
    <div className="max-w-3xl">
      <Back href="/admin">Admin</Back>
      <PageHead title="Reports about teachers" lede="Oldest first. Deal with anything about a child or a threat straight away." />
      <div className="mb-5"><Notice>If you find child sexual abuse material, don&apos;t copy, download or send it to anyone. Follow docs/legal/safety.md, which covers the police and the National Crime Agency.</Notice></div>
      {rows.length ? rows.map(({ report, pausedAt }) => {
        const { profile, payload, title } = report.evidence;
        const appeal = report.state === "upheld";
        return (
          <Panel key={report.id} className="mb-5 flex flex-col gap-4">
            <div>
              <h2 className="m-0 text-[19px] font-[650]">{report.reason} {appeal ? <Pill tone="warn">Appeal</Pill> : null} {pausedAt ? <Pill tone="grey">Teacher paused</Pill> : null}</h2>
              <p className="m-0 text-sm text-text-3">{when(report.createdAt)}</p>
            </div>
            {report.details ? <p className="m-0 whitespace-pre-line break-words">{report.details}</p> : null}
            <div className="break-words"><p className="m-0 text-sm font-semibold text-text-2">Profile when it was reported</p>{profile ? <><span className="font-semibold">{profile.name}</span><About card={profile} /></> : <span>No profile</span>}</div>
            {payload ? (
              <details>
                <summary className="w-fit cursor-pointer py-2 font-semibold text-ink">See “{title}”</summary>
                <div className="flex flex-col gap-4">
                  <PaperPreview payload={payload} title={title ?? ""} />
                  {payloadContent(payload).questions.some((q) => q.markScheme.length) ? <SchemePreview payload={payload} title={title ?? ""} /> : null}
                </div>
              </details>
            ) : null}
            {appeal ? (
              <>
                <p className="m-0 whitespace-pre-line"><strong className="font-semibold">Your reason:</strong> {report.note}</p>
                <p className="m-0 whitespace-pre-line break-words"><strong className="font-semibold">Their appeal:</strong> {report.appeal}</p>
                <AppealDecisionForm id={report.id} />
              </>
            ) : <DecisionForm id={report.id} hasItem={Boolean(report.itemId)} hasTeacher={Boolean(report.subjectId)} />}
          </Panel>
        );
      }) : <p className="px-1 text-text-2">Nothing is waiting.</p>}
    </div>
  );
}
