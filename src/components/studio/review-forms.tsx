"use client";

import { ActionForm, useSafeAction } from "@/components/ui/action-form";
import { useState } from "react";
import { addFolder, recordReview, sendReview, takeBack } from "@/app/actions/reviews";
import { Button } from "@/components/ui/button";
import { Field, Input, inputClass, Notice, Textarea } from "@/components/ui/field";

function ErrorNotice({ message }: { message?: string }) {
  return message ? <div role="alert"><Notice tone="danger">{message}</Notice></div> : null;
}

export function NewFolder({ token }: { token:string }) {
  const [state, action, busy] = useSafeAction(addFolder,undefined);
  return (
    <ActionForm failed={Boolean(state?.error)} action={action} className="space-y-3 border-t border-line pt-4">
      <input type="hidden" name="token" value={token} />
      <Field label="New folder" htmlFor="folder-name">
        <Input name="name" id="folder-name" placeholder="Year 13 autumn tests" minLength={2} maxLength={70} required />
      </Field>
      <ErrorNotice message={state?.error} />
      <Button type="submit" disabled={busy}>Create folder</Button>
    </ActionForm>
  );
}

type Submission = { id:string; token:string; version:string; folders:{ id:string; name:string }[]; current?:string };

export function SubmitPaper({ id,token,version,folders,current }: Submission) {
  const [state,action,busy] = useSafeAction(sendReview.bind(null,id,version),undefined);
  return (
    <ActionForm failed={Boolean(state?.error)} action={action} className="space-y-4">
      <input type="hidden" name="token" value={token} />
      <Field label="Department folder" htmlFor="folder">
        <select id="folder" name="folder" className={inputClass} required defaultValue={current ?? ""}>
          {!current && <option value="">Choose a folder</option>}
          {folders.filter(f => !current || f.id === current).map(f => <option key={f.id} value={f.id}>{f.name}</option>)}
        </select>
      </Field>
      <p>Only you, the head and admins can see this version during review. Approval by a colleague makes it available to your department, including the answers once any hold ends.</p>
      <ErrorNotice message={state?.error} />
      <Button type="submit" disabled={busy}>{current ? "Submit revised paper" : "Submit for review"}</Button>
    </ActionForm>
  );
}

export function Withdraw({ id, reviewId }: { id:string; reviewId:string }) {
  const [state, action, busy] = useSafeAction(takeBack.bind(null,id,reviewId),undefined);
  return (
    <ActionForm failed={Boolean(state?.error)} action={action} className="space-y-3 border-t border-line pt-4">
      <p className="text-sm text-text-2">Withdrawing removes this review and its comments from the folder. Your paper stays in All papers.</p>
      <ErrorNotice message={state?.error} />
      <Button type="submit" variant="outline" disabled={busy}>Withdraw from folder</Button>
    </ActionForm>
  );
}

type Reply = { id:string; version:string; round:number; questions:number[]; canDecide:boolean; approved:boolean; token:string };

export function ReviewForm({ id,version,round,questions,canDecide,approved,token }: Reply) {
  const [state,action,busy] = useSafeAction(recordReview.bind(null,id,version,round,approved ? "team" : "review"),undefined);
  const [text, setText] = useState("");
  const [question, setQuestion] = useState("");
  return (
    <ActionForm failed={Boolean(state?.error)} action={action} className="space-y-4">
      <input type="hidden" name="token" value={token} />
      <Field label="Comment on" htmlFor="comment-on">
        <select name="question" id="comment-on" value={question} onChange={e => setQuestion(e.target.value)} className={inputClass}>
          <option value="">Whole paper</option>
          {questions.map(n => <option value={n} key={n}>Question {n}</option>)}
        </select>
      </Field>
      <Field label="Comment" htmlFor="comment">
        <Textarea name="text" id="comment" value={text} onChange={e => setText(e.target.value)} rows={3} maxLength={600} aria-describedby="comment-help" />
      </Field>
      <p id="comment-help" className="text-sm text-text-2">
        {approved ? "Everyone in the department can read new comments." : "Only the author, head and admins can read review comments."} Discuss the paper only. Leave out pupil names, work and marks.
      </p>
      <ErrorNotice message={state?.error} />
      <Button name="action" value="comment" type="submit" variant="outline" disabled={busy}>Add comment</Button>
      {canDecide && <div className="space-y-3 border-t border-line pt-4">
        <p className="font-semibold">Ready to use?</p>
        <p className="text-sm text-text-2">Check each question, its sources and the mark scheme. Approval lets colleagues download this version. Give a reason if it needs changes.</p>
        <div className="flex flex-wrap gap-2">
          <Button type="submit" name="action" value="approve" disabled={busy}>Approve for use</Button>
          <Button type="submit" name="action" value="changes" variant="outline" disabled={busy}>Request changes</Button>
        </div>
      </div>}
    </ActionForm>
  );
}
