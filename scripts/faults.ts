import type { PaperRequest } from "../src/lib/papers/types";
import { getProfile, levelBands } from "../src/lib/ai/profiles";
import { planIssues, questionIssues } from "../src/lib/ai/quality";
import type { GeneratedQuestion, Plan } from "../src/lib/ai/schemas";

const support = "the supplier offers a discount";
const risk = "the bank has refused an overdraft";
const req: PaperRequest = {
  board: "CCEA", subject: "ccea-business", level: "AS", unit: "AS 2", kind: "class-test", marks: 32, minutes: 38,
  topics: ["Cash flow", "Budgeting"], includeModelAnswers: true,
};
const plan: Plan = {
  title: "Funding a new oven", instructions: ["Answer each part.", "Use the bakery records."],
  caseStudies: [{
    title: "Keldoran",
    body: [
      "Keldoran makes bread. A replacement oven would double capacity. For orders this week, " + support + ".",
      "Flour bills change each month. A café pays late and the owner has little cash in reserve. So far, " + risk + ".",
    ],
    tables: [{ caption: "Monday cash movements in pounds", columns: ["Shop", "Receipts (£)", "Payments (£)"], rows: [["Main shop", "1,500", "900"], ["Station", "320", "290"]] }],
  }],
  outline: [
    { number: 1, caseStudyIndex: 0, parts: [
      { label: "(a)", marks: 2, commandWord: "Calculate", topic: "Cash flow", focus: "Net flow on Monday for the main shop" },
      { label: "(b)", marks: 4, commandWord: "Explain", topic: "Budgeting", focus: "Flexible spending limits for flour" },
    ] },
    { number: 2, caseStudyIndex: 0, parts: [
      { label: "(a)", marks: 8, commandWord: "Analyse", topic: "Cash flow", focus: "Impact of the café paying late" },
    ] },
    { number: 3, caseStudyIndex: 0, parts: [
      { label: "(a)", marks: 18, commandWord: "Evaluate", topic: "Budgeting", focus: "Changing the equipment budget this week", evidenceFor: support, evidenceAgainst: risk },
    ] },
  ],
};

function bands(marks: number) {
  const criteria = [
    "Identifies a relevant cost or cash constraint.",
    "Links the bakery evidence to a likely effect on its ability to pay.",
    "Develops two specific chains from a change in timing to its operational consequence.",
    "Weighs the saving against uncertainty about receipts and justifies a conditional decision.",
  ];
  return levelBands(getProfile(req.subject), marks).map(b => ({ ...b, descriptor: criteria[Number(b.level.at(-1)) - 1] }));
}

const questions: GeneratedQuestion[] = [{
  stem: null,
  parts: [
    { label: "(a)", marks: 2, answerLines: 4, text: "Calculate the net cash flow of Keldoran’s main shop on Monday in whole pounds. Show your working." },
    { label: "(b)", marks: 4, answerLines: 8, text: "Explain one reason for Keldoran to use a flexible budget for flour." },
  ],
  markScheme: [
    { label: "(a)", marks: 2, levels: null, guidance: ["Subtract payments from receipts [1]", "£600 [1]"],
      calculation: { formula: "difference", cells: [1, 2].map(column => ({ table: 0, row: 0, column })), decimals: 0, answer: 600, unit: "£" } },
    { label: "(b)", marks: 4, levels: null, calculation: null, guidance: ["Adjust expected costs for output [2]", "Use changing flour bills to isolate unexpected waste [2]"] },
  ],
  modelAnswer: "(a) Receipts less payments give £600. (b) If the bakery makes more bread it needs more flour. A flexible budget lets the owner judge extra spending against actual output.",
}, {
  stem: null, parts: [{ label: "(a)", marks: 8, answerLines: 16, text: "Analyse two effects on Keldoran’s cash flow if the café continues to pay late." }],
  markScheme: [{ label: "(a)", marks: 8, levels: bands(8), calculation: null, guidance: ["The late café payment may delay buying flour and reduce bread output.", "Low cash reserves could force the owner to postpone the oven."] }],
  modelAnswer: "(a) Delayed café receipts squeeze the cash available for flour. If fewer loaves can be made, sales fall. The lack of an overdraft may also delay the oven purchase, so the owner could lose the discount.",
}, {
  stem: null, parts: [{ label: "(a)", marks: 18, answerLines: 36, text: "Evaluate whether Keldoran should increase its equipment budget to buy the oven this week." }],
  markScheme: [{ label: "(a)", marks: 18, levels: bands(18), calculation: null, guidance: [
    "For buying now, " + support + ", so the same equipment could cost less.",
    "Against buying now, " + risk + ", limiting the cash available for flour.",
    "Credit either judgement if it weighs the cost saving against the risk of interrupted production.",
  ] }],
  modelAnswer: "(a) As " + support + ", ordering now could cut the outlay. However, " + risk + ", so late receipts may leave too little for flour. I would wait unless the café pays first, as missing bread deliveries could cost more than the saving.",
}];

