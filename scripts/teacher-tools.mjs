import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { createRequire } from "node:module";
import { writeFile } from "node:fs/promises";
import { setTimeout as delay } from "node:timers/promises";

const { CI, DATABASE_URL, RESEND_API_KEY, ANTHROPIC_API_KEY, PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH, SETWISE_EVIDENCE_DIR } = process.env;
if (CI !== "true" || DATABASE_URL || RESEND_API_KEY || !ANTHROPIC_API_KEY?.includes("dummy")) throw new Error("Use an isolated demo environment.");
const { chromium } = createRequire(import.meta.url)("playwright-core");
const url = "http://localhost:3000";
const server = spawn(process.execPath, ["node_modules/next/dist/bin/next","dev","--hostname","127.0.0.1"], {
  env: { ...process.env, PGLITE_DIR: "memory://" }, stdio: "ignore",
});
let browser;
let page;
let stage = "server";
function step(name) {
  stage = name;
  console.log("Test", name);
}

const phone = { width: 390, height: 844 };
const desktop = { width: 1440, height: 930 };
const button = name => page.getByRole("button", { name, exact: true });
const link = name => page.getByRole("link", { name, exact: true });
const heading = name => page.getByRole("heading", { name, exact: true });
const keyboard = async (node, key = "Enter") => {
  await node.focus();
  await node.press(key);
};

async function capture(name) {
  for (const [size, viewport] of [["desktop",desktop], ["phone",phone]]) {
    await page.setViewportSize(viewport);
    await page.evaluate(() => window.scrollTo(0, 0));
    await delay(150);
    const extra = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    assert.equal(extra, 0, name + " overflows at " + size);
    if (SETWISE_EVIDENCE_DIR) await page.screenshot({ path: SETWISE_EVIDENCE_DIR + "/" + name + "-" + size + ".png" });
  }
}

async function files(paper, suffix = "", formats = ["pdf","docx"]) {
  for (const format of formats) {
    const response = await page.request.get(paper.replace("/papers/", "/api/papers/") + "/file?what=both&format=" + format + suffix);
    assert.equal(response.status(), 200);
    const body = await response.body();
    assert.equal(body.subarray(0, format === "pdf" ? 4 : 2).toString(), format === "pdf" ? "%PDF" : "PK");
    if (SETWISE_EVIDENCE_DIR) await writeFile(SETWISE_EVIDENCE_DIR + "/" + stage + "." + format, body);
  }
}

async function signIn(email, name) {
  await page.goto(url + "/sign-in");
  await page.waitForLoadState("networkidle");
  await page.locator("#email").fill(email);
  await keyboard(page.locator('button[type="submit"]'));
  await keyboard(page.getByRole("link", { name: /Open the sign-in link/ }));
  await page.locator("#displayName").fill(name);
  await page.getByRole("searchbox", { name: "Search subjects" }).fill("business a2");
  await keyboard(page.getByRole("checkbox", { name: /Business Studies/ }), "Space");
  await keyboard(button("Continue"));
  await button("Write my paper").waitFor();
}

