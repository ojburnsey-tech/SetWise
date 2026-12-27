import { SafeForm } from "@/components/ui/action-form";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { deletePaper, renamePaper } from "@/app/actions/papers";
import { PaperScreen } from "@/components/papers/paper-screen";
import { Button } from "@/components/ui/button";
import { Field, Input } from "@/components/ui/field";
import { Panel } from "@/components/ui/panel";
import { getPaperFor } from "@/lib/queries";
import { requireTeacher } from "@/lib/session";

export const metadata: Metadata = { title: "Rename or delete" };

export default async function PaperSettings({ params }: { params: Promise<{ id: string }> }) {
  const { user, dept } = await requireTeacher();
  const { id } = await params;
  const { paper: p, owner } = await getPaperFor(id, user.id, dept?.org.id);
  if (!owner) notFound();
  async function rename(form: FormData) {
    "use server";
    await renamePaper(id, String(form.get("title") ?? ""));
  }
  return (
    <PaperScreen paper={p} title="Rename or delete">
      <div className="flex flex-col gap-4">
      <Panel as={SafeForm} action={rename} className="flex flex-col gap-3">
        <Field label="Title" htmlFor="title">
          <Input id="title" name="title" defaultValue={p.title} />
        </Field>
        <div>
          <Button type="submit">Save title</Button>
        </div>
      </Panel>
      <Panel as={SafeForm} action={deletePaper.bind(null, id)} className="flex flex-col gap-2">
        <h2 className="m-0 text-[17px] font-[650]">Delete this paper</h2>
        <p className="m-0 text-sm text-text-2">It moves to Recently deleted in All papers. You can bring it back for 30 days, then it's removed for good.</p>
        <div>
          <Button type="submit" variant="danger">
            Delete paper
          </Button>
        </div>
      </Panel>
      </div>
    </PaperScreen>
  );
}
