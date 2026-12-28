import { checkLevelEdit, checkPaperEdits } from "./check-paper-edits.mjs";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { createRequire } from "node:module";
import { createServer } from "node:net";
import { writeFile } from "node:fs/promises";
import { setTimeout as delay } from "node:timers/promises";
const { strFromU8, unzipSync } = createRequire(import.meta.url)("fflate");

const { CI, DATABASE_URL, RESEND_API_KEY, ANTHROPIC_API_KEY, PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH, SETWISE_EVIDENCE_DIR } = process.env;
if (CI !== "true" || DATABASE_URL || RESEND_API_KEY || !ANTHROPIC_API_KEY?.includes("dummy")) throw new Error("Use an isolated demo environment.");
const { chromium } = createRequire(import.meta.url)("playwright-core");
const url = "http://localhost:3000";
await new Promise((resolve, reject) => {
  const probe = createServer();
  probe.once("error", () => reject(new Error("Port 3000 must be free for the isolated demo.")));
  probe.listen(3000, "127.0.0.1", () => probe.close(resolve));
});
const server = spawn(process.execPath, ["node_modules/next/dist/bin/next","dev","--hostname","127.0.0.1","--port","3000"], {
  env: { ...process.env, PGLITE_DIR: "memory://", DATABASE_URL: "", RESEND_API_KEY: "", STRIPE_SECRET_KEY: "",
    GOOGLE_CLIENT_ID: "", MICROSOFT_CLIENT_ID: "", NEXT_PUBLIC_SENTRY_DSN: "", NEXT_PUBLIC_PLAUSIBLE_DOMAIN: "",
    BETTER_AUTH_URL: url, NEXT_PUBLIC_APP_URL: url, BETTER_AUTH_SECRET: "isolated-demo-only-0123456789abcdef0123456789abcdef" },
  stdio: "ignore",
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

async function files(paper, suffix = "", formats = ["pdf","docx"], expected = []) {
  for (const format of formats) {
    const response = await page.request.get(paper.replace("/papers/", "/api/papers/") + "/file?what=both&format=" + format + suffix);
    assert.equal(response.status(), 200);
    const body = await response.body();
    assert.equal(body.subarray(0, format === "pdf" ? 4 : 2).toString(), format === "pdf" ? "%PDF" : "PK");
    if (format === "docx" && expected.length) {
      const text = strFromU8(unzipSync(body)["word/document.xml"]).replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");
      for (const words of expected) assert.ok(text.includes(words), "Missing from Word download: " + words);
    }
    if (SETWISE_EVIDENCE_DIR) await writeFile(SETWISE_EVIDENCE_DIR + "/" + stage + "." + format, body);
  }
}

async function signIn(email, name) {
  await page.goto(url + "/sign-in");
  await page.waitForLoadState("networkidle");
  await page.locator("#email").fill(email);
  await keyboard(page.locator('button[type="submit"]'));
  await keyboard(page.getByRole("link", { name: /Open the sign-in link/ }));
  await page.locator("#displayName").waitFor();
  await page.waitForLoadState("networkidle");
  await page.locator("#displayName").fill(name);
  await page.getByRole("searchbox", { name: "Search subjects" }).fill("business studies a2");
  await page.waitForFunction(() => document.querySelectorAll('[aria-label="Subjects"] input[type="checkbox"]').length === 1);
  await keyboard(page.getByRole("checkbox", { name: /Business Studies CCEA A2/ }), "Space");
  await button("Remove Business Studies A2").waitFor();
  await keyboard(page.getByRole("checkbox", { name: /I agree to the terms of use/ }), "Space");
  await keyboard(button("Continue"));
  await heading("Which exam is it for?").waitFor();
  await keyboard(link("Skip the guide"));
  await link("Show me step by step").waitFor();
  await button("Write my paper").waitFor();
}

try {
  for (let i=0;i<80;i++) {
    if (server.exitCode !== null) throw new Error("The isolated demo server stopped.");
    if (await fetch(url + "/sign-in").then(r => r.ok).catch(() => false)) break;
    if (i === 79) throw new Error("The isolated demo server did not start.");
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
  await keyboard(button("More for this paper"));
  await keyboard(link("Save several questions"));
  await heading("Save questions").waitFor();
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
  await article.waitFor();
  await article.getByText("From my bank", { exact: true }).waitFor();
  await page.setViewportSize(desktop);
  await heading("From my bank").waitFor();
  await page.setViewportSize(phone);
  const built = page.url();
  assert.notEqual(first, built);
  await files(built);
  step("save from the question itself");
  await page.goto(first);
  await article.waitFor();
  await page.waitForLoadState("networkidle");
  await keyboard(button("Fix question 1"));
  await keyboard(button("Save to question bank"));
  await page.getByText("Question 1 is in your question bank.").waitFor();
  await capture("save-one");
  await keyboard(button("Done"));
  step("edit on the paper");
  await checkPaperEdits(page, capture, async (total, ...words) => {
    step("edited-" + total);
    await files(first, "", ["pdf", "docx"], [total + " marks", "Total: " + total + " marks", ...words]);
  });
  step("change");
  await page.goto(first);
  await article.waitFor();
  await page.waitForLoadState("networkidle");
  await keyboard(button("Fix question 2"));
  await keyboard(page.getByRole("radio", { name: "Remake" }), "Space");
  await keyboard(link("Swap for another question"));
  await heading("Swap a question").waitFor();
  assert.equal(await page.locator("#target").inputValue(), "2");
  await page.locator("#target").selectOption("1");
  await keyboard(page.getByRole("radio", { name: "Different topic or marks" }), "Space");
  await page.locator("#topic").selectOption({ index: 2 });
  await page.locator("#marks").selectOption("9");
  const changedTotal = 10 - Number((await page.locator("#target option:checked").textContent()).match(/(\d+) marks?/)[1]) + 9;
  await page.getByText("Paper total · " + changedTotal + " marks").waitFor();
  await capture("change");
  await keyboard(button("Replace question · 1 credit"));
  await article.waitFor();
  await article.getByText(/Analyse two ways/).waitFor();
  assert.match(await article.innerText(), new RegExp("Total marks: " + changedTotal));
  await files(first);
  step("edit a descriptor");
  await checkLevelEdit(page);
  await files(first, "", ["pdf", "docx"], ["A clear judgement with evidence from the case."]);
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
  step("delete a saved question");
  await page.goto(url + "/library/questions");
  await page.getByText("2 of 2 shown").waitFor();
  await keyboard(page.getByRole("checkbox").first(), "Space");
  await page.getByText(/^1 selected/).waitFor();
  await keyboard(page.locator("summary", { hasText: /^Delete$/ }).first());
  await capture("delete");
  await keyboard(button("Delete question"));
  await page.getByText("1 of 1 shown").waitFor();
  await page.getByText(/^0 selected/).waitFor();
  assert.equal((await page.request.get(built)).status(), 200);
  step("copies");
  await page.goto(first + "/download");
  await capture("download");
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
  await page.locator("#minutes").fill("15");
  await keyboard(button("Write my paper"));
  await article.waitFor();
  const classPaper = page.url();
  await page.goto(classUrl + "/coverage");
  await page.getByText(/^1 of \d+ topics in 1 paper$/).waitFor();
  await capture("coverage");
  await keyboard(page.getByRole("link", { name: /^Open .* for / }).first());
  await article.waitFor();
  assert.equal(page.url(),classPaper);
  step("review setup");
  const author = page;
  const manager = await browser.newPage({ viewport: phone, reducedMotion: "reduce" });
  manager.setDefaultTimeout(45000);
  page = manager;
  await signIn("head@example.invalid","Head Teacher");
  await page.goto(url + "/department");
  await page.locator("#name").fill("Local team");
  await keyboard(button("Set up the department"));
  await page.locator("#emails").fill("tools@example.invalid");
  await keyboard(button("Send invites"));
  await page.getByText(/Invites sent/).waitFor();
  await page.goto(url + "/department");
  await keyboard(link("Department folders"));
  await page.locator("#folder-name").fill("Autumn tests");
  await keyboard(button("Create folder"));
  await heading("Autumn tests").waitFor();
  page = author;
  await page.goto(url + "/department");
  await keyboard(link("View invitation from Local team"));
  await keyboard(button("Join Local team"));
  await page.waitForURL("**/dashboard");
  step("submit");
  await page.goto(first + "/share");
  await keyboard(link("Ask for review first"));
  await page.locator("#folder").selectOption({ label:"Autumn tests" });
  await capture("submit");
  await keyboard(button("Submit for review"));
  await page.getByRole("article",{ name:"Review copy" }).waitFor();
  const review = page.url();
  assert.equal(await button("Approve for use").count(),0);
  page = manager;
  step("moderation");
  await page.goto(url + "/department/folders");
  await page.getByText("Awaiting review",{ exact:true }).last().waitFor();
  await capture("folders");
  await keyboard(page.locator('a[href="' + new URL(review).pathname + '"]'));
  await button("Approve for use").waitFor();
  const file = review.replace("/department/reviews/","/api/reviews/") + "/file";
  assert.equal((await page.request.get(file)).status(),404);
  assert.equal((await page.request.get(first.replace("/papers/","/api/papers/")+"/file?what=both")).status(),404);
  await page.locator("#comment-on").selectOption("1");
  await page.locator("#comment").fill("Check the first instruction.");
  await keyboard(button("Add comment"));
  await page.getByText("Comment added.").waitFor();
  await page.getByText("Check the first instruction.").waitFor();
  await capture("review");
  await keyboard(button("Approve for use"));
  await link("Paper PDF").waitFor();
  await capture("approved");
  step("approved files");
  let opened;
  for (const label of ["Paper PDF","Paper Word","Marking pack PDF","Marking pack Word","Answers PDF","Answers Word"]) {
    const target = new URL(await link(label).getAttribute("href"),url);
    const response = await page.request.get(target.href);
    assert.equal(response.status(),200);
    const pdf = label.endsWith("PDF");
    const body = await response.body();
    assert.equal(body.subarray(0,pdf ? 4 : 2).toString(),pdf ? "%PDF" : "PK");
    assert.match(response.headers()["cache-control"],/no-store/);
    if (SETWISE_EVIDENCE_DIR) await writeFile(SETWISE_EVIDENCE_DIR + "/review-" + label.split(" ")[0] + (pdf ? ".pdf" : ".docx"),body);
    opened = target.href;
  }
  page = author;
  await page.goto(review);
  await page.getByText("Check the first instruction.").waitFor();
  await keyboard(link("Manage submission"));
  await keyboard(button("Withdraw from folder"));
  await page.getByText("Withdrawn. The paper is private again.").waitFor();
  assert.equal((await manager.request.get(opened)).status(),404);
  step("private account exports");
  for (const [person, isAuthor] of [[author,true],[manager,false]]) {
    const response = await person.request.get(url + "/api/export");
    assert.equal(response.status(), 200);
    const files = unzipSync(await response.body(), { filter: f => ["account.json","teacher-tools.json"].includes(f.name) });
    const account = JSON.parse(strFromU8(files["account.json"]));
    const tools = JSON.parse(strFromU8(files["teacher-tools.json"]));
    assert.ok(account.agreements.length);
    assert.equal(tools.bank.length > 0, isAuthor);
    assert.equal(tools.comments.some(c => c.text === "Check the first instruction."), !isAuthor);
  }
  await manager.close();
  step("marking");
  await page.goto(first + "/download");
  await keyboard(link("Marking pack"));
  await heading("Marking pack").waitFor();
  await link("Whole pack PDF").waitFor();
  assert.equal(await page.locator(".marking-pack :is(input,textarea,[contenteditable])").count(),0);
  assert.equal(await page.locator("main :is(input,textarea,[contenteditable]):visible").count(),0);
  await page.reload();
  await heading("Marking pack").waitFor();
  assert.equal(await page.locator("main input,main textarea,main [contenteditable]").count(),0);
  assert.match(await page.locator("main").innerText(),/10 marks/);
  assert.doesNotMatch(await page.locator("main").innerText(),/Mark scheme|Model answer/);
  await link("Whole pack PDF").focus();
  await page.keyboard.press("Tab");
  assert.ok(await link("Whole pack Word").evaluate(node => document.activeElement === node));
  await capture("marking");
  const printed = await page.pdf({ preferCSSPageSize:true, format:"A4" });
  if (SETWISE_EVIDENCE_DIR) await writeFile(SETWISE_EVIDENCE_DIR + "/marking-browser.pdf", printed);
  assert.equal(printed.toString("latin1").match(/\/Type \/Page\b/g)?.length,2);
  for (const name of ["Whole pack", "Mark sheet", "Feedback sheet"]) {
    for (const format of ["PDF", "Word"]) {
      const download = page.waitForEvent("download");
      const linkName = name + " " + format;
      const target = new URL(await link(linkName).getAttribute("href"),url);
      await keyboard(link(linkName));
      const doc = await download;
      const suffix = format === "PDF" ? ".pdf" : ".docx";
      assert.ok(doc.suggestedFilename().endsWith(suffix));
      if (SETWISE_EVIDENCE_DIR) await doc.saveAs(SETWISE_EVIDENCE_DIR + "/marking-" + name.split(" ")[0] + suffix);
      target.searchParams.set("v","old");
      assert.equal((await page.request.get(target.href)).status(),409);
    }
  }
  step("quiz");
  await page.goto(url + "/dashboard");
  const activeClass = page.locator('[role="tabpanel"]:not([inert])');
  const startQuiz = activeClass.getByRole("link", { name: "10-minute quiz", exact: true });
  await startQuiz.waitFor();
  assert.equal(await activeClass.count(), 1);
  const start = performance.now();
  await keyboard(startQuiz);
  const quiz = page.getByRole("list", { name:"Quiz questions" });
  await quiz.waitFor();
  const select = page.getByRole("combobox", { name:"Subject and level" });
  assert.equal(await select.inputValue(),"ccea-business:A2");
  assert.equal(await quiz.getByRole("listitem").count(),5);
  const questions = async () => quiz.locator("li p:first-child").allTextContents();
  const original = await questions();
  await keyboard(button("Show on board"));
  const board = page.getByRole("dialog", { name:"Growth, culture and the late shift" });
  await board.waitFor();
  const elapsed = performance.now() - start;
  console.log("Dashboard to board in seconds", (elapsed/1000).toFixed(2));
  assert.ok(elapsed < 60000);
  assert.deepEqual(await board.locator("li span:last-child").allTextContents(),original);
  assert.doesNotMatch(await board.innerText(), /Suggested answers|Increase the number of shops/);
  const timer = board.getByRole("timer");
  assert.equal(await timer.innerText(),"10:00");
  await capture("quiz-start");
  await keyboard(button("Start timer"));
  await timer.filter({hasText:/9:5/}).waitFor({timeout:4500});
  await keyboard(button("Pause"));
  const remaining = await timer.innerText();
  await delay(1100);
  assert.equal(await timer.innerText(),remaining);
  await keyboard(button("Resume"));
  await keyboard(button("Show answers"));
  const slide = board.getByRole("list", { name:"Suggested answers" });
  await slide.waitFor();
  const solutions = await slide.locator("li span:last-child").allTextContents();
  assert.match(solutions[0], /Increase the number/);
  await capture("quiz-answers");
  await page.keyboard.press("Escape");
  await board.waitFor({ state:"hidden" });
  await keyboard(button("Show on board"));
  await board.waitFor();
  assert.equal(await timer.innerText(),"10:00");
  assert.equal(await slide.count(),0);
  await keyboard(button("Exit board"));
  await capture("quiz");
  await keyboard(button("Swap question 2"));
  const swapped = await questions();
  assert.equal(swapped.filter((q,i) => q !== original[i]).length,1);
  await keyboard(button("Shuffle"));
  const shuffled = await questions();
  assert.notDeepEqual(shuffled,swapped);
  assert.deepEqual(new Set(shuffled),new Set(swapped));
  await keyboard(button("Check answers"));
  for (const [i,q] of shuffled.entries()) {
    const index = original.indexOf(q);
    if (index !== -1) assert.ok((await quiz.getByRole("listitem").nth(i).innerText()).includes(solutions[index]));
  }
  await capture("quiz-key");
  let selection;
  for (const label of ["Pupil sheet PDF","Pupil sheet Word","Answer slide PDF","Answer slide Word"]) {
    const target = new URL(await link(label).getAttribute("href"),url);
    selection ??= target.searchParams.get("order");
    assert.equal(target.searchParams.get("order"),selection);
    const response = await page.request.get(target.href);
    assert.equal(response.status(),200);
    assert.match(response.headers()["cache-control"],/no-store/);
    const pdf = label.endsWith("PDF");
    const bytes = await response.body();
    assert.equal(bytes.subarray(0,pdf ? 4 : 2).toString(),pdf ? "%PDF" : "PK");
    if (SETWISE_EVIDENCE_DIR) await writeFile(SETWISE_EVIDENCE_DIR + "/quiz-" + label.split(" ")[0] + (pdf ? ".pdf" : ".docx"),bytes);
    target.searchParams.append("what","answers");
    assert.equal((await page.request.get(target.href)).status(),400);
  }
  await select.selectOption("ccea-gcse-gaeilge:GCSE");
  await keyboard(button("Open set"));
  await heading("Ag scríobh faoi mo lá").waitFor();
  await capture("quiz-language");
  await keyboard(button("Show on board"));
  await page.getByRole("dialog",{ name:"Ag scríobh faoi mo lá" }).waitFor();
  await keyboard(button("Show answers"));
  await capture("quiz-language-key");
  await keyboard(button("Show questions"));
  await keyboard(button("Exit board"));
  if (process.env.SETWISE_CHECK_ALL_BOARDS === "true") {
    step("all course boards");
    const courses = await select.locator("option").evaluateAll(list => list.map(i => i.value));
    assert.ok(courses.length);
    const failures = [];
    const check = async (course, state) => {
      const dialog = page.getByRole("dialog");
      await dialog.getByRole("list", { name: state }).waitFor();
      assert.equal(await dialog.locator("li").count(),5);
      for (const viewport of [{ width:1366, height:768 }, phone]) {
        await page.setViewportSize(viewport);
        const overflow = await dialog.evaluate(d => [d.scrollWidth - d.clientWidth, d.scrollHeight - d.clientHeight]);
        if (overflow.some(n => n > 1)) failures.push([course, state, viewport.width, overflow]);
      }
    };
    for (const course of courses) {
      await page.goto(url + "/library/starter?course=" + encodeURIComponent(course), { waitUntil:"domcontentloaded" });
      const show = button("Show on board");
      await show.waitFor();
      assert.equal(await select.inputValue(),course);
      await keyboard(show);
      await check(course,"Board questions");
      await keyboard(button("Show answers"));
      await check(course,"Suggested answers");
      await keyboard(button("Exit board"));
    }
    console.log("Checked questions and answers at two sizes for",courses.length,"courses");
    assert.deepEqual(failures,[]);
  }
  step("two clicks from home to another 15-minute quiz");
  await page.goto(url + "/dashboard");
  const startPaper = link("New paper for Class coverage");
  await startPaper.waitFor();
  await page.waitForLoadState("networkidle");
  await startPaper.click();
  const write = button("Write my paper");
  await write.waitFor();
  assert.equal(await page.locator("#minutes").inputValue(), "15");
  assert.equal(await page.locator("#marks").inputValue(), "10");
  assert.equal(await page.getByRole("checkbox", { name: topic, exact: true }).isChecked(), true);
  assert.equal(await write.evaluate(el => {
    const r = el.getBoundingClientRect();
    return r.top >= 0 && r.bottom <= innerHeight && el.contains(document.elementFromPoint(r.x + r.width/2, r.y + r.height/2));
  }), true);
  await write.click();
  await article.waitFor();
  assert.notEqual(page.url(), classPaper);
  assert.match(await article.innerText(), /15 minutes.*Total marks: 10/);
  step("own questions");
  const same = page.url();
  await page.goto(url + "/papers/new", { waitUntil: "networkidle" });
  await page.getByRole("radio", { name: "Class test", exact: true }).click();
  await page.getByRole("radio", { name: "I'll choose", exact: true }).click();
  const outline = page.locator("input[name=outline]");
  const set = page.getByRole("group", { name: /^Question \d+$/ });
  await set.first().waitFor();
  const before = await set.count();
  await button("Add a question").click();
  await set.nth(before).waitFor();
  await button("Undo").click();
  assert.equal(await set.count(), before);
  const tall = await page.evaluate(() => document.documentElement.scrollHeight);
  await page.getByRole("button", { name: /^Difficulty of question 1\b/ }).first().click();
  await page.getByRole("option", { name: "Harder", exact: true }).waitFor();
  assert.equal(await page.evaluate(() => document.documentElement.scrollHeight), tall, "An open menu moved the page");
  await page.getByRole("option", { name: "Harder", exact: true }).click();
  const wanted = JSON.parse(await outline.inputValue());
  assert.equal(wanted[0][0].level, "harder");
  await capture("own-questions");
  await button("Write my paper").click();
  await article.waitFor();
  assert.notEqual(page.url(), same);
  assert.match(await article.innerText(), new RegExp("Total marks: " + wanted.flat().reduce((sum, part) => sum + part.marks, 0)));
  step("complete");
} catch (error) {
  console.error("Failure at", stage, error.name, error.actual, error.expected, error.stack?.split("\n").find(line => line.includes("teacher-tools.mjs:"))?.match(/mjs:\d+/)?.[0]);
  if (page) {
    const seen = await page.evaluate(() => ({
      path: location.pathname,
      headings: [...document.querySelectorAll("h1, h2")].map((node) => node.textContent),
      alerts: [...document.querySelectorAll('[role="alert"]')].map((node) => node.textContent),
      buttons: [...document.querySelectorAll('button[type="submit"]')].map((node) => node.textContent + (node.disabled ? " (off)" : "")),
      invalid: [...document.querySelectorAll("input:invalid, select:invalid")].map((node) => node.name),
    })).catch(() => null);
    console.error("Page at failure", JSON.stringify(seen));
  }
  if (page && SETWISE_EVIDENCE_DIR && !["sign-in","review setup"].includes(stage)) await page.screenshot({ path: SETWISE_EVIDENCE_DIR + "/failure.png" }).catch(() => {});
  process.exitCode = 1;
} finally {
  await browser?.close();
  server.kill("SIGTERM");
}
