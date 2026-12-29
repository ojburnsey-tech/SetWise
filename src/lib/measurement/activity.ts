import "server-only";
import { and, between, eq, gt, gte, inArray, isNotNull, isNull, min, or, sql, type SQLWrapper } from "drizzle-orm";
import { unionAll } from "drizzle-orm/pg-core";
import { OWN_PLANS } from "@/lib/credits-plans";
import { db } from "@/lib/db";
import { contract, operation, paper, paperVersion } from "@/lib/db/app-schema";
import { session, user } from "@/lib/db/auth-schema";
import { downloadCounting, downloadKey } from "./download";

const week = 7 * 86400000;

export async function activitySummary(now = new Date()) {
  const midnight = new Date(now.toISOString().slice(0, 10) + "T00:00:00Z");
  const last = new Date(midnight.getTime() - week);
  const previous = new Date(last.getTime() - week);

  function totals(stamp: SQLWrapper, aggregate = sql`count(*)`) {
    const from = (start: Date, end?: Date) => {
      const upper = end ? sql`${stamp} < ${end.toISOString()}::timestamp` : sql`${stamp} <= ${now.toISOString()}::timestamp`;
      return sql<number>`coalesce(${aggregate} filter (where ${stamp} >= ${start.toISOString()}::timestamp and ${upper}), 0)`.mapWith(Number);
    };
    return { today: from(midnight), last: from(last, midnight), previous: from(previous, last) };
  }

  const firstPaper = db.select({ at: min(paperVersion.createdAt).as("first_ready") })
    .from(paper).innerJoin(paperVersion, eq(paper.id, paperVersion.paperId))
    .where(and(eq(paper.status, "ready"), isNotNull(paper.content), isNull(paper.originShareId), isNull(paper.parentId)))
    .groupBy(paper.userId).as("first_paper");

  const firstUpgrade = db.select({ at: min(contract.startedAt).as("first_upgrade") })
    .from(contract).where(and(gt(contract.pricePence, 0), or(
      and(eq(contract.referenceType, "user"), inArray(contract.plan, OWN_PLANS)),
      and(eq(contract.referenceType, "organization"), eq(contract.plan, "school")),
    ))).groupBy(contract.referenceType, contract.referenceId).as("upgrade");

  const activity = unionAll(
    db.select({ teacher: session.userId, at: session.createdAt }).from(session).where(gte(session.createdAt, previous)),
    db.select({ teacher: session.userId, at: session.updatedAt }).from(session).where(gte(session.updatedAt, previous)),
    db.select({ teacher: paper.userId, at: paper.createdAt }).from(paper).where(gte(paper.createdAt, previous)),
    db.select({ teacher: paper.userId, at: paperVersion.createdAt }).from(paperVersion)
      .innerJoin(paper, eq(paper.id, paperVersion.paperId))
      .where(and(eq(paperVersion.byUser, true), gte(paperVersion.createdAt, previous))),
  ).as("activity");

  const [[signUps], [firstPapers], [returns], [upgrades], [downloads]] = await Promise.all([
    db.select(totals(user.createdAt)).from(user).where(between(user.createdAt, previous, now)),
    db.select(totals(firstPaper.at)).from(firstPaper),
    db.select(totals(activity.at, sql`count(distinct ${activity.teacher})`)).from(activity)
      .innerJoin(user, eq(user.id, activity.teacher))
      .where(sql`${activity.at}::date > ${user.createdAt}::date`),
    db.select(totals(firstUpgrade.at)).from(firstUpgrade),
    downloadCounting() ? db.select(totals(operation.createdAt, sql`sum(${operation.units})`)).from(operation)
      .where(and(eq(operation.state, "paper-download"), between(operation.key, downloadKey(previous), downloadKey(midnight)))) : [null],
  ]);
  return { signUps, firstPapers, downloads, returns, upgrades };
}
