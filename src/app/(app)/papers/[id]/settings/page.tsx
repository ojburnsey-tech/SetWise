import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { deletePaper, renamePaper, setTemplate } from "@/app/actions/papers";
import { Button, ButtonLink } from "@/components/ui/button";
import { Field, Input } from "@/components/ui/field";
import { Panel } from "@/components/ui/panel";
import { getPaperFor, listTemplates } from "@/lib/queries";
import { requireTeacher } from "@/lib/session";
import { BUILT_IN } from "@/lib/templates";

export const metadata: Metadata = { title: "Paper settings" };

export default async function PaperSettings({ params }: { params: Promise<{ id: string }> }) {
  const { user, dept } = await requireTeacher();
  const { id } = await params;
  const { paper: p, owner } = await getPaperFor(id, user.id, dept?.org.id);
  if (!owner) notFound();
  const templates = await listTemplates(user.id);
  async function rename(form: FormData) {
    "use server";
    await renamePaper(id, String(form.get("title") ?? ""));
  }
  async function template(form: FormData) {
    "use server";
    await setTemplate(id, String(form.get("templateId") ?? "minimal"));
  }
  return (
    <div className="mx-auto flex max-w-[640px] flex-col gap-4">
      <div className="flex items-center justify-between px-1">
        <h1 className="m-0 text-[28px] font-[680] tracking-[-0.025em]">Paper settings</h1>
        <ButtonLink href={`/papers/${id}`} variant="ghost" size="sm">
          Back
        </ButtonLink>
      </div>
      <Panel as="form" action={rename} className="flex flex-col gap-3">
        <Field label="Title" htmlFor="title">
          <Input id="title" name="title" defaultValue={p.title} />
        </Field>
        <div>
          <Button type="submit">Save title</Button>
        </div>
      </Panel>
      <Panel as="form" action={template} className="flex flex-col gap-3">
        <label htmlFor="templateId" className="text-sm font-semibold">
          Template
        </label>
        <select id="templateId" name="templateId" defaultValue={p.templateId ?? "minimal"} className="h-11 rounded-xl bg-white/85 px-3 shadow-[inset_0_0_0_1px_rgb(21_23_28/0.14)]">
          {[...BUILT_IN, ...templates].map((t) => (
            <option key={t.id} value={t.id}>
              {t.name}
            </option>
          ))}
        </select>
        <div>
          <Button type="submit">Use this template</Button>
        </div>
      </Panel>
      <Panel as="form" action={deletePaper.bind(null, id)} className="flex flex-col gap-2">
        <h2 className="m-0 text-[17px] font-[650]">Delete this paper</h2>
        <p className="m-0 text-sm text-text-2">This removes the paper and its history. It can't be undone.</p>
        <div>
          <Button type="submit" variant="danger">
            Delete paper
          </Button>
        </div>
      </Panel>
    </div>
  );
}
