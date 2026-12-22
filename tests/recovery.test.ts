import { readFileSync } from "node:fs";
import { eq } from "drizzle-orm";
import { beforeAll, beforeEach, expect, it, vi } from "vitest";
import * as z from "zod/v4";

const f = vi.hoisted(() => {
  process.env.PGLITE_DIR = "memory://";
  delete process.env.DATABASE_URL;
  process.env.STRIPE_WEBHOOK_SECRET = "test";
  process.env.STRIPE_PRICE_PRO = "price_pro";
  return { id: "", call: vi.fn(), create: vi.fn(), stripeSub: vi.fn(), pause: vi.fn() };
});
vi.mock("server-only", () => ({}));
vi.mock("next/cache", () => ({revalidatePath:vi.fn()}));
vi.mock("next/navigation", () => ({redirect:(url:string) => {throw new Error(url)}, notFound:() => {throw new Error("Not found")}}));
vi.mock("@/lib/session", () => ({requireTeacher:async () => ({user:{id:f.id,email:"test@example.invalid"}})}));
vi.mock("@/lib/email/send", () => ({sendEmail:async () => {}}));
vi.mock("@/lib/ai/demo", async importOriginal => ({ ...await importOriginal<typeof import("@/lib/ai/demo")>(), sleep:f.pause }));
vi.mock("@anthropic-ai/sdk", () => ({default: class { messages = {parse:f.call,create:f.call}; }}));
vi.mock("@/lib/stripe", () => ({
  stripeConfigured: () => true,
  stripe: () => ({
    checkout: {sessions:{create:f.create}},
    subscriptions: {retrieve:f.stripeSub},
    webhooks: {constructEventAsync:async () => ({type:"customer.subscription.deleted",data:{object:{id:"sub_old"}}})},
  }),
}));

const { db,dbReady } = await import("@/lib/db");
const { user } = await import("@/lib/db/auth-schema");
const { creditEvent, paper, paperVersion, subscription } = await import("@/lib/db/app-schema");
const { refund,recordCost } = await import("@/lib/credits");
const { report,editPart,remake } = await import("@/app/actions/papers");
const { runGeneration } = await import("@/lib/ai/generate");
const { structured } = await import("@/lib/ai/claude");
const { startCheckout } = await import("@/app/actions/billing");
const { POST } = await import("@/app/api/stripe/webhook/route");
const { sweepStalled } = await import("@/lib/papers/stalled");
const request = { board:"CCEA",subject:"ccea-business",level:"AS",unit:"AS 1",topics:["Motivation"],kind:"class-test" as const, minutes:20,marks:20,includeModelAnswers:true };
const old = new Date(Date.now()-600000);

beforeAll(dbReady,20000);
beforeEach(async () => {
  f.id = crypto.randomUUID();
  f.pause.mockReset();
  f.call.mockReset();
  f.create.mockReset().mockResolvedValue({url:"https://example.invalid"});
  process.env.ANTHROPIC_API_KEY = "dummy";
  await db.insert(user).values({id:f.id,name:"Teacher",email:f.id+"@example.invalid"});
});

async function setup(status = "queued") {
  const [row] = await db.insert(paper).values({userId:f.id,request,title:"Practice",kind:request.kind,status,updatedAt:old}).returning();
  const [charge] = await db.insert(creditEvent).values({paperId:row.id,userId:f.id,reason:"paper:class-test",amount:2}).returning();
  return {id:row.id,charge};
}

async function current(id:string) {
  return (await db.select().from(paper).where(eq(paper.id,id)))[0];
}

it("B1.1 limits parallel free replacements to one per question",async () => {
  const {id} = await setup();
  await runGeneration(id);
  await Promise.all([1,2,3].map(() => report(id,1,["Wrong fact"],"",true)));
  const versions = await db.select().from(paperVersion).where(eq(paperVersion.paperId,id));
  expect(versions.filter(v => v.byUser)).toHaveLength(1);
});

it("B1.2 a refunded worker cannot publish a late paper",async () => {
  const {id} = await setup("generating");
  await sweepStalled();
  expect((await current(id)).status).toBe("failed");
  await runGeneration(id);
  expect((await current(id)).status).toBe("failed");
});

