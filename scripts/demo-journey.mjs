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
  env: { ...process.env, DATABASE_URL: "", RESEND_API_KEY: "", STRIPE_SECRET_KEY: "", GOOGLE_CLIENT_ID: "", MICROSOFT_CLIENT_ID: "",
    NEXT_PUBLIC_PLAUSIBLE_DOMAIN: "", NEXT_PUBLIC_SENTRY_DSN: "", PGLITE_DIR: "memory://" },
  stdio: ["ignore", "ignore", "pipe"],
});
let browser;
let page;
let navigationWarnings = 0;
server.stderr.on("data", value => {
  const lines = value.toString();
  if (lines.includes("encountered uncached data")) {
    navigationWarnings++;
    console.error("Slow navigation", stage);
  }
  if (lines.includes("Error:") && !lines.includes("encountered uncached data")) console.error(lines.split("\n")[0].split("?")[0].slice(0, 120));
});
const capture = async name => {
  if (process.env.DEMO_SCREENSHOTS) await page.screenshot({ path: process.env.DEMO_SCREENSHOTS + "/" + name + ".png" });
};
const fits = async name => {
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  assert.equal(overflow, 0, name + " overflow " + overflow);
};
let stage = "server";
const step = name => { stage = name; console.log("Demo:",name); };
try {
  for (let i=0;i<80;i++) {
    if (await fetch(url+"/sign-in").then(r=>r.ok).catch(()=>false)) break;
    await delay(1000);
  }
  const executablePath = process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH;
  browser = await chromium.launch(executablePath ? { executablePath, headless: true } : { channel: "chrome", headless: true });
  page = await browser.newPage({viewport:{width:390,height:844},reducedMotion:"reduce"});
  page.setDefaultTimeout(35000);
  const button = name => page.getByRole("button",{name,exact:true});
  const radio = name => page.getByRole("radio",{name,exact:true});
  const paper = page.getByRole("article",{name:"Question paper"});
  const guide = async (on, check = async () => {}) => {
    for (const title of ["Which exam is it for?","What have you taught them?","How long have you got?","How should it look?"]) {
      await on.getByRole("heading",{name:title,exact:true}).waitFor();
      await check(title);
      await on.getByRole("button",{name:"OK",exact:true}).click();
    }
    await on.getByRole("button",{name:"Write my paper",exact:true}).waitFor();
  };
  step("email link");
  await page.goto(url+"/");
  await page.waitForLoadState("networkidle");
  await fits("opening page");
  await capture("opening-phone");
  await page.locator("#email").fill("demo@example.invalid");
  await page.locator('button[type="submit"]').click();
  const signIn = page.getByRole("link",{name:/Open the sign-in link/});
  await signIn.waitFor();
  assert.equal(new URL(page.url()).search, "");
  const isolated = await browser.newPage();
  await isolated.goto(url + "/check-email");
  assert.doesNotMatch(await isolated.content(), /demo@example.invalid|magic-link\/verify/);
  await isolated.close();
  await signIn.click();
  step("onboarding");
  await page.locator("#displayName").fill("Test Teacher");
  await page.getByRole("searchbox",{name:"Search subjects"}).fill("software a2");
  await page.waitForFunction(() => document.querySelectorAll('[aria-label="Subjects"] input[type="checkbox"]').length === 1);
  await page.getByRole("checkbox",{name:/Software Systems Development/}).check();
  await page.getByRole("checkbox",{name:/I agree to the terms of use/}).check();
  await button("Continue").click();
  step("first paper guide");
  await guide(page, fits);
  await capture("guide-phone");
  await delay(600);
  step("write");
  await fits("paper form");
  await button("Write my paper").press("Enter");
  await paper.waitFor();
  const first = page.url();
  assert.match(first,/\/papers\/[\w-]+$/);
  const overflow = await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth);
  console.log("Mobile overflow in pixels",overflow);
  assert.equal(overflow,0);
  await page.evaluate(() => window.scrollTo(0, 0));
  await capture("review-phone");
  for (const bar of [page.locator("header.sw-navigation:visible"), page.locator("nav.sw-navigation:visible")]) {
    assert.equal(await bar.evaluate(el => getComputedStyle(el).backgroundColor), "rgb(255, 255, 255)");
  }
  await page.setViewportSize({width: 1440, height: 930});
  await fits("desktop review");
  await capture("review-desktop");
  await page.setViewportSize({width: 390, height: 844});
  step("edit");
  const fix = button("Fix question 1");
  await fix.press("Enter");
  await radio("Edit").waitFor();
  assert.equal(await radio("Edit").evaluate(el => document.activeElement === el), true);
  assert.equal(await radio("Edit").getAttribute("aria-checked"), "true");
  await fits("editing");
  await capture("editor-phone");
  assert.equal(await page.evaluate(() => {
    const rect = document.activeElement.getBoundingClientRect();
    return rect.top >= 68 && rect.bottom <= innerHeight - 78;
  }), true);
  await page.getByLabel("Wording (a)").fill("Explain one specific effect on the workshop.");
  await button("Save changes").click();
  await page.getByText(/Saved. Your change/).waitFor();
  await page.reload();
  await paper.getByText(/specific effect on the workshop/).waitFor();
  step("graph editor");
  await button("Fix question 1").click();
  await button("Add a graph, table or diagram").click();
  await button("Line graph").click();
  const editor = page.locator("dialog[open]");
  const point = editor.locator('[data-handle="point-0-1"]');
  const before = await point.getAttribute("aria-label");
  await point.press("ArrowUp");
  const after = await point.getAttribute("aria-label");
  assert.notEqual(after, before);
  await editor.getByRole("button", { name: "Undo" }).click();
  assert.equal(await point.getAttribute("aria-label"), before);
  await editor.getByRole("button", { name: "Redo" }).click();
  await fits("graph editor");
  await capture("graph-editor-phone");
  await editor.getByRole("button", { name: "Done" }).click();
  await button("Save changes").click();
  await page.getByText(/Saved. Your change/).waitFor();
  await page.reload();
  await paper.getByRole("button", { name: "Edit graph" }).click();
  assert.equal(await point.getAttribute("aria-label"), after);
  await editor.getByRole("button", { name: "Cancel" }).click();
  await editor.waitFor({ state: "detached" });
  await page.reload();
  step("remake");
  await button("Fix question 1").click();
  await radio("Remake").click();
  await button("Remake question 1").click();
  await page.getByText(/Done. The old version/).waitFor();
  step("version B");
  await page.goto(first+"/version-b");
  await page.locator('button[form="vb"]').click();
  await paper.waitFor();
  assert.notEqual(first,page.url());
  step("new paper from the same tab");
  const written = [];
  for (let i = 0; i < 2; i++) {
    await page.locator('a[href="/papers/new"]:visible').first().click();
    await page.locator('button:visible', { hasText: "Write my paper" }).click();
    await page.waitForURL(address => /^\/papers\/[\w-]{20,}$/.test(address.pathname));
    await page.locator('article[aria-label="Question paper"]:visible').waitFor();
    written.push(page.url());
  }
  assert.notEqual(written[0], written[1]);
  step("prepare another paper without writing");
  const posts = [];
  const watch = request => {
    if (request.method() === "POST" && request.headers()["next-action"]) posts.push(request.url());
  };
  page.on("request", watch);
  await page.getByRole("link", { name: "Make another like this", exact: true }).press("Enter");
  await button("Write my paper").waitFor();
  await page.getByText(/ask for fresh questions/).waitFor();
  assert.equal(new URL(page.url()).searchParams.get("like"), new URL(written[1]).pathname.split("/").pop());
  assert.equal(await page.locator("input#marks:visible").inputValue(), "10");
  assert.equal(await page.locator("input#minutes:visible").inputValue(), "10");
  assert.deepEqual(posts, []);
  page.off("request", watch);
  await page.goBack();
  await paper.waitFor();
  assert.equal(page.url(), written[1]);
  step("preview the printed pages");
  await page.goto(first);
  await page.getByRole("link", { name: "Preview", exact: true }).click();
  await page.waitForURL(first + "/preview");
  const shown = (design, noun = "Question paper") => page.waitForFunction(([design, noun]) => {
    const sheet = document.querySelector('main canvas[aria-label^="' + noun + ', page 1 of"]');
    return document.querySelector('main [role="status"]')?.textContent.endsWith(" in " + design) && sheet?.dataset.drawn?.includes("design=" + design.toLowerCase());
  }, [design, noun]);
  const inked = () => page.locator("main canvas[data-drawn]").first().evaluate(sheet => {
    const { data } = sheet.getContext("2d").getImageData(0, 0, sheet.width, sheet.height);
    let dark = 0;
    for (let i = 0; i < data.length; i += 4) if (data[i + 1] < 128) dark++;
    return dark / (data.length / 4);
  });
  await shown("Minimal");
  const plain = await inked();
  assert.ok(plain > 0.005, "The preview page is blank: " + plain);
  await fits("preview");
  await capture("preview-phone");
  await radio("Crossword").check({ force: true });
  await shown("Crossword");
  const crossword = await inked();
  assert.ok(crossword > plain * 2, "The preview did not change design: " + plain + " to " + crossword);
  await radio("Mark scheme").click();
  await shown("Crossword", "Mark scheme");
  await page.reload();
  await shown("Crossword");
  step("preview with no connection");
  await page.route("**/file?*", route => route.abort());
  await radio("Flap").check({ force: true });
  await page.getByText(/pages couldn't be loaded/).waitFor();
  await page.unroute("**/file?*");
  await button("Try again").click();
  await shown("Flap");
  await page.route("**/preview", route => route.request().method() === "POST" ? route.abort() : route.continue());
  await radio("Minimal").check({ force: true });
  await page.getByText(/design couldn't be saved/).waitFor();
  assert.equal(await radio("Flap").isChecked(), true);
  await shown("Flap");
  await page.unroute("**/preview");
  await page.setViewportSize({ width: 1366, height: 768 });
  await fits("desktop preview");
  await capture("preview-desktop");
  await page.setViewportSize({ width: 390, height: 844 });
  step("download");
  for (const [format,signature] of [["pdf","%PDF"],["docx","PK"]]) {
    const res = await page.request.get(first.replace("/papers/","/api/papers/")+"/file?what=both&large=1&format="+format);
    assert.equal(res.status(),200);
    assert.equal((await res.body()).subarray(0,signature.length).toString(),signature);
  }
  step("share a file without Classroom or a department");
  await page.goto(first + "/share");
  await page.getByRole("link", { name: "Paper PDF", exact: true }).waitFor();
  assert.equal(await radio("Paper file").getAttribute("aria-checked"), "true");
  assert.doesNotMatch(await page.locator("main").innerText(), /sign-in details|app's settings/);
  for (const name of ["Paper PDF", "Paper Word file"]) {
    const file = page.getByRole("link", { name, exact: true });
    const address = new URL(await file.getAttribute("href"), url);
    assert.equal(address.searchParams.get("what"), "paper");
    const download = page.waitForEvent("download");
    await file.press("Enter");
    assert.equal(await (await download).failure(), null);
  }
  await fits("share files");
  step("department");
  await page.goto(url+"/department");
  await page.locator("#name").fill("Demo team");
  await button("Set up the department").click();
  await page.locator("#emails").waitFor();
  await page.getByText("Department members").waitFor();
  await fits("department");
  await capture("department-phone");
  await page.setViewportSize({width: 1440, height: 930});
  await fits("desktop department");
  await capture("department-desktop");
  await page.setViewportSize({width: 390, height: 844});
  step("share and hold back answers");
  await page.goto(first+"/share");
  await button("Save sharing").waitFor();
  assert.equal(await radio("Department").getAttribute("aria-checked"), "true");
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
  await stranger.getByRole("checkbox",{name:/I agree to the terms of use/}).check();
  await stranger.getByRole("button",{name:"Continue",exact:true}).click();
  await guide(stranger);
  assert.equal((await stranger.request.get(api+"/status")).status(),404);
  assert.equal((await stranger.request.get(api+"/file?what=both")).status(),404);
  const hits = await (await stranger.request.get(url+"/api/search")).json();
  assert.equal(hits.some(hit => hit.href === new URL(first).pathname),false);
  assert.equal((await stranger.request.get(url + "/api/auth/organization/list")).status(), 404);
  await stranger.close();
  assert.equal(navigationWarnings, 0, "Unexpected navigation delays");
  step("complete");
} catch (error) {
  if (page) await capture("failure").catch(() => {});
  if (process.env.DEMO_SCREENSHOTS) console.error(error.message?.slice(0, 450));
  console.error("Failure at",stage,error.name,error.stack?.split("\n").filter(s => s.includes("demo-journey.mjs:")).at(-1)?.match(/mjs:\d+/)?.[0]);
  process.exitCode = 1;
} finally {
  await browser?.close();
  server.kill("SIGTERM");
}
