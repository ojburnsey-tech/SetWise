import "server-only";
import { eq, sql } from "drizzle-orm";
import { db } from "@/lib/db";
import { operation } from "@/lib/db/app-schema";
import { recordCost } from "@/lib/credits";
import { alertAdmins } from "@/lib/ops/alerts";
import { writerPaused } from "@/lib/ops/writer-switch";
import { WriterError, type Usage } from "./claude";

export function dailyBudget(now = new Date()) {
  const day = new Intl.DateTimeFormat("en-CA",{ timeZone:"Europe/London",year:"numeric",month:"2-digit",day:"2-digit" }).format(now);
  return { key: "ai-day:" + day, cap: Number(process.env.AI_DAILY_LIMIT_PENCE || 1000) };
}

export const unsureKey = (day: string) => day + ":unsure";

export function writerUsage(chargeId: string): Usage {
  return {
    pence:0, deadline:Date.now()+270_000, retries:1,
    reserve: async maximum => {
      if (await writerPaused()) throw new WriterError("limit");
      const { key, cap } = dailyBudget();
      const units = Math.ceil(maximum * 1000);
      if (!Number.isSafeInteger(cap) || cap <= 0 || units > cap * 1000) {
        await alertAdmins("ai-limit-setting", { title: "Setwise can't write papers", lines: ["AI_DAILY_LIMIT_PENCE is missing a sensible value, or is too low for one request to the writer. Set it to a whole number of pence, such as 1000 for £10, then deploy again."] });
        throw new WriterError("limit");
      }
      const [result] = await db.insert(operation).values({key,state:"budget",units}).onConflictDoUpdate({
        target:operation.key,
        set:{units:sql`${operation.units} + ${units}::int`},
        setWhere:sql`${operation.units} + ${units}::int <= ${cap*1000}::int`,
      }).returning({spent:operation.units});
      const pounds = "£" + (cap / 100).toFixed(2);
      if (!result) {
        await alertAdmins("ai-limit", { title: "Setwise has reached today's AI limit", lines: [`Today's limit of ${pounds} has been used, so no more papers can be written until midnight. Credits are returned for any paper that couldn't finish.`, "To allow more today, raise AI_DAILY_LIMIT_PENCE and deploy again. If the use looks wrong, pause paper writing first."] });
        throw new WriterError("limit");
      }
      if (result.spent >= cap * 800 && result.spent - units < cap * 800) {
        await alertAdmins("ai-80", { title: "Setwise has used 80% of today's AI limit", lines: [`Papers will stop being written if today's estimate reaches ${pounds}.`] });
      }
      return async actual => {
        if (actual === null) {
          await db.insert(operation).values({ key: unsureKey(key), state: "budget-unsure", units })
            .onConflictDoUpdate({ target: operation.key, set: { units: sql`${operation.units} + ${units}::int` } });
          return;
        }
        await recordCost(chargeId,actual);
        await db.update(operation).set({units:sql`${operation.units} + ${Math.ceil(actual*1000)-units}::int`}).where(eq(operation.key,key));
      };
    },
  };
}
