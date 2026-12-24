import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { postToClassroom } from "@/app/actions/classroom";
import { setSharing } from "@/app/actions/papers";
import { ButtonLink } from "@/components/ui/button";
import { Panel } from "@/components/ui/panel";
import { providers } from "@/lib/auth";
import { classroomStatus, googleToken, listCourses, type Course } from "@/lib/google";
import { networkOn } from "@/lib/network/flag";
import { getPaperFor } from "@/lib/queries";
import { activeReview } from "@/lib/studio/reviews";
import { requireTeacher } from "@/lib/session";
import { ShareTabs } from "./share-tabs";

export const metadata: Metadata = { title: "Share" };
export const maxDuration = 60;

export default async function Share({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ saved?: string }> }) {
  const { user, dept } = await requireTeacher();
  const { id } = await params;
  const { saved } = await searchParams;
  const { paper: p, owner } = await getPaperFor(id, user.id, dept?.org.id);
  if (!owner || !p.content) notFound();
  const status = providers.google ? await classroomStatus(user.id) : { connected: false as const };
  let courses: Course[] = [];
  let courseError: string | null = null;
  if (status.connected) {
    try {
      courses = await listCourses(await googleToken(user.id));
    } catch {
      courseError = "We couldn't load your Google Classroom classes. Connect Google again.";
    }
  }
  return (
    <Panel as="section" className="mx-auto flex max-w-[680px] flex-col gap-5 p-7">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h1 className="m-0 text-[26px] font-[680] tracking-[-0.025em]">Share</h1>
          <p className="m-0 mt-1 text-text-3">
            {p.title}
            {p.request.className ? ` · ${p.request.className}` : ""}
          </p>
        </div>
        <ButtonLink href={`/papers/${id}`} variant="ghost" size="sm">
          Close
        </ButtonLink>
      </div>
      {networkOn() ? (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-ink-soft px-4 py-3">
          <p className="m-0 text-sm">Know a teacher at another school? Send them their own copy.</p>
          <ButtonLink href={`/teachers/send/paper/${id}`} variant="outline" size="sm">Send to a teacher</ButtonLink>
        </div>
      ) : null}
      <ShareTabs
        paperId={id}
        title={p.title}
        totalMarks={p.content.totalMarks}
        googleAvailable={providers.google}
        connected={status.connected}
        courses={courses}
        courseError={courseError}
        hasDepartment={Boolean(dept)}
        departmentName={dept?.org.name ?? null}
        reviewing={Boolean(await activeReview(id))}
        shared={p.sharedWithDepartment}
        hideMarkScheme={Boolean(p.hideMarkSchemeUntil)}
        saved={saved === "department"}
        post={postToClassroom.bind(null, id)}
        share={setSharing.bind(null, id)}
        email={user.email}
      />
    </Panel>
  );
}
