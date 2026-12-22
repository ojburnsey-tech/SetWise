import "server-only";
import { eq, sql } from "drizzle-orm";
import { db } from "@/lib/db";
import { operation } from "@/lib/db/app-schema";
import { recordCost } from "@/lib/credits";
import { WriterError, type Usage } from "./claude";

export function writerUsage(chargeId: string): Usage {
  return {
    pence:0, deadline:Date.now()+270_000, retries:1,
    reserve: async maximum => {
      const day = new Intl.DateTimeFormat("en-CA",{ timeZone:"Europe/London",year:"numeric",month:"2-digit",day:"2-digit" }).format(new Date());
      const key = "ai-day:" + day;
      const cap = Number(process.env.AI_DAILY_LIMIT_PENCE ?? 1000);
      const units = Math.ceil(maximum * 1000);
      if (!Number.isSafeInteger(cap) || cap <= 0 || units > cap * 1000) throw new WriterError("limit");
      const [result] = await db.insert(operation).values({key,state:"budget",units}).onConflictDoUpdate({
        target:operation.key,
        set:{units:sql`${operation.units} + ${units}::int`},
        setWhere:sql`${operation.units} + ${units}::int <= ${cap*1000}::int`,
      }).returning({spent:operation.units});
      if (!result || (result.spent >= cap * 800 && result.spent - units < cap * 800)) console.warn("[ai-budget]",result ? "80 percent reserved" : "daily limit reached");
      if (!result) throw new WriterError("limit");
      return async actual => {
        await recordCost(chargeId,actual);
        await db.update(operation).set({units:sql`${operation.units} + ${Math.ceil(actual*1000)-units}::int`}).where(eq(operation.key,key));
      };
    },
  };
}