try {
  for (let i=0;i<80;i++) {
    if (await fetch(url + "/sign-in").then(r => r.ok).catch(() => false)) break;
    await delay(1000);
  }
  browser = await chromium.launch(PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH ? { executablePath: PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH } : { channel: "chrome" });
  page = await browser.newPage({ viewport: phone, reducedMotion: "reduce" });
  page.setDefaultTimeout(45000);
  step("sign-in");
  await signIn("tools@example.invalid", "Test Teacher");
  await keyboard(button("Write my paper"));
  const article = page.getByRole("article", { name: "Question paper" });
  await article.waitFor();
  const first = page.url();
  step("save");
  await keyboard(link("Paper tools"));
  await heading("Paper tools").waitFor();
  await keyboard(page.getByLabel("Save question 1", { exact: true }), "Space");
  await page.keyboard.press("Tab");
  assert.equal(await page.evaluate(() => document.activeElement.getAttribute("aria-label")), "Save question 2");
  await page.keyboard.press("Space");
  await page.locator("#tags").fill("Revision, September");
  await capture("keep");
  await keyboard(button("Save selected questions"));
  step("bank");
  await heading("Question bank").waitFor();
  await page.locator("#bank-search").fill("missing");
  await button("Clear search").waitFor();
  await keyboard(button("Clear search"));
  await page.locator("#bank-search").fill("SEPTEMBER");
  await page.getByText("2 of 2 shown").waitFor();
  const choices = page.getByRole("checkbox");
  assert.equal(await choices.count(), 2);
  await keyboard(choices.first(), "Space");
  await keyboard(choices.last(), "Space");
  await page.getByText("2 selected · 10 marks").waitFor();
  await keyboard(button("Move question 2 up"));
  await page.locator("#bank-title").fill("From my bank");
  await capture("bank");
  await keyboard(button("Build paper"));
  await heading("From my bank").waitFor();
  await article.waitFor();
  const built = page.url();
  assert.notEqual(first, built);
  await files(built);
  step("change");
  await page.goto(first + "/tools");
  await keyboard(link("Change a question"));
  await keyboard(page.getByRole("radio", { name: "Different topic or marks" }), "Space");
  await page.locator("#topic").selectOption({ index: 2 });
  await page.locator("#marks").selectOption("9");
  const changedTotal = 10 - Number((await page.locator("#target option:checked").textContent()).match(/(\d+) marks/)[1]) + 9;
  await page.getByText("Paper total · " + changedTotal + " marks").waitFor();
  await capture("change");
  await keyboard(button("Replace question · 1 credit"));
  await article.waitFor();
  await article.getByText(/Analyse two ways/).waitFor();
  assert.match(await article.innerText(), new RegExp("Total marks: " + changedTotal));
  await files(first);
  step("swap");
  await page.goto(first + "/change");
  const originalMarks = 10 + 9 - changedTotal;
  const originals = page.locator("#saved option");
  const text = await originals.allTextContents();
  const at = text.findIndex(t => t.startsWith(originalMarks + " marks"));
  assert.ok(at > 0);
  await page.locator("#saved").selectOption({ index: at });
  await keyboard(button("Swap question"));
  await article.waitFor();
  assert.match(await article.innerText(), /Total marks: 10/);
  step("copies");
  await page.goto(first + "/tools");
  await keyboard(link("Pupil copies"));
  const preview = page.getByRole("article", { name: "Pupil copy preview" });
  await preview.waitFor();
  const plain = page.getByRole("checkbox", { name: /Plainer wording/ });
  const large = page.getByRole("checkbox", { name: /Large print/ });
  const prompts = page.getByRole("checkbox", { name: /Extra prompts/ });
  await keyboard(large, "Space");
  await page.keyboard.press("Tab");
  assert.ok(await plain.evaluate(node => document.activeElement === node));
  await page.keyboard.press("Space");
  await keyboard(prompts, "Space");
  assert.match(await preview.innerText(), /Plan your answer/);
  assert.doesNotMatch(await preview.innerText(), /Model answer|Mark scheme/);
  await capture("copies");
  for (const [kind,format] of [["PDF","pdf"],["Word","docx"]]) {
    const target = new URL(await link(kind).getAttribute("href"), url);
    target.searchParams.set("what","both");
    const response = await page.request.get(target.href);
    assert.equal(response.status(),200);
    assert.match(response.headers()["content-disposition"],/large print - plain wording - with prompts/);
    assert.doesNotMatch(response.headers()["content-disposition"], /mark scheme/);
    if (SETWISE_EVIDENCE_DIR) await writeFile(SETWISE_EVIDENCE_DIR + "/copies." + format, await response.body());
    target.searchParams.set("v","obsolete");
    assert.equal((await page.request.get(target.href)).status(),409);
  }
  step("coverage");
  await page.goto(url + "/classes/new");
  await page.locator("#name").fill("Class coverage");
  await keyboard(button("Add class"));
  await heading("Class coverage").waitFor();
  const classUrl = page.url();
  await keyboard(link("Topic coverage"));
  await heading("Topic coverage for Class coverage").waitFor();
  await page.getByText(/^0 of \d+ topics in 0 papers$/).waitFor();
  const suggestion = page.getByRole("link", { name: /^Use / }).first();
  const topic = new URL(await suggestion.getAttribute("href"),url).searchParams.get("topic");
  await keyboard(suggestion);
  await button("Write my paper").waitFor();
  assert.equal(await page.getByRole("checkbox", { name: topic, exact: true }).isChecked(), true);
  await keyboard(page.getByRole("radio", { name: "Quiz", exact: true }), "Space");
  await keyboard(button("Write my paper"));
  await article.waitFor();
  const classPaper = page.url();
  await page.goto(classUrl + "/coverage");
  await page.getByText(/^1 of \d+ topics in 1 paper$/).waitFor();
  await capture("coverage");
  await keyboard(page.getByRole("link", { name: /^Open .* for / }).first());
  await article.waitFor();
  assert.equal(page.url(),classPaper);
  step("complete");
} catch (error) {
  console.error("Failure at", stage, error.name, error.actual, error.expected, error.stack?.split("\n").find(line => line.includes("teacher-tools.mjs:"))?.match(/mjs:\d+/)?.[0]);
  if (page && SETWISE_EVIDENCE_DIR && stage !== "sign-in") await page.screenshot({ path: SETWISE_EVIDENCE_DIR + "/failure.png" }).catch(() => {});
  process.exitCode = 1;
} finally {
  await browser?.close();
  server.kill("SIGTERM");
}