export function control() {
  return structuredClone({ req, plan, questions });
}

type Example = ReturnType<typeof control>;
type Fault = [name: string, inject: (paper: Example) => void, expected: RegExp];
const faults: Fault[] = [
  ["Requested total", p => { p.req.marks++; }, /total/i],
  ["Unselected plan topic", p => { p.plan.outline[0].parts[0].topic = "Advertising"; }, /topic/i],
  ["Wrong unit level", p => { p.req.level = "A2"; }, /level/i],
  ["Gap in numbering", p => { p.plan.outline[1].number = 4; }, /sequence/i],
  ["Non-fictional title outside the allowed pool", p => { p.plan.caseStudies[0].title = "Example Traders plc"; }, /fictional/i],
  ["Second company in the source", p => { p.plan.caseStudies[0].body.push("The owner sold the business to Other Holdings Ltd."); }, /compan|firm|fictional/i],
  ["No case text", p => { p.plan.caseStudies[0].body = []; }, /case text/i],
  ["Ragged data row", p => { p.plan.caseStudies[0].tables![0].rows[0].pop(); }, /rectangular/i],
  ["Missing column label", p => { p.plan.caseStudies[0].tables![0].columns[2] = ""; }, /label/i],
  ["Repeated focus", p => { p.plan.outline[1].parts[0].focus = p.plan.outline[0].parts[0].focus; }, /focus/i],
  ["Unsupported tariff", p => { p.plan.outline[2].parts[0].marks = 17; }, /tariff/i],
  ["Missing counterargument", p => { p.plan.outline[2].parts[0].evidenceAgainst = ""; }, /both|evaluation/i],
  ["Counterargument absent from case", p => { p.plan.outline[2].parts[0].evidenceAgainst = "a competitor has opened"; }, /evaluation/i],
  ["Same fact twice", p => { p.plan.outline[2].parts[0].evidenceAgainst = support; }, /evaluation/i],
  ["Single word presented as evidence", p => { p.plan.outline[2].parts[0].evidenceAgainst = "the"; }, /evaluation/i],
  ["Wrong part label", p => { p.questions[0].parts[1].label = "(e)"; }, /label/i],
  ["Wrong question marks", p => { p.questions[1].parts[0].marks = 12; }, /marks/i],
  ["Wrong scheme marks", p => { p.questions[0].markScheme[0].marks = 4; }, /marks/i],
  ["Missing level", p => { p.questions[2].markScheme[0].levels!.pop(); }, /bands/i],
  ["Overlapping levels", p => { p.questions[1].markScheme[0].levels![0].marks = "5–8"; }, /bands/i],
  ["Repeated descriptor", p => { const levels = p.questions[2].markScheme[0].levels!; levels[1].descriptor = levels[0].descriptor; }, /bands/i],
  ["Step total", p => { p.questions[0].markScheme[1].guidance[0] = "Note costs [3]"; }, /step/i],
  ["Unmarked step", p => { p.questions[0].markScheme[1].guidance.push("Award more for any other answer"); }, /step/i],
  ["Missing business name", p => { p.questions[1].parts[0].text = "Analyse two effects of late payments on cash flow."; }, /name/i],
  ["Wrong command", p => { p.questions[1].parts[0].text = "Explain two effects of late payments on Keldoran’s cash flow."; }, /command/i],
  ["Off-topic wording despite valid metadata", p => { p.questions[0].parts[1].text = "Explain one advantage of celebrity sponsorship for Keldoran."; }, /topic/i],
  ["Unsupported value in stem", p => { p.questions[0].stem = "The oven costs £721."; }, /stem/i],
  ["Invented value in question", p => { p.questions[1].parts[0].text += " Assume a fee of £984."; }, /figure/i],
  ["Invented figure in guidance", p => { p.questions[1].markScheme[0].guidance[0] += " The café owes £749."; }, /figure/i],
  ["Invented figure in model answer", p => { p.questions[1].modelAnswer += " This will cost £253."; }, /figure/i],
  ["Repeat across questions", p => { p.questions[1].parts[0].text = p.questions[0].parts[1].text; }, /repeat/i],
  ["Repeat disguised by punctuation", p => { p.questions[2].parts[0].text = p.questions[1].parts[0].text.toUpperCase().replace("late.", "late?"); }, /repeat/i],
  ["One-sided evaluation guidance", p => { p.questions[2].markScheme[0].guidance.splice(1, 1); }, /evidence|both sides/i],
  ["No model answer", p => { p.questions[1].modelAnswer = null; }, /model/i],
  ["Missing model part", p => { p.questions[0].modelAnswer = "(a) £600"; }, /model/i],
  ["No calculation proof", p => { p.questions[0].markScheme[0].calculation = null; }, /arithmetic/i],
  ["Unstructured calculation inside explanation", p => { p.questions[0].parts[1].text += " Work out the total payments."; }, /calculat/i],
  ["Wrong arithmetic", p => { p.questions[0].markScheme[0].calculation!.answer = 620; }, /arithmetic/i],
  ["Wrong cell", p => { p.questions[0].markScheme[0].calculation!.cells[0].row = 1; }, /arithmetic/i],
  ["Missing cell", p => { p.questions[0].markScheme[0].calculation!.cells[1].table = 2; }, /arithmetic/i],
  ["Swapped inputs", p => { p.questions[0].markScheme[0].calculation!.cells.reverse(); }, /arithmetic/i],
  ["Wrong printed unit", p => { p.questions[0].markScheme[0].guidance[1] = "600% [1]"; }, /unit|arithmetic/i],
  ["Wrong model answer", p => { p.questions[0].modelAnswer = "(a) £690 (b) The bakery buys flour."; }, /arithmetic/i],
  ["Bad intermediate result with right final figure", p => { p.questions[0].markScheme[0].guidance[0] = "1,500 − 900 = 333 [1]"; }, /arithmetic|working/i],
  ["No space for answer", p => { p.questions[2].parts[0].answerLines = 0; }, /space/i],
];

export function diagnose(p: Example) {
  const errors = planIssues(p.req, p.plan);
  const avoid: string[] = [];
  for (const [i, q] of p.questions.entries()) {
    errors.push(...questionIssues(p.req, p.plan, i, q, avoid));
    avoid.push(...q.parts.map(part => part.text));
  }
  return errors;
}

export function seedFaults() {
  return faults.map(([name, inject, expected]) => {
    const p = control();
    inject(p);
    const issues = diagnose(p);
    const matched = issues.find(issue => expected.test(issue));
    return { name, caught: Boolean(matched), matched, issues };
  });
}
