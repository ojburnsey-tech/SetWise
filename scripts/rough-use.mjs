import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { createRequire } from "node:module";
import { setTimeout as delay } from "node:timers/promises";

if (process.env.CI !== "true" || process.env.DATABASE_URL || process.env.RESEND_API_KEY || !process.env.ANTHROPIC_API_KEY?.includes("dummy")) {
  throw new Error("Use an isolated CI runner with demo settings.");
}
const { chromium } = createRequire(import.meta.url)("playwright-core");
const url = "http://localhost:3000";
const server = spawn(process.execPath, ["node_modules/next/dist/bin/next", "dev", "--hostname", "127.0.0.1"], {
  env: { ...process.env, DATABASE_URL: "", RESEND_API_KEY: "", STRIPE_SECRET_KEY: "", GOOGLE_CLIENT_ID: "", MICROSOFT_CLIENT_ID: "",
    NEXT_PUBLIC_PLAUSIBLE_DOMAIN: "", NEXT_PUBLIC_SENTRY_DSN: "", PGLITE_DIR: "memory://" },
  stdio: "ignore",
});
let browser;
let page;
let stage = "server";
const step = name => { stage = name; console.log("Rough use:", name); };
try {
  for (let i = 0; i < 80; i++) {
    if (await fetch(url + "/sign-in").then(r => r.ok).catch(() => false)) break;
    await delay(1000);
  }
  const executablePath = process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH;
  browser = await chromium.launch({ headless: true, env: { ...process.env, LC_ALL: "C.UTF-8" }, ...(executablePath ? { executablePath } : { channel: "chrome" }) });
  const context = await browser.newContext({ viewport: { width: 1366, height: 768 }, reducedMotion: "reduce" });
  context.setDefaultTimeout(35000);
  page = await context.newPage();
  const button = (name, on = page) => on.getByRole("button", { name, exact: true });
  const says = (words, on = page) => on.getByText(words).first().waitFor();
  const drop = async (path, on = page) => {
    await on.route("**" + path, route => route.request().method() === "POST" ? route.abort() : route.continue());
  };

  step("sign up");
  await page.goto(url + "/");
  await page.waitForLoadState("networkidle");
  await page.locator("#email").fill("rough@example.invalid");
  await page.locator('button[type="submit"]').click();
  await page.getByRole("link", { name: /Open the sign-in link/ }).click();
  await page.locator("#displayName").fill("Hasty Teacher");
  await page.getByRole("searchbox", { name: "Search subjects" }).fill("software a2");
  await page.waitForFunction(() => document.querySelectorAll('[aria-label="Subjects"] input[type="checkbox"]').length === 1);
  await page.getByRole("checkbox", { name: /Software Systems Development/ }).check();
  await page.getByRole("checkbox", { name: /I agree to the terms of use/ }).check();
  await drop("/onboarding*");
  await button("Continue").click();
  await says(/couldn't confirm that went through/);
  assert.equal(await page.locator("#displayName").inputValue(), "Hasty Teacher");
  await page.unroute("**/onboarding*");
  await button("Continue").click();
  await page.getByRole("link", { name: "Skip the guide" }).click();

  step("a dropped connection keeps the new paper form");
  await page.waitForURL(url + "/papers/new");
  await page.getByText("More options", { exact: true }).click();
  await page.locator("#title").fill("Élasticité: révision");
  await drop("/papers/new*");
  await button("Write my paper").click();
  await says(/couldn't confirm that went through/);
  assert.equal(await page.locator("#title").inputValue(), "Élasticité: révision");
  await page.unroute("**/papers/new*");
  await button("Write my paper").dblclick();
  await page.waitForURL(/\/papers\/[\w-]{20,}$/);
  const paper = page.url();
  const sheet = page.getByRole("article", { name: "Question paper" });
  await sheet.waitFor();
  const cookies = await context.cookies();

  const openEditor = async (words, on = page) => {
    await button("Fix question 1", on).click();
    await on.getByLabel("Wording (a)").fill(words);
  };
  const state = (kind, on = page) => on.locator('[data-save="' + kind + '"]:visible').first().waitFor();
  const lost = new URL(paper).pathname;
  step("an edit that can't save survives links, the back button and reloading");
  await page.goto(url + "/library");
  await page.locator('a[href="' + lost + '"]').first().click();
  await page.waitForURL(paper);
  await drop("/*");
  await openEditor("Words that could not save yet.");
  await state("failed");
  for (const name of ["Download", "Share", "Make another like this", "Back to All papers"]) {
    await page.getByRole("link", { name }).first().click();
    await says(/last change hasn.t saved yet/);
    assert.equal(page.url(), paper);
  }
  await page.goBack();
  await page.waitForURL(url + "/library");
  await page.goForward();
  await page.waitForURL(paper);
  assert.equal(await page.getByLabel("Wording (a)").innerText(), "Words that could not save yet.");
  let asked = 0;
  page.on("dialog", dialog => { asked++; void dialog.accept(); });
  await page.getByLabel("Wording (a)").press("End");
  await page.reload();
  assert.equal(asked, 1);
  await sheet.getByText("Words that could not save yet.").first().waitFor();
  await page.unroute("**/*");
  await state("saved");
  await page.reload();
  await sheet.getByText("Words that could not save yet.").first().waitFor();

  step("an expired sign-in keeps the edit and saves it afterwards");
  await context.clearCookies();
  await openEditor("Typed while signed out.");
  await state("signedOut");
  await says(/signed out/);
  await context.addCookies(cookies);
  await page.evaluate(() => window.dispatchEvent(new Event("focus")));
  await state("saved");
  await page.reload();
  await sheet.getByText("Typed while signed out.").first().waitFor();

  step("undo and redo by keyboard");
  await openEditor("A change to take back.");
  await state("saved");
  await button("Done").click();
  await page.locator("body").press("Control+z");
  await sheet.getByText("Typed while signed out.").first().waitFor();
  await page.locator("body").press("Control+Shift+z");
  await sheet.getByText("A change to take back.").first().waitFor();

  step("two tabs changing one question");
  const other = await context.newPage();
  await other.goto(paper);
  await drop("/*", other);
  await openEditor("From the second tab.", other);
  await state("failed", other);
  await openEditor("From the first tab.");
  await state("saved");
  await other.unroute("**/*");
  await other.evaluate(() => window.dispatchEvent(new Event("online")));
  await other.getByRole("alertdialog").waitFor();
  assert.equal(await other.getByLabel("Wording (a)").innerText(), "From the second tab.");
  await button("Use the other one", other).click();
  await other.getByRole("article", { name: "Question paper" }).getByText("From the first tab.").first().waitFor();
  await other.close();
  await page.reload();
  await sheet.getByText("From the first tab.").first().waitFor();

  step("remaking without a connection or a sign-in");
  await button("Fix question 1").click();
  await page.getByRole("radio", { name: "Remake" }).click();
  await drop(new URL(paper).pathname);
  await button("Remake question 1").click();
  await says(/couldn't confirm that went through/);
  await page.unroute("**" + new URL(paper).pathname);
  await context.clearCookies();
  await button("Remake question 1").click();
  await says(/signed out/);
  assert.equal(page.url(), paper);
  await context.addCookies(cookies);

  step("a class form keeps what was typed");
  await page.goto(url + "/classes/new");
  await page.locator("#name").fill("13B Économie");
  await page.locator("#pupils").fill("61");
  await page.locator("form").filter({ has: page.locator("#pupils") }).evaluate(form => { form.noValidate = true; });
  await button("Add class").click();
  await page.locator("main [role=alert]").first().waitFor();
  assert.equal(await page.locator("#name").inputValue(), "13B Économie");
  await page.locator("#pupils").fill("22");
  await context.clearCookies();
  await button("Add class").click();
  await says(/signed out/);
  assert.equal(await page.locator("#name").inputValue(), "13B Économie");
  await context.addCookies(cookies);
  await button("Add class").click();
  await page.waitForURL(/\/classes\/[\w-]{20,}/);

  step("simple forms keep what was typed");
  await page.goto(paper + "/settings");
  await page.locator("#title").fill("Élasticité: l'épreuve");
  await drop("/settings");
  await button("Save title").click();
  await says(/couldn't confirm that went through/);
  assert.equal(await page.locator("#title").inputValue(), "Élasticité: l'épreuve");
  await page.unroute("**/settings");
  await button("Save title").click();
  await page.waitForFunction(() => document.querySelector(".app-bar-paper")?.textContent.includes("l'épreuve"));

  step("downloads say what went wrong and keep accents");
  await page.goto(paper + "/download");
  const file = page.getByRole("link", { name: "Download PDF" });
  await context.clearCookies();
  await file.click();
  await says(/signed out/);
  await context.addCookies(cookies);
  await page.route("**/file?*", route => route.abort());
  await file.click();
  await says(/didn't finish downloading/);
  await page.unroute("**/file?*");
  let files = 0;
  page.on("download", () => files++);
  const saved = page.waitForEvent("download");
  await file.dblclick();
  assert.equal((await saved).suggestedFilename(), "Élasticité l'épreuve.pdf");
  await delay(1500);
  assert.equal(files, 1);

  step("one very long word on every paper screen");
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(paper + "/settings");
  await page.locator("#title").fill("Donaudampfschifffahrtselektrizitaetenhauptbetriebswerkbauunterbeamtengesellschaft");
  await button("Save title").click();
  await page.waitForFunction(() => document.querySelector(".app-bar-paper")?.textContent.includes("Donaudampf"));
  for (const screen of ["", "/preview", "/copies", "/share", "/download", "/mark-scheme", "/marking", "/history", "/change", "/version-b"]) {
    await page.goto(paper + screen);
    await page.locator(".app-bar-paper:visible").first().waitFor();
    await page.waitForLoadState("networkidle");
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), 0, "Sideways scrolling on " + (screen || "the paper"));
    const cut = await page.evaluate(() => [...document.querySelectorAll("main p, main h1, main h2")].find(el => el.getBoundingClientRect().right > innerWidth + 2 && getComputedStyle(el).textOverflow !== "ellipsis")?.textContent.slice(0, 60));
    assert.equal(cut, undefined, "Text cut off on " + (screen || "the paper"));
  }
  step("complete");
} catch (error) {
  if (process.env.DEMO_SCREENSHOTS) await page?.screenshot({ path: process.env.DEMO_SCREENSHOTS + "/rough-failure.png" }).catch(() => {});
  console.error("Failure at", stage, String(error?.stack ?? error).slice(0, 900));
  process.exitCode = 1;
} finally {
  await browser?.close();
  server.kill();
}
