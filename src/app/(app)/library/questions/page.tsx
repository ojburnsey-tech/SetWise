import { randomUUID } from "node:crypto";
import { PageHead } from "@/components/app/page-head";
import { QuestionBank } from "@/components/studio/question-bank";
import { ButtonLink } from "@/components/ui/button";
import { Notice } from "@/components/ui/field";
import { Panel } from "@/components/ui/panel";
import { networkOn } from "@/lib/network/flag";
import { listClasses } from "@/lib/queries";
import { requireTeacher } from "@/lib/session";
import { bankList } from "@/lib/studio/bank";

export const metadata = { title: "Question bank" };

export default async function Bank({ searchParams }: { searchParams: Promise<{ saved?: string; q?: string }> }) {
  const { user } = await requireTeacher();
  const [rows, classes, { saved, q }] = await Promise.all([bankList(user.id), listClasses(user.id), searchParams]);
  return (
    <>
      <PageHead back={{ href: "/library", label: "All papers" }} title="Question bank" lede="Find a question you’ve used before and build a fresh paper." />
      {rows.length > 0 ? (
        <>
          {saved && <div className="mb-5"><Notice tone="info">Your selection is in the bank. Only you can see it.</Notice></div>}
          <QuestionBank find={typeof q === "string" ? q.slice(0, 80) : ""} share={networkOn()} token={randomUUID()} rows={rows} classes={classes.map(({ id, name, subject, level }) => ({ id, name, subject, level }))} />
        </>
      ) : (
        <Panel className="max-w-xl space-y-3">
          <h2 className="text-xl font-semibold">Save your first question</h2>
          <p>Open one of your papers and choose a question. Press <strong className="font-semibold">Save to question bank</strong> and it will be here next time you need it.</p>
          <ButtonLink href="/library">Choose a paper</ButtonLink>
        </Panel>
      )}
    </>
  );
}
