import type { PaperRequest } from "@/lib/papers/types";
import type { GeneratedQuestion, Plan } from "./schemas";

const BUSINESSES = [
  { name: "Ardglass Foods Ltd", what: "makes chilled ready meals for supermarkets across Northern Ireland", product: "plant-based range" },
  { name: "Torrbeg Snacks Ltd", what: "makes hand-cooked crisps sold in shops across Ireland and Great Britain", product: "lentil snacks" },
  { name: "Lagan Cycle Works", what: "builds and repairs electric bikes from a unit in east Belfast", product: "cargo bike" },
  { name: "Mournefield Dairy", what: "produces milk, butter and yoghurt on a family farm in County Down", product: "oat drink" },
];

const COMMANDS: { word: string; marks: number[] }[] = [
  { word: "Explain", marks: [4, 6] },
  { word: "Calculate", marks: [4] },
  { word: "Analyse", marks: [8] },
  { word: "Evaluate", marks: [12, 15] },
];

function pick<T>(list: T[], seed: number) {
  return list[Math.abs(seed) % list.length];
}

function hash(s: string) {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0;
  return h;
}

export function demoPlan(req: PaperRequest, variantSeed = 0): Plan {
  const seed = hash(req.topics.join("|")) + variantSeed;
  const biz = pick(BUSINESSES, seed);
  const parts: { label: string; marks: number; focus: string }[][] = [];
  let left = req.marks;
  let qi = 0;
  while (left > 0 && qi < 8) {
    const topic = req.topics[qi % req.topics.length];
    const c = COMMANDS[qi % COMMANDS.length];
    let m = pick(c.marks, seed + qi);
    if (m > left || (qi >= 6 && left > 0)) m = left;
    parts.push([{ label: "(a)", marks: m, focus: `${c.word} using ${topic}` }]);
    left -= m;
    qi++;
  }
  return {
    title: `${req.topics.slice(0, 2).join(" and ")} ${req.kind === "booklet" ? "revision booklet" : "class test"}`,
    instructions: [
      "Answer all questions.",
      "Write your answers in the spaces provided.",
      "The marks for each question are shown in brackets.",
      "You may use a calculator.",
    ],
    caseStudies: [
      {
        title: biz.name,
        body: [
          `${biz.name} ${biz.what}. It was set up eleven years ago and now employs 64 staff.`,
          `Last year sales grew by 6%, but costs rose faster. The managing director wants to launch a new ${biz.product} and is deciding how to pay for it and how to reach new customers.`,
          `Some managers worry that the business is growing too quickly and that staff are not being consulted about the changes.`,
        ],
        data: {
          caption: `Selected figures for ${biz.name}`,
          columns: ["", "Last year", "This year"],
          rows: [
            ["Revenue (£000)", "2,400", "2,544"],
            ["Cost of sales (£000)", "1,440", "1,580"],
            ["Overheads (£000)", "620", "690"],
          ],
        },
      },
    ],
    outline: parts.map((p, i) => ({
      number: i + 1,
      topic: req.topics[i % req.topics.length],
      commandWord: COMMANDS[i % COMMANDS.length].word,
      caseStudyIndex: 0,
      parts: p.map((part) => ({ ...part, topic: req.topics[i % req.topics.length], commandWord: COMMANDS[i % COMMANDS.length].word })),
    })),
  };
}

export function demoQuestion(plan: Plan, index: number, includeModel: boolean, twist = ""): GeneratedQuestion {
  const q = plan.outline[index];
  const biz = plan.caseStudies[q.caseStudyIndex]?.title ?? "the business";
  const p = q.parts[0];
  const word = p.commandWord ?? q.commandWord ?? "Explain";
  const topic = p.topic ?? q.topic ?? "";
  const texts: Record<string, string> = {
    Explain: `Explain two ways ${topic.toLowerCase()} could affect ${biz}.`,
    Calculate: `Using the data, calculate ${biz}'s gross profit margin for this year. Show your working.`,
    Analyse: `Analyse how ${topic.toLowerCase()} might help ${biz} launch its new product successfully.`,
    Evaluate: `Evaluate whether ${biz} should prioritise ${topic.toLowerCase()} over cutting costs. Justify your answer.`,
  };
  const text = (texts[word] ?? `Discuss ${topic.toLowerCase()} at ${biz}.`) + twist;
  const extended = p.marks >= 8;
  return {
    stem: null,
    parts: [{ label: p.label, text, marks: p.marks, answerLines: Math.max(2, p.marks * 2) }],
    markScheme: [
      {
        label: p.label,
        marks: p.marks,
        calculation: null,
        guidance: word === "Calculate"
          ? ["Gross profit = 2,544 − 1,580 = £964,000 [1]", "Gross profit margin = 964 ÷ 2,544 × 100 [1]", "= 37.9% [2]", "Award full marks for the correct answer with no working."]
          : [
              `Credit knowledge of ${topic.toLowerCase()}.`,
              `Answers must be applied to ${biz}, for example its growing sales or rising costs.`,
              extended ? "Reward balanced arguments and a justified conclusion." : "Award one mark for each valid point and one for developing it.",
            ],
        levels: extended
          ? [
              { level: "Level 3", marks: `${Math.ceil(p.marks * 0.7)}–${p.marks}`, descriptor: "Good knowledge, well applied to the case, with analysis and a justified judgement." },
              { level: "Level 2", marks: `${Math.ceil(p.marks * 0.35)}–${Math.ceil(p.marks * 0.7) - 1}`, descriptor: "Some knowledge and application, limited analysis or judgement." },
              { level: "Level 1", marks: `1–${Math.ceil(p.marks * 0.35) - 1}`, descriptor: "Limited knowledge with little or no application." },
            ]
          : null,
      },
    ],
    modelAnswer: includeModel
      ? word === "Calculate"
        ? "Gross profit = £2,544,000 − £1,580,000 = £964,000. Gross profit margin = 964 ÷ 2,544 × 100 = 37.9%."
        : `${biz} could use ${topic.toLowerCase()} to respond to its rising costs. Because sales grew by 6% while cost of sales grew by about 10%, the business needs to protect its margin. On balance, the best option depends on how quickly the new product can earn revenue.`
      : null,
  };
}

export function sleep(ms: number) {
  return new Promise((r) => setTimeout(r, ms));
}
