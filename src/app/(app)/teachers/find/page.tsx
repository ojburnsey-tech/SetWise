import type { Metadata } from "next";
import Link from "next/link";
import { PageHead } from "@/components/app/page-head";
import { About, Back, Unchecked } from "@/components/network/parts";
import { ButtonLink, buttonClass } from "@/components/ui/button";
import { Field, Input, inputClass } from "@/components/ui/field";
import { Panel } from "@/components/ui/panel";
import { membership, requireNetwork } from "@/lib/network/access";
import { findTeachers } from "@/lib/network/people";
import { AREAS } from "@/lib/network/types";
import { requireTeacher } from "@/lib/session";
import { subjectLevelOptions } from "@/lib/subject-options";

export const metadata: Metadata = { title: "Find teachers" };

export default async function Find({ searchParams }: { searchParams: Promise<{ q?: string; subject?: string; area?: string }> }) {
  const { user } = await requireTeacher();
  requireNetwork();
  const sp = await searchParams;
  const [found, me] = await Promise.all([findTeachers(user.id, sp), membership(user.id)]);
  const searched = Boolean(sp.q || sp.subject || sp.area);
  return (
    <div className="max-w-3xl">
      <Back />
      <PageHead title="Find teachers" lede="Teachers who have chosen to show their profile." />
      {!found ? (
        <Panel className="flex flex-col items-start gap-3">
          <p className="m-0">{me?.pausedAt ? "You can't look for teachers while your sharing is paused." : "Show your own profile first. That way, everyone who can look for teachers can be found too."}</p>
          {me?.pausedAt ? <ButtonLink href="/teachers/decisions">See why</ButtonLink> : <ButtonLink href="/teachers/profile">Go to your profile</ButtonLink>}
        </Panel>
      ) : (
        <>
          <Panel>
            <form role="search" className="grid items-end gap-4 sm:grid-cols-2">
              <Field label="Name" htmlFor="find-name"><Input id="find-name" type="search" name="q" defaultValue={sp.q} maxLength={60} /></Field>
              <Field label="Area" htmlFor="find-area">
                <select id="find-area" name="area" className={inputClass} defaultValue={sp.area ?? ""}><option value="">Any area</option>{AREAS.map((a) => <option key={a}>{a}</option>)}</select>
              </Field>
              <Field label="Subject" htmlFor="find-subject">
                <select id="find-subject" name="subject" className={inputClass} defaultValue={sp.subject ?? ""}><option value="">Any subject</option>{subjectLevelOptions().map((o) => <option key={o.value} value={o.value}>{o.name} {o.level} ({o.board})</option>)}</select>
              </Field>
              <button type="submit" className={buttonClass()}>Search</button>
            </form>
          </Panel>
          {found.length ? (
            <Panel className="mt-5">
              <Unchecked />
              <ul className="m-0 mt-2 list-none p-0">
                {found.map((p) => <li key={p.id} className="border-t border-line py-3 break-words"><Link href={`/teachers/people/${p.id}`} className="font-semibold">{p.name}</Link><About card={p} /></li>)}
              </ul>
              {found.length === 50 ? <p className="m-0 mt-2 text-sm text-text-3">Showing the first 50. Narrow your search to see others.</p> : null}
            </Panel>
          ) : <p role="status" className="px-1 pt-4 text-text-2">{searched ? "No teachers match. Try fewer details, or send someone you know a link." : "Choose a subject or area, or type at least two letters of a name."}</p>}
        </>
      )}
    </div>
  );
}
