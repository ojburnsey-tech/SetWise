import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { createRequire } from "node:module";
import { setTimeout as delay } from "node:timers/promises";

if (process.env.CI !== "true" || process.env.DATABASE_URL || process.env.RESEND_API_KEY || !process.env.ANTHROPIC_API_KEY?.includes("dummy")) {
  throw new Error("Use an isolated CI runner with demo settings.");
}
const {chromium} = createRequire(import.meta.url)("playwright-core");
const url = "http://localhost:3000";
const server = spawn(process.execPath,["node_modules/next/dist/bin/next","dev","--hostname","127.0.0.1"],{
  env:{...process.env,PGLITE_DIR:".data/demo-"+crypto.randomUUID()},stdio:"ignore",
});
let browser;
let stage = "server";
const step = name => { stage = name; console.log("Demo:",name); };
try {
  for (let i=0;i<80;i++) {
    if (await fetch(url+"/sign-in").then(r=>r.ok).catch(()=>false)) break;
    await delay(1000);
  }
  browser = await chromium.launch({channel:"chrome",headless:true});
  const page = await browser.newPage({viewport:{width:390,height:844},reducedMotion:"reduce"});
  page.setDefaultTimeout(35000);
  const button = name => page.getByRole("button",{name,exact:true});
  const radio = name => page.getByRole("radio",{name,exact:true});
  const paper = page.getByRole("article",{name:"Question paper"});
  step("email link");
  await page.goto(url+"/sign-in");
  await page.waitForLoadState("networkidle");
  await page.locator("#email").fill("demo@example.invalid");
  await page.locator('button[type="submit"]').click();
  await page.getByRole("link",{name:/Open the sign-in link/}).click();
  step("onboarding");
  await page.locator("#displayName").fill("Test Teacher");
  await page.getByRole("searchbox",{name:"Search subjects"}).fill("software a2");
  await page.getByRole("checkbox",{name:/Software Systems Development/}).check();
  await button("Continue").click();
  step("write");
  await button("Write my paper").click();
  await paper.waitFor();
  const first = page.url();
  assert.match(first,/\/papers\/[\w-]+$/);
  const overflow = await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth);
  console.log("Mobile overflow in pixels",overflow);
  assert.equal(overflow,0);
  step("edit");
  await button("Fix question 1").click();
  await radio("Edit").click();
  await page.locator("aside textarea").first().fill("Explain one specific effect on the workshop.");
  await button("Save wording").click();
  await page.getByText(/Saved. Your change/).waitFor();
  await page.reload();
  await paper.getByText(/specific effect on the workshop/).waitFor();
  step("remake");
  await button("Fix question 1").click();
  await button("Remake question 1").click();
  await page.getByText(/Done. The old version/).waitFor();
  step("version B");
  await page.goto(first+"/version-b");
  await page.locator('button[form="vb"]').click();
  await paper.waitFor();
  assert.notEqual(first,page.url());
  step("download");
  for (const [format,signature] of [["pdf","%PDF"],["docx","PK"]]) {
    const res = await page.request.get(first.replace("/papers/","/api/papers/")+"/file?what=both&large=1&format="+format);
    assert.equal(res.status(),200);
    assert.equal((await res.body()).subarray(0,signature.length).toString(),signature);
  }
  step("department");
  await page.goto(url+"/department");
  await page.locator("#name").fill("Demo team");
  await button("Set up the department").click();
  await page.locator("#emails").waitFor();
  step("share and hold back answers");
  await page.goto(first+"/share");
  await radio("Department").click();
  await button("Save sharing").click();
  await page.waitForURL(/saved=department/);
  await page.goto(url+"/library?scope=department");
  await page.locator('a[href="'+new URL(first).pathname+'"]').first().waitFor();
  step("signed-out and unrelated teacher access");
  const stranger = await browser.newPage();
  stranger.setDefaultTimeout(35000);
  const api = first.replace("/papers/","/api/papers/");
  for (const path of [api+"/file?what=both",api+"/status",url+"/api/export",url+"/api/search"]) {
    assert.equal((await stranger.request.get(path)).status(),401);
  }
  await stranger.goto(url+"/sign-in");
  await stranger.waitForLoadState("networkidle");
  await stranger.locator("#email").fill("other@example.invalid");
  await stranger.locator('button[type="submit"]').click();
  await stranger.getByRole("link",{name:/Open the sign-in link/}).click();
  await stranger.locator("#displayName").fill("Other Teacher");
  await stranger.getByRole("searchbox",{name:"Search subjects"}).fill("business studies a2");
  await stranger.getByRole("checkbox",{name:/Business Studies/}).first().check();
  await stranger.getByRole("button",{name:"Continue",exact:true}).click();
  await stranger.getByRole("button",{name:"Write my paper"}).waitFor();
  assert.equal((await stranger.request.get(api+"/status")).status(),404);
  assert.equal((await stranger.request.get(api+"/file?what=both")).status(),404);
  const hits = await (await stranger.request.get(url+"/api/search")).json();
  assert.equal(hits.some(hit => hit.href === new URL(first).pathname),false);
  await stranger.close();
  step("complete");
} catch (error) {
  console.error("Failure at",stage,error.name,error.stack?.split("\n").filter(s => s.includes("demo-journey.mjs:")).at(-1)?.match(/mjs:\d+/)?.[0]);
  process.exitCode = 1;
} finally {
  await browser?.close();
  server.kill("SIGTERM");
}
