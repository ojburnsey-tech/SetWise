import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { postToClassroom } from "@/app/actions/classroom";
import { setSharing } from "@/app/actions/papers";
import { PaperScreen } from "@/components/papers/paper-screen";
import { ButtonLink } from "@/components/ui/button";
import { Panel } from "@/components/ui/panel";
import { providers } from "@/lib/auth";
import { classroomStatus, googleToken, listCourses, type Course } from "@/lib/google";
import { classroomPosts } from "@/lib/classroom";
import { codeOf } from "@/lib/papers/printed";
import { printTitle } from "@/lib/papers/code";
import { hasPro } from "@/lib/credits";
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
  const pro = await hasPro(user.id, dept?.org.id);
  const status = providers.google && pro ? await classroomStatus(user.id) : { connected: false as const };
  let courses: Course[] = [];
  let courseError: string | null = null;
  if (status.connected) {
    try {
      courses = await listCourses(await googleToken(user.id));
    } catch {
      courseError = "We couldn't load your Google Classroom classes. Connect Google again.";
    }
  }
  const [posts, code] = await Promise.all([classroomPosts(id, user.id), codeOf({ ...p, content: p.content })]);
  return (
    <PaperScreen paper={p} title="Share" lede={p.request.className ? `Made for ${p.request.className}.` : undefined}>
    <Panel as="section" className="flex flex-col gap-5">
      {networkOn() ? (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-ink-soft px-4 py-3">
          <p className="m-0 text-sm">Know a teacher at another school? Send them their own copy.</p>
          <ButtonLink href={`/teachers/send/paper/${id}`} variant="outline" size="sm">Send to a teacher</ButtonLink>
        </div>
      ) : null}
      <ShareTabs
        paperId={id}
        title={printTitle(p.title, p.variant)}
        posts={posts.filter((x) => x.state !== "sending").map(({ courseId, kind, state, link, revision }) => ({ courseId, kind, state, link, old: revision !== code }))}
        totalMarks={p.content.totalMarks}
        pro={pro}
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
    </PaperScreen>
  );
}
