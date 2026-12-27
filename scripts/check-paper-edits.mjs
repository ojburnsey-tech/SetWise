import assert from "node:assert/strict";

const saved = page => page.locator('[data-save="saved"]:visible').first().waitFor();

export async function checkPaperEdits(page, capture, exportsFor) {
  const editor = page.locator("#question-editor");
  const paper = page.getByRole("article", { name: "Question paper" });
  const button = name => page.getByRole("button", { name, exact: true });
  const press = async node => {
    await node.and(page.locator(":not(:disabled)")).waitFor();
    await node.press("Enter");
  };
  const total = async n => paper.getByText(new RegExp("Total marks: " + n + "$")).waitFor();
  const question = page.locator("#question-1");
  const first = await question.innerText();
  const start = page.url();
  await total(10);
  await press(button("Fix question 1"));
  await editor.getByLabel("Marks for part (a)", { exact: true }).fill("3");
  await editor.getByLabel("Answer lines for part (a)").fill("8");
  await press(editor.getByText("Mark scheme (a)", { exact: true }));
  await editor.getByLabel("Point 1 for part (a)").fill("Accept a relevant example [1]");
  await editor.getByLabel("Model answer").fill("Example from Gráinne.");
  await saved(page);
  await total(12);
  await paper.getByText(/add up to 1 but this part is worth 3/).waitFor();
  await capture("edited-scheme");
  await exportsFor(12, "Accept a relevant example [1]", "Example from Gráinne.");
  const back = page.getByRole("button", { name: /^Undo ./ }).filter({ visible: true }).first();
  for (let i = 0; i < 6 && await back.count(); i++) {
    await press(back);
    await saved(page);
  }
  await total(10);
  assert.equal(await editor.getByLabel("Marks for part (a)", { exact: true }).inputValue(), "1");
  await press(button("Move question 1 down"));
  await editor.getByRole("heading", { name: "Question 2" }).waitFor();
  await press(button("Move question 2 up"));
  await editor.getByRole("heading", { name: "Question 1" }).waitFor();
  await press(button("Remove question 1"));
  await total(6);
  await press(button("Undo"));
  await total(10);
  await press(button("Remove question 1"));
  await total(6);
  await press(button("Done"));
  await press(button("Add a question"));
  const box = page.getByRole("dialog", { name: "Add a question" });
  await press(box.getByRole("radio", { name: "Question bank" }));
  await press(box.getByRole("button", { name: /Add question · 4 marks/ }));
  await total(10);
  await page.getByText("Question added").waitFor();
  await press(button("Undo"));
  await total(6);
  await press(button("Add a question"));
  await box.getByLabel("Wording (a)").fill("Calculate 2 × 3.");
  await press(box.getByText("Mark scheme (a)", { exact: true }));
  await box.getByLabel("Point 1 for part (a)").fill("6 [1]");
  await press(button("Add a level"));
  await box.getByLabel("Level 1 descriptor").fill("The correct value.");
  await press(button("Remove Level 1"));
  await box.getByLabel("Level 1 descriptor").waitFor({ state: "detached" });
  await box.getByLabel("Model answer").fill("2 × 3 = 6");
  await capture("write-a-question");
  await press(button("Add to paper"));
  await total(7);
  await exportsFor(7, "Calculate 2 × 3.", "6 [1]", "2 × 3 = 6");
  await paper.getByText("Calculate 2 × 3.").filter({ visible: true }).waitFor();
  await press(button("Undo"));
  await total(6);
  await page.goto(start + "/history");
  await press(page.getByRole("link", { name: /Edited question 1/ }).first());
  await page.getByText("Example from Gráinne.").waitFor();
  await page.getByText("Accept a relevant example [1]").waitFor();
  await page.getByText("8 answer lines").first().waitFor();
  await press(page.getByRole("link", { name: /Made by / }).first());
  await press(button("Go back to this version"));
  await total(10);
  assert.equal(await question.innerText(), first);
  assert.equal(page.url(), start);
}

export async function checkLevelEdit(page) {
  const editor = page.locator("#question-editor");
  await page.getByRole("button", { name: "Fix question 1" }).press("Enter");
  await editor.getByText("Mark scheme (a)", { exact: true }).press("Enter");
  await editor.getByLabel("Level 3 descriptor").fill("A clear judgement with evidence from the case.");
  await saved(page);
  await editor.getByRole("button", { name: "Done" }).press("Enter");
  await page.getByRole("button", { name: "Mark scheme", exact: true }).press("Enter");
  await page.getByText("A clear judgement with evidence from the case.", { exact: false }).waitFor();
}
