import type { Metadata } from "next";
import Link from "next/link";
import { count, eq } from "drizzle-orm";
import { PageHead } from "@/components/app/page-head";
import { ButtonLink } from "@/components/ui/button";
import { Notice } from "@/components/ui/field";
import { Panel } from "@/components/ui/panel";
import { db } from "@/lib/db";
import { paper, schoolClass, template } from "@/lib/db/app-schema";
import { requireTeacher } from "@/lib/session";
import { DeleteAccount } from "./delete";

export const metadata: Metadata = { title: "Your data" };

export default async function YourData() {
  const { user, dept } = await requireTeacher();
  const [[papers], [classes], [templates]] = await Promise.all([
    db.select({ n: count() }).from(paper).where(eq(paper.userId, user.id)),
    db.select({ n: count() }).from(schoolClass).where(eq(schoolClass.userId, user.id)),
    db.select({ n: count() }).from(template).where(eq(template.userId, user.id)),
  ]);
  const head = dept?.role === "owner";
  return (
    <div className="max-w-3xl">
      <PageHead back={{ href: "/settings", label: "Settings" }} title="Your data" lede="What Setwise keeps, how to take it with you, and how to delete it." />
      <div className="flex flex-col gap-4">
        <Panel className="max-sm:px-4">
          <table className="w-full border-separate border-spacing-0 text-[15px]">
            <thead>
              <tr>
                <th scope="col" className="w-[42%] pr-4 sm:w-[34%] pt-4 pb-2 text-left text-[13px] font-semibold text-text-3">
                  What
                </th>
                <th scope="col" className="w-[58%] sm:w-[66%] pt-4 pb-2 text-left text-[13px] font-semibold text-text-3">
                  How long
                </th>
              </tr>
            </thead>
            <tbody>
              {[
                ["Your papers and templates", "Until you delete them"],
                ["Your classes", "Year group, level and topics only. We never ask for pupils' names."],
                ["Your name and email", "While you have an account"],
                ["Sign-in records", "Up to 30 days after you last used that sign-in"],
                ["Orders and receipts", "Six years after a paid plan ends, for tax and legal reasons"],
              ].map(([a, b]) => (
                <tr key={a}>
                  <th scope="row" className="border-t border-line py-3 pr-4 text-left align-top font-semibold">
                    {a}
                  </th>
                  <td className="border-t border-line py-3 align-top text-text-2">{b}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Panel>
        <Panel className="flex flex-wrap items-center gap-4">
          <div className="min-w-60 flex-1">
            <h2 className="m-0 text-[19px] font-[650]">Download everything</h2>
            <p className="m-0 mt-1 text-text-2">A zip with every paper as PDF and Word, plus your classes and templates as a spreadsheet-friendly file.</p>
          </div>
          <ButtonLink href="/api/export" variant="quiet" prefetch={false}>
            Download my data
          </ButtonLink>
        </Panel>
        <Panel className="flex flex-col gap-4">
          <h2 className="m-0 text-[19px] font-[650]">Delete your account</h2>
          <ul className="m-0 flex flex-col gap-1 pl-5 text-text-2">
            <li>
              Your {papers.n} papers, {templates.n} templates and {classes.n} classes are deleted straight away.
            </li>
            <li>Papers you shared with your department are deleted too.</li>
            <li>Records of any paid plan are kept for six years. The <Link href="/privacy">privacy notice</Link> explains why.</li>
            <li>Cancel any paid plan first from Plans, so you aren't charged again.</li>
          </ul>
          {head ? <Notice>You run a department. Transfer ownership to another admin on the Department page before deleting your account.</Notice> : null}
          <DeleteAccount email={user.email} />
        </Panel>
      </div>
    </div>
  );
}
