import type { Metadata } from "next";
import Link from "next/link";
import { PaperGrid } from "@/components/library/paper-grid";
import { classColours, shortClassName } from "@/lib/class-colours";
import { networkOn } from "@/lib/network/flag";
import { libraryPage } from "@/lib/papers/grid";
import { classesWithPapers, listClasses } from "@/lib/queries";
import { requireTeacher } from "@/lib/session";

export const metadata: Metadata = { title: "All papers" };

export default async function Library({ searchParams }: { searchParams: Promise<{ q?: string; scope?: string; class?: string; deleted?: string }> }) {
  const { user, dept } = await requireTeacher();
  const sp = await searchParams;
  const [all, used] = await Promise.all([listClasses(user.id), classesWithPapers(user.id)]);
  const chosen = all.some((c) => c.id === sp.class) ? sp.class! : null;
  const page = await libraryPage(user.id, dept?.org.id, { q: sp.q, scope: sp.scope, classId: chosen });
  const colours = classColours(all);
  return (
    <>
      <PaperGrid
        key={sp.scope ?? ""}
        page={page}
        classes={all.filter((c) => used.has(c.id) || c.id === chosen).map((c) => ({ id: c.id, name: shortClassName(c.name), colour: colours.get(c.id)! }))}
        startClass={chosen}
        q={sp.q ?? ""}
        scope={sp.scope ?? null}
        scopes={dept ? [{ value: "all", label: "All" }, { value: "mine", label: "Mine" }, { value: "department", label: dept.org.name }] : []}
        deleted={sp.deleted && /^[\w-]{1,128}$/.test(sp.deleted) ? sp.deleted : null}
      />
      <p className="m-0 flex flex-wrap gap-x-6 gap-y-2 px-4 pb-28 sm:px-[clamp(28px,5.3vw,76px)] md:pb-12">
        <Link href="/library/deleted">Recently deleted</Link>
        {networkOn() ? <Link href="/teachers/shared">See papers from other teachers</Link> : null}
      </p>
    </>
  );
}
