import { PGlite } from "@electric-sql/pglite";
import { drizzle } from "drizzle-orm/pglite";
import { migrate } from "drizzle-orm/pglite/migrator";
import { it,expect } from "vitest";
import { user } from "@/lib/db/auth-schema";
import { paper,creditEvent,paperVersion } from "@/lib/db/app-schema";
import { SAMPLE_PAPER } from "@/lib/sample-paper";

it("restores a migrated PGlite backup into a separate empty instance",async () => {
  const source = new PGlite("memory://");
  const db = drizzle(source);
  await migrate(db,{migrationsFolder:"drizzle"});
  const userId = "demo";
  await db.insert(user).values({id:userId,name:"Demo",email:"demo@example.invalid"});
  const [record] = await db.insert(paper).values({
    userId, title:"Backup drill", kind:"class-test", status:"ready",content:SAMPLE_PAPER,
    request:{subject:"ccea-business",unit:"AS 1",board:"CCEA",topics:["Motivation"],kind:"class-test",level:"AS",minutes:30,marks:20,includeModelAnswers:false},
  }).returning();
  await db.insert(paperVersion).values({paperId:record.id,label:"Original",content:SAMPLE_PAPER});
  await db.insert(creditEvent).values({userId,paperId:record.id,amount:2,reason:"paper:class-test"});
  const data = await source.dumpDataDir("none");
  await source.close();
  const target = new PGlite({loadDataDir:data});
  try {
    const restored = drizzle(target);
    await migrate(restored,{migrationsFolder:"drizzle"});
    expect((await restored.select().from(user))[0].id).toBe(userId);
    expect((await restored.select().from(paper))[0]).toEqual(record);
    expect((await restored.select().from(creditEvent))[0].amount).toBe(2);
    expect((await restored.select().from(paperVersion))[0].content).toEqual(SAMPLE_PAPER);
  } finally {
    await target.close();
  }
},30000);
