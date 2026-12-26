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
    await on.getByRole("radio", { name: "Edit", exact: true }).click();
    await on.locator("aside textarea:visible").first().fill(words);
  };
  step("unsaved edits survive links, the back button and reloading");
  await page.goto(url + "/library");
  await page.locator('a[href="' + new URL(paper).pathname + '"]').first().click();
  await page.waitForURL(paper);
  await openEditor("Words I have not saved yet.");
  for (const name of ["Download", "Share", "Make another like this", "Back to All papers"]) {
    await page.getByRole("link", { name }).first().click();
    await says(/Save or discard your changes before leaving/);
    assert.equal(page.url(), paper);
  }
  await page.goBack();
  await page.waitForURL(url + "/library");
  await page.goForward();
  await says(/We kept the changes you hadn't saved/);
  assert.equal(await page.locator("aside textarea:visible").first().inputValue(), "Words I have not saved yet.");
  let asked = 0;
  page.on("dialog", dialog => { asked++; void dialog.accept(); });
  await page.locator("aside textarea:visible").first().press("End");
  await page.reload();
  assert.equal(asked, 1);
  await says(/We kept the changes you hadn't saved/);

  step("an expired sign-in keeps the edit");
  await context.clearCookies();
  await button("Save changes").click();
  await says(/signed out/);
  await context.addCookies(cookies);
  await button("Save changes").click();
  await says(/Saved. Your change/);
  await page.reload();
  await sheet.getByText("Words I have not saved yet.").waitFor();
  assert.equal(await page.getByText(/We kept the changes/).count(), 0);

  step("two tabs editing one question");
  const other = await context.newPage();
  await other.goto(paper);
  await openEditor("From the first tab.");
  await openEditor("From the second tab.", other);
  await button("Save changes").click();
  await says(/Saved. Your change/);
  await button("Save changes", other).click();
  await other.locator("aside [role=alert]").waitFor();
  assert.equal(await other.locator("aside textarea:visible").first().inputValue(), "From the second tab.");
  await other.close();
  await page.reload();
  await sheet.getByText("From the first tab.").waitFor();

  step("remaking without a connection or a sign-in");
  await button("Fix question 1").click();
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