it("B1.3 racing failure paths return the same charge only once",async () => {
  const {id,charge} = await setup();
  const input = {userId:f.id,paperId:id,amount:2,chargeId:charge.id};
  await Promise.all(["refund:failed","refund:stalled"].map(reason => refund({...input,reason})));
  const events = await db.select().from(creditEvent).where(eq(creditEvent.paperId,id));
  expect(events.map(x=>x.amount).sort()).toEqual([-2,2]);
});

it("B1.4 an edit during generation survives a remake", async () => {
  const {id} = await setup();
  await runGeneration(id);
  const gate = Promise.withResolvers<void>();
  const waiting = Promise.withResolvers<void>();
  f.pause.mockImplementationOnce(async () => { waiting.resolve(); await gate.promise; });
  const result = remake(id,1,"same");
  await waiting.promise;
  await editPart(id,2,"(a)","Keep this edit.");
  gate.resolve();
  await result;
  expect((await current(id)).content?.questions[1].parts[0].text).toBe("Keep this edit.");
});

it("B1.5 attributes the remake cost to one event only", async () => {
  const {id,charge} = await setup();
  const [second] = await db.insert(creditEvent).values({paperId:id,userId:f.id,reason:"remake",amount:1}).returning();
  await recordCost(second.id,9);
  const events = await db.select().from(creditEvent).where(eq(creditEvent.paperId,id));
  expect(events.find(e=>e.id===charge.id)?.costPence ?? 0).toBe(0);
  expect(events.find(e=>e.id===second.id)?.costPence).toBe(9);
});

it("B1.5 retains billed tokens on a refused paper", async () => {
  const {id,charge} = await setup();
  process.env.ANTHROPIC_API_KEY = "stub";
  f.call.mockResolvedValue({stop_reason:"refusal",content:[],usage:{output_tokens:10000}});
  await runGeneration(id);
  expect((await current(id)).status).toBe("failed");
  const [cost] = await db.select().from(creditEvent).where(eq(creditEvent.id,charge.id));
  expect(cost.costPence).toBe(8);
});

async function active() {
  await db.insert(subscription).values({referenceType:"user",referenceId:f.id,plan:"pro",status:"active",stripeSubscriptionId:"sub_current"});
}

it("B1.6 prevents repeat checkout for active teachers", async () => {
  await active();
  const form = new FormData();
  form.set("plan","pro");
  await startCheckout(form).catch(()=>{});
  expect(f.create).not.toHaveBeenCalled();
});

it("B1.6 ignores cancellation for an older subscription", async () => {
  await active();
  f.stripeSub.mockResolvedValue({ id:"sub_old",status:"canceled",customer:"cus",metadata:{referenceId:f.id,referenceType:"user"},items:{data:[{price:{id:"price_pro"}}]} });
  await POST(new Request("https://example.invalid",{method:"POST",headers:{"stripe-signature":"stub"}}));
  const [s] = await db.select().from(subscription).where(eq(subscription.referenceId,f.id));
  expect(s.stripeSubscriptionId).toBe("sub_current");
});

it("B1.7 recovers a queued paper after losing the request",async () => {
  const {id} = await setup();
  await sweepStalled();
  expect((await current(id)).status).toBe("ready");
});

it.each([["refusal","refusal"],["max_tokens","truncated"],["end_turn","schema"]])("B1.8 handles %s separately",async (stop,kind) => {
  f.call.mockResolvedValue({stop_reason:stop,usage:{},content:[]});
  await expect(structured(z.object({ok:z.boolean()}),"system","prompt",100,{pence:0})).rejects.toMatchObject({kind});
});

it("B1.9 derives subject labels in each paper delivery path", () => {
  for (const file of ["components/papers/paper-view.tsx","app/api/export/route.ts","app/api/papers/[id]/file/route.ts","app/actions/classroom.ts"]) {
    expect(readFileSync("src/"+file,"utf8").toLowerCase().includes("business studies"),file).toBe(false);
  }
});
