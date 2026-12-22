import "server-only";
import { and, count, eq, gt } from "drizzle-orm";
import { db } from "@/lib/db";
import { subscription } from "@/lib/db/app-schema";
import { invitation, member } from "@/lib/db/auth-schema";

const PAID = ["active", "trialing", "past_due"];

export type Seats = { seats: number; members: number; pending: number; free: number };

export async function seatsFor(organizationId: string): Promise<Seats | null> {
  const sub = (
    await db
      .select({ status: subscription.status, seats: subscription.seats })
      .from(subscription)
      .where(and(eq(subscription.referenceType, "organization"), eq(subscription.referenceId, organizationId)))
      .limit(1)
  )[0];
  if (!sub || !PAID.includes(sub.status) || !sub.seats) return null;
  const [[m], [p]] = await Promise.all([
    db.select({ n: count() }).from(member).where(eq(member.organizationId, organizationId)),
    db
      .select({ n: count() })
      .from(invitation)
      .where(and(eq(invitation.organizationId, organizationId), eq(invitation.status, "pending"), gt(invitation.expiresAt, new Date()))),
  ]);
  const members = Number(m?.n ?? 0);
  const pending = Number(p?.n ?? 0);
  return { seats: sub.seats, members, pending, free: Math.max(0, sub.seats - members - pending) };
}

export function seatsMessage(s: Seats) {
  const taken = s.members + s.pending;
  return `Your School plan has ${s.seats} ${s.seats === 1 ? "seat" : "seats"} and ${taken} ${taken === 1 ? "is" : "are"} taken, counting invites that haven't been accepted. Add seats from Plans, or cancel an invite, then try again.`;
}
