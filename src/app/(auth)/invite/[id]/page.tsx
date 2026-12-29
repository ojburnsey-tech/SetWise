import { SafeForm } from "@/components/ui/action-form";
import type { Metadata } from "next";
import { Suspense } from "react";
import { eq } from "drizzle-orm";
import { connection } from "next/server";
import { acceptInvite } from "@/app/actions/department";
import { ConfirmAddress } from "./confirm-address";
import { Button, ButtonLink } from "@/components/ui/button";
import { Notice } from "@/components/ui/field";
import { Panel } from "@/components/ui/panel";
import { db } from "@/lib/db";
import { departmentSettings } from "@/lib/db/app-schema";
import { invitation, organization, user as userTable } from "@/lib/db/auth-schema";
import { getPlan } from "@/lib/credits";
import { isOwnPlan, PLANS } from "@/lib/credits-plans";
import { seatsFor } from "@/lib/seats";
import { getDepartment, getSession } from "@/lib/session";

export const metadata: Metadata = { title: "Join your department", robots: { index: false } };

async function Body({ params }: { params: Promise<{ id: string }> }) {
  await connection();
  const { id } = await params;
  const row = (
    await db
      .select({ inv: invitation, org: organization, inviter: userTable })
      .from(invitation)
      .innerJoin(organization, eq(invitation.organizationId, organization.id))
      .innerJoin(userTable, eq(invitation.inviterId, userTable.id))
      .where(eq(invitation.id, id))
      .limit(1)
  )[0];
  if (!row) {
    return (
      <>
        <h1 className="m-0 text-[28px] font-[680] tracking-[-0.03em]">This invite isn't valid</h1>
        <p className="m-0 text-text-2">It may have been cancelled. Ask the colleague who sent it to invite you again.</p>
      </>
    );
  }
  const s = await getSession();
  if (!s) return <ButtonLink href={`/sign-in?next=${encodeURIComponent(`/invite/${id}`)}`} size="lg">Sign in with the invited address</ButtonLink>;
  if (s.user.email.toLowerCase() !== row.inv.email.toLowerCase()) return <Notice>Sign in with the address that received this invite.</Notice>;
  const settings = (await db.select().from(departmentSettings).where(eq(departmentSettings.organizationId, row.org.id)).limit(1))[0];
  const expired = row.inv.status !== "pending" || row.inv.expiresAt <= new Date();
  const inviter = row.inviter.name || row.inviter.email;
  const heading = (
    <>
      <p className="m-0 text-sm text-text-2">
        {settings?.schoolName ? `${settings.schoolName} · ` : ""}
        {row.org.name} department
      </p>
      <h1 className="m-0 text-[30px] leading-[1.12] font-[680] tracking-[-0.03em]">{inviter} has invited you to join the department</h1>
    </>
  );
  if (expired) {
    return (
      <>
        {heading}
        <Notice>This invite has expired. Invites last 14 days. Ask {inviter} to send a new one.</Notice>
      </>
    );
  }
  const perks = (
    <ul className="m-0 flex list-none flex-col gap-2 p-0">
      <li>✓ The school pays. You won't be asked for a card.</li>
      <li>✓ You'll see papers the department shares, and its school template.</li>
      <li>✓ Your own papers stay yours unless you share them.</li>
    </ul>
  );
  const already = await getDepartment(s.user.id);
  if (already) {
    return (
      <>
        {heading}
        <Notice>You're already in {already.org.name}. Leave it first from the Department page.</Notice>
      </>
    );
  }
  const seats = await seatsFor(row.org.id);
  if (seats && seats.members >= seats.seats) {
    return (
      <>
        {heading}
        <Notice>
          All {seats.seats} of the department's seats are in use. Ask {inviter} to add a seat from Plans, then open this invite again.
        </Notice>
      </>
    );
  }
  if (!s.user.emailVerified) {
    return (
      <>
        {heading}
        <ConfirmAddress email={s.user.email} invite={id} />
      </>
    );
  }
  const plan = await getPlan(s.user.id);
  return (
    <>
      {heading}
      {perks}
      {isOwnPlan(plan.plan) ? <Notice tone="info">You're on {PLANS[plan.plan].label}. Joining keeps your existing papers private from the new team. Check your personal subscription in Plans.</Notice> : null}
      <SafeForm action={acceptInvite.bind(null, id)}>
        <Button type="submit" size="lg" className="w-full">
          Join {row.org.name}
        </Button>
      </SafeForm>
      <p className="m-0 text-[13px] text-text-3">Not you, or don't work there? Just close this page. Nothing happens until you join.</p>
    </>
  );
}

export default function Invite({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Panel as="main" className="flex w-full max-w-[520px] flex-col gap-5 p-8">
      <Suspense fallback={<div className="h-60" />}>
        <Body params={params} />
      </Suspense>
    </Panel>
  );
}
