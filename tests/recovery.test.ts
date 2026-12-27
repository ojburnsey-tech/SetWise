import { readFileSync } from "node:fs";
import { eq } from "drizzle-orm";
import { beforeAll, beforeEach, expect, it, vi } from "vitest";
import * as z from "zod/v4";

const f = vi.hoisted(() => {
  process.env.PGLITE_DIR = "memory://";
  delete process.env.DATABASE_URL;
  process.env.STRIPE_WEBHOOK_SECRET = "test";
  process.env.STRIPE_PRICE_PRO = "price_pro";
  Object.assign(process.env, {
    LEGAL_NAME: "Example Trader", LEGAL_ADDRESS: "1 Example Street, Belfast", LEGAL_PHONE: "028 9000 0000", LEGAL_ICO_NUMBER: "ZA000000",
    LEGAL_DATABASE_HOST: "Example Host", LEGAL_DATABASE_REGION: "United Kingdom", NEXT_PUBLIC_SUPPORT_EMAIL: "help@example.invalid",
  });
  return { post:vi.fn(),schedule:vi.fn(),token:vi.fn(),id: "", call: vi.fn(), create: vi.fn(), stripeSub: vi.fn(), pause: vi.fn() };
});
vi.mock("server-only", () => ({}));
vi.mock("next/cache", () => ({revalidatePath:vi.fn()}));
vi.mock("next/navigation", () => ({redirect:(url:string) => {throw new Error(url)}, notFound:() => {throw new Error("Not found")}}));
vi.mock("@/lib/session", () => ({requireTeacher:async () => ({user:{id:f.id,email:"test@example.invalid"}})}));
vi.mock("@/lib/email/send", () => ({sendEmail:async () => {}}));
vi.mock("@/lib/ai/demo", async importOriginal => ({ ...await importOriginal<typeof import("@/lib/ai/demo")>(), sleep:f.pause }));
vi.mock("@anthropic-ai/sdk", () => ({default: class { messages = {parse:f.call,create:f.call}; }}));
vi.mock("@/lib/export/pdf",()=>({renderPdf:async()=>new Uint8Array([1])}));
vi.mock("@/lib/google",()=>({
  googleToken:f.token,uploadPdf:async()=>"file",postAssignment:f.post,scheduleMaterial:f.schedule,
  londonToUtc:()=>new Date(Date.now()+600000),
}));
vi.mock("@/lib/stripe", () => ({
  stripeConfigured: () => true,
  stripe: () => ({
    checkout: {sessions:{create:f.create,retrieve:async()=>({status:"open",url:"https://example.invalid"})}},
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
const { model,structured } = await import("@/lib/ai/claude");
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
  process.env.AI_SECOND_CHECK = "off";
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
  form.set("agree","on");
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

it("uses UK midnight across both clock changes and the April term boundary", async () => {
  const {weekStart,nextWeekStart,currentMonth} = await import("@/lib/credits");
  expect(weekStart(new Date("2026-03-29T23:10Z")).toISOString()).toBe("2026-03-29T23:00:00.000Z");
  expect(nextWeekStart(new Date("2026-10-24T15:00Z")).toISOString()).toBe("2026-10-26T00:00:00.000Z");
  expect(currentMonth(new Date("2026-06-30T22:59Z")).name).toBe("June");
  const july = currentMonth(new Date("2026-06-30T23:00Z"));
  expect([july.name,july.start.toISOString(),july.end.toISOString()]).toEqual(["July","2026-06-30T23:00:00.000Z","2026-07-31T23:00:00.000Z"]);
});

it("redacts both keys and model answers before serialising a held paper",async()=>{
  const {organization} = await import("@/lib/db/auth-schema");
  const {getPaperFor} = await import("@/lib/queries");
  const {id} = await setup();
  await runGeneration(id);
  const org = crypto.randomUUID();
  await db.insert(organization).values({id:org,name:"Demo",slug:org,createdAt:new Date()});
  await db.update(paper).set({organizationId:org,sharedWithDepartment:true,hideMarkSchemeUntil:new Date(Date.now()+86400000)}).where(eq(paper.id,id));
  const owner = (await getPaperFor(id,f.id)).paper.content!;
  expect(owner.questions[0].modelAnswer).toBeTruthy();
  const colleague = (await getPaperFor(id,"colleague",org)).paper.content!;
  expect(colleague.questions.every(q=>q.markScheme.length===0 && !q.modelAnswer)).toBe(true);
  await expect(getPaperFor(id,"former",null)).rejects.toThrow();
});

it("rejects a third paper before charging and stops parallel work over the budget",async()=>{
  await setup();
  await setup();
  const {spend} = await import("@/lib/credits");
  const create = vi.fn(async()=>({result:null}));
  expect((await spend({userId:f.id,amount:2,reason:"paper:class-test"},create)).ok).toBe(false);
  expect(create).not.toHaveBeenCalled();
  const {writerUsage} = await import("@/lib/ai/budget");
  vi.stubEnv("AI_DAILY_LIMIT_PENCE","100");
  const reserve = writerUsage("stub").reserve!;
  const results = await Promise.allSettled([reserve(60),reserve(60)]);
  vi.unstubAllEnvs();
  expect(results.filter(r=>r.status==="fulfilled")).toHaveLength(1);
});

it("persists only one checkout session on repeated submissions",async()=>{
  const form = new FormData();
  form.set("plan","pro");
  form.set("agree","on");
  f.create.mockResolvedValue({id:"cs_demo",url:"https://example.invalid"});
  await Promise.all([startCheckout(form).catch(()=>{}),startCheckout(form).catch(()=>{})]);
  expect(f.create).toHaveBeenCalledTimes(1);
});

it("rejects timeouts and rate limits without blind retries", async()=>{
  for (const [cause,kind] of [[{status:429},"rate"],[{name:"APIConnectionTimeoutError"},"timeout"]] as const) {
    f.call.mockRejectedValueOnce(cause);
    await expect(structured(z.object({ok:z.boolean()}),"system","prompt",100,{pence:0})).rejects.toMatchObject({kind});
  }
  expect(f.call).toHaveBeenCalledTimes(2);
});

it("repairs an invalid label once using the real generation and accounting path",async()=>{
  const {id} = await setup();
  await db.update(paper).set({request:{...request,marks:4,includeModelAnswers:false}}).where(eq(paper.id,id));
  const plan = {
    title:"Pay",instructions:["Answer the question."],
    caseStudies:[{title:"Keldoran",body:["Keldoran pays a fixed hourly rate."],tables:[]}],
    outline:[{number:1,caseStudyIndex:0,parts:[{label:"(a)",marks:4,commandWord:"Explain",topic:"Motivation",focus:"Pay",evidenceFor:null,evidenceAgainst:null}]}],
  };
  const q = {
    stem:null, modelAnswer:null, parts:[{label:"(a)",text:"Explain one benefit of time rates for Keldoran.",marks:4,answerLines:8}],
    markScheme:[{label:"(a)",marks:4,levels:null,guidance:["Explain predictable pay [2]","Relate to fixed hourly pay [2]"],calculation:null}],
  };
  const response = (data:unknown) => ({stop_reason:"end_turn",content:[{type:"text",text:JSON.stringify(data)}],usage:{input_tokens:500,output_tokens:1000}});
  process.env.ANTHROPIC_API_KEY = "stub";
  f.call.mockResolvedValueOnce(response(plan)).mockResolvedValueOnce(response({...q,parts:[{...q.parts[0],label:"(b)"}]})).mockResolvedValueOnce(response(q));
  await runGeneration(id);
  expect(f.call).toHaveBeenCalledTimes(3);
  const row = await current(id);
  expect(row.status).toBe("ready");
  expect(row.content?.questions[0].parts[0].label).toBe("(a)");
  expect(row.content?.questions[0].parts[0].topic).toBe("Motivation");
});

it("prevents duplicate Classroom posts and reports a failed second stage",async()=>{
  const {postToClassroom} = await import("@/app/actions/classroom");
  const {id} = await setup();
  await db.insert(subscription).values({referenceId:f.id,referenceType:"user",plan:"pro",status:"active"});
  await runGeneration(id);
  const form = new FormData();
  form.set("kind","assignment");
  form.set("title","Test");
  form.set("courseId","12345");
  form.set("dueDate","2030-01-10");
  form.set("markSchemeAfterDue","on");
  f.token.mockRejectedValueOnce(new Error("expired")).mockResolvedValue("test");
  f.post.mockResolvedValue({alternateLink:"https://example.invalid"});
  f.schedule.mockRejectedValueOnce(new Error("failed"));
  expect((await postToClassroom(id,undefined,form))?.error).toContain("expired");
  expect((await postToClassroom(id,undefined,form))?.error).toContain("Do not repost");
  expect((await postToClassroom(id,undefined,form))?.error).toContain("may already exist");
  expect(f.post).toHaveBeenCalledTimes(1);
});

it("blocks the shared pool when fewer seats than teachers remain",async()=>{
  const {organization,member} = await import("@/lib/db/auth-schema");
  const {spend} = await import("@/lib/credits");
  const org = crypto.randomUUID();
  const second = crypto.randomUUID();
  await db.insert(user).values({id:second,name:"Teacher",email:second+"@example.invalid"});
  await db.insert(organization).values({id:org,name:"Test",slug:org,createdAt:new Date()});
  await db.insert(member).values([f.id,second].map(userId=>({id:crypto.randomUUID(),userId,organizationId:org,role:"member",createdAt:new Date()})));
  await db.insert(subscription).values({referenceId:org,referenceType:"organization",plan:"school",status:"active",seats:1});
  const result = await spend({userId:f.id,organizationId:org,amount:1,reason:"paper:quiz"},async()=>({result:null}));
  expect(result.ok).toBe(false);
});

it("clears the payment failure on reconciliation and ignores duplicate cancellations",async()=>{
  const post = () => POST(new Request("https://example.invalid",{method:"POST",headers:{"stripe-signature":"stub"}}));
  const remote = (status:string) => ({id:"sub_old",status,created:1234,customer:"cus",metadata:{referenceId:f.id,referenceType:"user"},items:{data:[{price:{id:"price_pro"},quantity:1}]},cancel_at_period_end:false});
  const {getPlan} = await import("@/lib/credits");
  f.stripeSub.mockResolvedValue(remote("past_due"));
  await post();
  expect((await getPlan(f.id)).status).toBe("past_due");
  f.stripeSub.mockResolvedValue(remote("active"));
  await post();
  expect((await getPlan(f.id)).status).toBe("active");
  f.stripeSub.mockResolvedValue(remote("canceled"));
  await Promise.all([post(),post()]);
  expect((await getPlan(f.id)).plan).toBe("free");
  expect(await db.select().from(subscription).where(eq(subscription.referenceId,f.id))).toHaveLength(1);
});

it("uses generated wording instead of private edits in new and legacy remake calls", async () => {
  const {id} = await setup();
  await runGeneration(id);
  await editPart(id, 1, "(a)", "Private edit for pupil Alpha.");
  process.env.ANTHROPIC_API_KEY = "stub";
  f.call.mockResolvedValue({stop_reason:"refusal",content:[],usage:{output_tokens:0}});
  await remake(id,1,"harder");
  const content = (await current(id)).content!;
  const part = content.questions[0].parts[0];
  expect(part.text).toContain("pupil Alpha");
  delete part.originalText;
  delete part.topic;
  delete part.commandWord;
  await db.update(paper).set({content}).where(eq(paper.id,id));
  await remake(id,1,"easier");
  expect(f.call).toHaveBeenCalledTimes(2);
  expect(JSON.stringify(f.call.mock.calls)).not.toContain("pupil Alpha");
});

it("defaults to Sonnet 5.6 at medium effort and prices only known models", async () => {
  const saved = {model:process.env.ANTHROPIC_MODEL,input:process.env.AI_INPUT_USD_PER_MILLION,output:process.env.AI_OUTPUT_USD_PER_MILLION};
  delete process.env.ANTHROPIC_MODEL;
  delete process.env.AI_INPUT_USD_PER_MILLION;
  delete process.env.AI_OUTPUT_USD_PER_MILLION;
  try {
    const schema = z.object({ok:z.boolean()});
    const reply = {content:[{type:"text",text:'{"ok":true}'}],usage:{input_tokens:1_000_000,output_tokens:100_000}};
    f.call.mockResolvedValue({...reply,stop_reason:"end_turn"});
    const usage = {pence:0};
    await structured(schema,"system","prompt",100,usage);
    expect(model()).toBe("claude-sonnet-5-6");
    expect(f.call.mock.calls[0][0]).toMatchObject({model:"claude-sonnet-5-6",output_config:{effort:"medium"}});
    expect(usage.pence).toBeCloseTo(237);
    process.env.ANTHROPIC_MODEL = "claude-sonnet-5-5";
    await structured(schema,"system","prompt",100,{pence:0});
    process.env.ANTHROPIC_MODEL = "claude-opus-5-6";
    await expect(structured(schema,"system","prompt",100,{pence:0})).rejects.toMatchObject({kind:"limit"});
    expect(f.call).toHaveBeenCalledTimes(2);
    delete process.env.ANTHROPIC_MODEL;
    f.call.mockResolvedValue({...reply,stop_reason:"schema_enforcement_failed"});
    await expect(structured(schema,"system","prompt",100,{pence:0})).rejects.toMatchObject({kind:"schema"});
  } finally {
    for (const [key,value] of Object.entries({ANTHROPIC_MODEL:saved.model,AI_INPUT_USD_PER_MILLION:saved.input,AI_OUTPUT_USD_PER_MILLION:saved.output})) {
      if (value === undefined) delete process.env[key];
      else process.env[key] = value;
    }
  }
});

it("blocks generation before a writer call and restores the debit when paused", async () => {
  const { id } = await setup();
  vi.stubEnv("ANTHROPIC_API_KEY", "stub");
  vi.stubEnv("AI_DISABLED", "1");
  try {
    await runGeneration(id);
    expect(f.call).not.toHaveBeenCalled();
    expect(await current(id)).toMatchObject({ status: "failed", error: expect.stringMatching(/paused/) });
    const events = await db.select().from(creditEvent).where(eq(creditEvent.paperId, id));
    expect(events.map(event => event.amount).sort()).toEqual([-2, 2]);
  } finally {
    vi.unstubAllEnvs();
  }
});
