"use client";

import { ActionForm, SafeForm, useSafeAction } from "@/components/ui/action-form";
import { ProNote } from "@/components/app/pro-note";
import { DownloadLink } from "@/components/ui/download-link";
import { useState } from "react";
import type { ClassroomState } from "@/app/actions/classroom";
import { authClient } from "@/lib/auth-client";
import { SITE } from "@/lib/site";
import { Button, ButtonLink, buttonClass } from "@/components/ui/button";
import { Check, Field, Input, Notice, Textarea } from "@/components/ui/field";
import { Popup } from "@/components/ui/popup";
import { Segmented } from "@/components/ui/segmented";

const SCOPES = [
  "https://www.googleapis.com/auth/classroom.courses.readonly",
  "https://www.googleapis.com/auth/classroom.coursework.students",
  "https://www.googleapis.com/auth/classroom.courseworkmaterials",
  "https://www.googleapis.com/auth/drive.file",
];

type Props = {
  paperId: string;
  title: string;
  totalMarks: number;
  pro: boolean;
  googleAvailable: boolean;
  connected: boolean;
  courses: { id: string; name: string; section?: string }[];
  courseError: string | null;
  posts: { courseId: string; kind: string; state: string; link: string | null; old: boolean }[];
  hasDepartment: boolean;
  departmentName: string | null;
  shared: boolean;
  reviewing: boolean;
  hideMarkScheme: boolean;
  saved: boolean;
  post: (s: ClassroomState, f: FormData) => Promise<ClassroomState>;
  share: (f: FormData) => Promise<void>;
  email: string;
};

