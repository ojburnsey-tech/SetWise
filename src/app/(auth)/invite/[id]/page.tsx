import type { Metadata } from "next";
import { Suspense } from "react";
import { eq } from "drizzle-orm";
import { connection } from "next/server";
import { acceptInvite } from "@/app/actions/department";
import { Button, ButtonLink } from "@/components/ui/button";
import { Notice } from "@/components/ui/field";
import { Panel } from "@/components/ui/panel";
import { db } from "@/lib/db";
import { departmentSettings } from "@/lib/db/app-schema";
import { invitation, organization, user as userTable } from "@/lib/db/auth-schema";
import { getPlan } from "@/lib/credits";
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
  const settings = (await db.select().from(departmentSettings).where(eq(departmentSettings.organizationId, row.org.id)).limit(1))[0];
  const expired = row.inv.status !== "pending" || row.inv.expiresAt < new Date();
  const s = await getSession();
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
  if (!s) {
    return (
      <>
        {heading}
        {perks}
        <p className="m-0 text-sm text-text-2">
          Sign in with <strong>{row.inv.email}</strong>, the email the invite went to.
        </p>
        <ButtonLink href={`/sign-in?next=${encodeURIComponent(`/invite/${id}`)}`} size="lg">
          Sign in to join
        </ButtonLink>
      </>
    );
  }
  if (s.user.email.toLowerCase() !== row.inv.email.toLowerCase()) {
    return (
      <>
        {heading}
        <Notice>
          This invite is for {row.inv.email}, but you're signed in as {s.user.email}. Sign out, then sign in with the invited email.
        </Notice>
        <ButtonLink href="/settings" variant="outline">
          Go to settings to sign out
        </ButtonLink>
      </>
    );
  }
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
  const plan = await getPlan(s.user.id);
  return (
    <>
      {heading}
      {perks}
      {plan.plan === "pro" ? <Notice tone="info">You're on Pro. Joining moves your papers in with you. Cancel Pro from Plans so you don't pay twice.</Notice> : null}
      <form action={acceptInvite.bind(null, id)}>
        <Button type="submit" size="lg" className="w-full">
          Join {row.org.name}
        </Button>
      </form>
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
