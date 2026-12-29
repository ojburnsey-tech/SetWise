import type { Metadata } from "next";
import Link from "next/link";
import { eq } from "drizzle-orm";
import { PageHead } from "@/components/app/page-head";
import { Panel } from "@/components/ui/panel";
import { db } from "@/lib/db";
import { branding, departmentSettings } from "@/lib/db/app-schema";
import { networkOn, outsideOff } from "@/lib/network/access";
import { hasPro } from "@/lib/credits";
import { OutsideForm } from "@/components/network/forms";
import { isDepartmentAdmin, requireTeacher } from "@/lib/session";
import { BrandingForm } from "./form";

export const metadata: Metadata = { title: "School" };

export default async function School() {
  const { user, dept, profile } = await requireTeacher();
  const tutor = !dept && profile.role === "tutor";
  const admin = dept ? await isDepartmentAdmin(user.id, dept.org.id) : false;
  const current = dept
    ? (await db.select().from(departmentSettings).where(eq(departmentSettings.organizationId, dept.org.id)).limit(1))[0]
    : (await db.select().from(branding).where(eq(branding.userId, user.id)).limit(1))[0];
  const pro = await hasPro(user.id, dept?.org.id);
  const outside = dept && networkOn() ? !await outsideOff(dept.org.id) : true;
  return (
    <>
      <PageHead title={tutor ? "Your branding" : "School"} lede={tutor ? "Your name or business name, and your logo, on every paper." : "Your school's name and crest on every paper."} />
      <div className="grid items-start gap-6 lg:grid-cols-[1fr_340px]">
        <Panel>
          {dept && !admin ? (
            <p className="m-0 text-text-2">Your department admin looks after the school's branding.</p>
          ) : (
            <BrandingForm
              pro={pro}
              tutor={tutor}
              scope={dept ? "department" : "personal"}
              initial={{ schoolName: current?.schoolName ?? "", crest: current?.crest ?? null, crestOnPapers: current?.crestOnPapers ?? true, headingColour: current?.headingColour ?? "" }}
            />
          )}
        </Panel>
        <Panel as="aside" className="flex flex-col gap-3">
          <h2 className="m-0 text-[19px] font-[650]">{dept ? dept.org.name : "Department"}</h2>
          {dept ? (
            <>
              <p className="m-0 text-sm text-text-2">Share papers, a school template and the department's credits.</p>
              <Link href="/department" className="font-semibold">
                Manage the department
              </Link>
              <Link href="/department/credits" className="font-semibold">
                Department credits
              </Link>
              {networkOn() ? (
                <div className="border-t border-line pt-3">
                  {admin ? <OutsideForm on={outside} /> : <p className="m-0 text-sm text-text-2">Sharing with other schools is {outside ? "on" : "off"}. Your head of department can change this.</p>}
                </div>
              ) : null}
            </>
          ) : (
            <>
              <p className="m-0 text-sm text-text-2">Set up a department to share papers with colleagues and let the school pay.</p>
              <Link href="/department" className="font-semibold">
                Set up a department
              </Link>
            </>
          )}
        </Panel>
      </div>
    </>
  );
}