export function ShareTabs(p: Props) {
  const canPost = p.googleAvailable && p.connected && p.courses.length > 0 && !p.courseError;
  const [tab, setTab] = useState(p.saved ? "department" : canPost ? "classroom" : p.hasDepartment ? "department" : "file");
  const [state, action, pending] = useSafeAction(p.post, undefined);
  const last = p.posts.find((x) => p.courses.some((c) => c.id === x.courseId));
  const [kind, setKind] = useState(last?.kind ?? "assignment");
  const [course, setCourse] = useState(last?.courseId ?? (p.courses.length === 1 ? p.courses[0].id : ""));
  const [draft, setDraft] = useState(false);
  const [separate, setSeparate] = useState(false);
  const there = p.posts.find((x) => x.courseId === course && x.kind === kind);
  const place = p.courses.find((c) => c.id === course)?.name;
  const updating = there && !separate;
  const [connecting, setConnecting] = useState(false);
  const [failed, setFailed] = useState(false);

  async function connect() {
    setConnecting(true);
    setFailed(false);
    try {
      const result = await authClient.linkSocial({ provider: "google", scopes: SCOPES, callbackURL: `/papers/${p.paperId}/share` });
      if (result.error) setFailed(true);
    } catch {
      setFailed(true);
    } finally {
      setConnecting(false);
    }
  }

  return (
    <div className="flex flex-col gap-5">
      <Segmented
        label="Share to"
        value={tab}
        onChange={setTab}
        options={[
          ...(!canPost ? [{ value: "file", label: "Paper file" }] : []),
          ...(p.googleAvailable ? [{ value: "classroom", label: canPost ? "Google Classroom" : "Classroom" }] : []),
          { value: "department", label: "Department" },
        ]}
      />
      {tab === "file" ? (
        <div className="flex flex-col gap-4">
          <p className="m-0 text-text-2">Download the questions to send to pupils or add to Classroom. The answers stay private.</p>
          <div className="flex flex-wrap gap-2">
            <DownloadLink className={buttonClass()} href={`/api/papers/${p.paperId}/file?what=paper&format=pdf`}>Paper PDF</DownloadLink>
            <DownloadLink className={buttonClass("outline")} href={`/api/papers/${p.paperId}/file?what=paper&format=docx`}>Paper Word file</DownloadLink>
          </div>
        </div>
      ) : tab === "classroom" ? (
        !p.pro ? (
          <ProNote>Posting to Google Classroom is part of every paid plan. On Free, choose Paper file and add the download to Classroom yourself.</ProNote>
        ) : !p.connected || p.courseError ? (
          <div className="flex flex-col gap-3">
            {p.courseError && <Notice tone="danger">{p.courseError}</Notice>}
            {failed && <Notice tone="danger">Google couldn’t connect. Try again or choose Paper file.</Notice>}
            <p className="m-0 text-text-2">Connect your school Google account to choose a class and post a paper. Google also asks for access to pupils’ work. {SITE.name} never requests it.</p>
            <div>
              <Button onClick={connect} disabled={connecting} size="lg">
                {connecting ? "Opening Google…" : "Connect Google Classroom"}
              </Button>
            </div>
          </div>
        ) : !p.courses.length ? (
          <Notice tone="info">You have no classes in Google Classroom. Create a class there or choose Paper file to download the questions.</Notice>
        ) : state?.link ? (
          <div className="flex flex-col gap-3">
            <Notice tone="info">{state.state === "draft" ? "Draft saved in Google Classroom. Pupils can't see it until you post it." : state.again ? "Google Classroom now has the latest pages." : "Posted to Google Classroom."}</Notice>
            {state.schemeFailed ? <Notice tone="danger">The mark scheme wasn’t scheduled. Come back to this page and update the post to try again.</Notice> : null}
            <div className="flex gap-4">
              <a href={state.link} target="_blank" rel="noreferrer" className="font-semibold">
                Open it in Classroom
              </a>
              <a href={`/papers/${p.paperId}/share`} className="font-semibold">Back to sharing</a>
            </div>
          </div>
        ) : (
          <ActionForm failed={Boolean(state?.error)} action={action} className="flex flex-col gap-4">
            {state?.error ? <Notice tone="danger">{state.error}</Notice> : null}
            <div className="grid gap-3 sm:grid-cols-2">
              <Popup label="Class" name="courseId" value={course} onChange={(next) => { setCourse(next); setSeparate(false); }} placeholder={p.courses.length ? "Choose a class" : "No classes found"} options={p.courses.map((c) => ({ value: c.id, label: c.section ? `${c.name} · ${c.section}` : c.name }))} />
              <Popup
                label="Post as"
                name="kind"
                value={kind}
                onChange={(next) => { setKind(next); setSeparate(false); }}
                options={[
                  { value: "assignment", label: "Assignment" },
                  { value: "material", label: "Material" },
                ]}
              />
            </div>
            {there ? (
              <div role="status" className="flex flex-col gap-2 rounded-2xl bg-ink-soft px-4 py-3 text-sm">
                <p className="m-0">
                  {there.state === "unsure" ? `Google didn't confirm the last post to ${place}. We'll check Classroom before sending anything.`
                    : there.state === "draft" ? `There's a draft of this paper in ${place}. Pupils can't see it yet.` : `This paper is already in ${place}.`}
                  {there.old && there.state !== "unsure" ? " You've changed the paper since, so Classroom has the older pages." : ""}
                </p>
                {there.link ? <a href={there.link} target="_blank" rel="noreferrer" className="w-fit font-semibold">Open it in Classroom</a> : null}
                {there.state === "unsure" ? null : <Check name="separate" checked={separate} onChange={(e) => setSeparate(e.target.checked)} label="Leave that one alone and add a separate copy" />}
              </div>
            ) : null}
            <Field label="Title" htmlFor="title">
              <Input id="title" name="title" defaultValue={p.title} />
            </Field>
            <Field label="Instructions" htmlFor="description">
              <Textarea id="description" name="description" rows={2} defaultValue="Closed book. Hand in your answers at the start of the next lesson." />
            </Field>
            {kind === "assignment" ? (
              <div className="grid gap-3 sm:grid-cols-2">
                <Field label="Due date" hint="Optional" htmlFor="dueDate">
                  <Input id="dueDate" name="dueDate" type="date" />
                </Field>
                <Field label="Due time" htmlFor="dueTime">
                  <Input id="dueTime" name="dueTime" type="time" defaultValue="09:00" />
                </Field>
              </div>
            ) : null}
            <Check name="markSchemeAfterDue" defaultChecked label="Schedule the mark scheme for published assignments with a due date" />
            {updating && there.state === "posted" ? null : <Check name="draft" checked={draft} onChange={(e) => setDraft(e.target.checked)} label="Save as a draft in Classroom instead of posting now" />}
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
              <span className="text-[13px] text-text-3">Connected as {p.email}</span>
              <Button type="submit" size="lg" disabled={pending || !p.courses.length}>
                {pending ? "Sending…" : updating && there.state === "posted" ? "Update the post" : draft ? (updating ? "Update the draft" : "Save as a draft") : updating && there.state === "draft" ? "Post the draft" : "Post to Google Classroom"}
              </Button>
            </div>
          </ActionForm>
        )
      ) : !p.hasDepartment ? (
        <div className="flex flex-col gap-3">
          <p className="m-0 text-text-2">Set up a department to share papers with colleagues and use a shared school template.</p>
          <div>
            <ButtonLink href="/department" variant="quiet">
              Set up a department
            </ButtonLink>
          </div>
        </div>
      ) : p.reviewing ? (
        <div className="space-y-3">
          <p>This paper is in a department folder. The approved version is shared there. Withdraw it first if you want to share directly.</p>
          <ButtonLink href={"/papers/" + p.paperId + "/review"}>Department review</ButtonLink>
        </div>
      ) : (
        <SafeForm action={p.share} className="flex flex-col gap-4">
          {p.saved ? <Notice tone="info">Saved.</Notice> : null}
          <ButtonLink variant="outline" href={"/papers/" + p.paperId + "/review"}>Ask for review first</ButtonLink>
          <p className="m-0 text-text-2">Add it to the {p.departmentName} library so colleagues can find, print and make their own copy.</p>
          <Check name="shared" defaultChecked={p.shared || !p.saved} label={`Share with ${p.departmentName}`} />
          <Check name="hideMarkScheme" defaultChecked={p.hideMarkScheme || !p.saved} label="Hide the mark scheme from colleagues for two weeks, until my class has sat it" />
          <div>
            <Button type="submit" size="lg">
              Save sharing
            </Button>
          </div>
        </SafeForm>
      )}
    </div>
  );
}
