import "server-only";
import { eq, or } from "drizzle-orm";
import { db } from "@/lib/db";
import { connectLink, networkReport, sharedItem, sharedRecipient, teacherBlock, teacherConnection } from "@/lib/db/app-schema";
import { membership } from "./access";
import { myLists } from "./people";
import { decisionsAbout } from "./reports";

export async function networkArchive(userId: string) {
  const [profile, connections, blocks, lists, links, sent, received, reports, decisions] = await Promise.all([
    membership(userId),
    db.select().from(teacherConnection).where(or(eq(teacherConnection.requesterId, userId), eq(teacherConnection.recipientId, userId))),
    db.select().from(teacherBlock).where(eq(teacherBlock.blockerId, userId)),
    myLists(userId),
    db.select({ created: connectLink.createdAt, expires: connectLink.expiresAt, used: connectLink.usedAt }).from(connectLink).where(eq(connectLink.userId, userId)),
    db.select().from(sharedItem).where(eq(sharedItem.senderId, userId)),
    db.select().from(sharedRecipient).where(eq(sharedRecipient.userId, userId)),
    db.select({ reason: networkReport.reason, details: networkReport.details, state: networkReport.state, created: networkReport.createdAt }).from(networkReport).where(eq(networkReport.reporterId, userId)),
    decisionsAbout(userId),
  ]);
  return {
    profile, blocks, lists, links, sent, received, reports, decisions,
    connections: connections.map(({ id, requesterId, recipientId, state, requestedAt }) => ({ id, requesterId, recipientId, state: requesterId === userId && state === "declined" ? "closed" : state, requestedAt })),
  };
}
