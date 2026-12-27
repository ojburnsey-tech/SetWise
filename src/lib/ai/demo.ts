import { tablesFor, type PaperRequest } from "@/lib/papers/types";
import { wantsCalculation } from "@/lib/studio/preferences";
import { getProfile, getUnitProfile, levelBands, usesLevels } from "./profiles";
import { partDetails, type GeneratedQuestion, type Plan, type PlannedPart } from "./schemas";
import { recompute, type Calculation } from "./arithmetic";
import { questionIssues, QualityError, type Original } from "./quality";

type Sample = Plan & { sample?: { subject: string; unit: string; seed: number } };

const decisions = [
  ["accept a large order", "the buyer promises repeat orders", "payments arrive after wages are due", "a gap in funding could interrupt production"],
  ["add a weekend shift", "the workshop has spare machines", "trained staff oppose weekend work", "losing experienced staff could slow deliveries"],
  ["buy another machine", "the supplier offers free training", "the bank has refused an overdraft", "the deposit could leave too little for materials"],
  ["let teams plan their own shifts", "staff know which jobs take longest", "managers fear losing control of quality", "quicker decisions could reduce missed deadlines"],
  ["sell directly to customers", "local shops have increased their fees", "online returns take time to process", "handling returns could absorb the savings"],
  ["switch to recycled fabric", "customers have asked for less waste", "the new fabric costs more", "a higher price could put off loyal buyers"],
  ["offer a bonus for faster work", "the order book is full", "faults have risen on busy days", "rework could wipe out any gain in output"],
  ["train new supervisors", "experienced workers want promotion", "the owner needs everyone on the line", "lost production now may allow faster growth later"],
];

const perspectives = ["weekly production", "staff commitment", "buyer confidence", "delivery dates", "cash needs", "quality checks", "the owner’s workload", "future orders"];

function sizes(req: PaperRequest) {
  const unit = getUnitProfile(req);
  if (req.outline && req.kind !== "mock") {
    const cases = req.sources ?? 1;
    return req.outline.map((parts, i) => ({ index: Math.min(cases - 1, Math.floor((i * cases) / req.outline!.length)), marks: parts.map(part => part.marks) }));
  }
  if (req.kind === "mock" && unit.blueprint.flatMap(q => q.parts).reduce((s, n) => s + n, 0) === req.marks) {
    return unit.blueprint.map(q => ({ index: q.caseStudy, marks: q.parts }));
  }
  const counting = req.topics.filter(t => /cash flow|break-even analysis/i.test(t)).length;
  const calculation = Boolean(counting && wantsCalculation(req.focus) && req.marks >= 8 && req.kind !== "quiz");
  const chunks: number[] = [];
  let remaining = req.marks;
  if (req.kind === "quiz") {
    if (remaining === 10) return [{ index: 0, marks: [1, 1, 2] }, { index: 0, marks: [2, 4] }];
    const count = Math.min(48, Math.max(Math.ceil(remaining / 4), Math.min(8, Math.ceil(remaining / 2))));
    for (let i = count; i; i--) {
      const size = Math.floor(remaining / i);
      chunks.push(size);
      remaining -= size;
    }
  } else {
    const choices = [...new Set([2, 3, 4, ...unit.tariffs.filter(t => t.command !== "Calculate").map(t => t.marks)])].sort((a,b) => b-a);
    if (calculation) {
      for (let i = 0; i < counting; i++) {
        chunks.push(2);
        remaining -= 2;
      }
    }
    if (remaining >= 8) {
      chunks.push(4);
      remaining -= 4;
    }
    while (remaining > 0) {
      const next = choices.find(m => m <= remaining && remaining - m !== 1) ?? 1;
      remaining -= next;
      chunks.push(next);
    }
    chunks.sort((a,b) => a-b);
  }
  const count = Math.min(6, req.kind === "quiz" ? Math.ceil(chunks.length / 8) : chunks.length);
  return Array.from({ length: count }, (_, i) => ({
    index: 0, marks: chunks.slice(Math.floor(i * chunks.length / count), Math.floor((i+1) * chunks.length / count)),
  }));
}

function sources(title: string, product: string, change: boolean, quiz: boolean, order: number[]) {
  const facts = [...new Set(order)].map(i => decisions[i % decisions.length]);
  const intro = `${title} makes ${product} in a small workshop. Its owner, Rowan, plans to win a supply contract. Staff currently choose their own tasks.`;
  const support = facts.map(([action, yes]) => `Rowan wants to ${action} because ${yes}.`).join(" ");
  const risk = facts.map(([, , no]) => `The team points out that ${no}.`).join(" ");
  const body = quiz ? [
    `${title} makes ${product}. Rowan, the owner, wants a supply contract. Workers choose their tasks.`,
    ...facts.map(([action, yes, no]) => `Rowan wants to ${action} because ${yes}. However, ${no}.`),
  ] : [
    intro + " A new buyer wants weekly deliveries. The workshop is quiet in winter but works at full capacity before the summer.",
    support,
    "The buyer may change the size of an order at short notice. Suppliers require a deposit before cutting fabric. The owner has agreed to speak to the team before signing.",
    risk,
  ];
  return {
    title, body, tables: quiz ? [] : [{
      caption: "Workshop cash movements", columns: ["Month", "Receipts (£)", "Payments (£)"],
      rows: change ? [["April", "7,850", "5,600"], ["May", "8,620", "7,100"]] : [["April", "6,500", "4,800"], ["May", "7,400", "6,300"]],
    }, {
      caption: "Costs and price for one production line", columns: ["Product", "Monthly fixed cost (£)", "Selling price per item (£)", "Variable cost per item (£)"],
      rows: change ? [["Standard", "3,600", "26", "14"], ["Premium", "5,200", "39", "19"]] : [["Standard", "2,400", "22", "12"], ["Premium", "4,500", "35", "20"]],
    }],
  };
}

export function demoPlan(req: PaperRequest, seed = 0, original?: Original): Sample {
  const unit = getUnitProfile(req);
  const profile = getProfile(req.subject);
  const shape = original ? original.content.questions.map(q => ({ index: q.caseStudyIndex ?? 0, marks: q.parts.map(p => p.marks) })) : sizes(req);
  const count = Math.max(...shape.map(q => q.index)) + 1;
  const prior = original?.content;
  const names = profile.names.filter(name => !prior?.caseStudies.some(cs => cs.title === name));
  const caseStudies = Array.from({ length: count }, (_, i) => {
    const same = prior?.caseStudies[i];
    const title = same && !original?.options.newBusiness ? same.title : names[(i+seed) % names.length];
    const product = (original?.options.newProducts ? ["tool rolls", "window blinds"] : ["cycle bags", "garden cushions"])[i];
    const order = shape.flatMap((q,j) => q.index === i ? [j] : []);
    const source = sources(title, product, Boolean(original?.options.newFigures), req.kind === "quiz" && !req.outline?.flat().some(part => part.command === "Calculate"), order);
    if (same && !original?.options.newFigures) source.tables = tablesFor(same);
    return source;
  });
  let n = 0;
  const maths = wantsCalculation(req.focus) && req.kind !== "quiz" && req.marks >= 8
    ? req.topics.filter(t => /cash flow|break-even analysis/i.test(t)) : [];
  const options = [...maths, ...req.topics.filter(t => !maths.includes(t))];
  const outline = shape.map((q,i) => ({
    number: i+1, caseStudyIndex: q.index,
    parts: q.marks.map((marks,j) => {
      const old = prior?.questions[i];
      const before = old?.parts[j];
      const asked = original || req.kind === "mock" ? undefined : req.outline?.[i]?.[j];
      const topic = asked?.topic ?? before?.topic ?? old?.topic ?? options[n % options.length];
      const tariff = unit.tariffs.find(t => t.marks === marks && t.command !== "Calculate");
      const commandWord = asked?.command ?? before?.commandWord ?? (before ? (before.originalText ?? before.text).split(" ")[0]
        : n < maths.length && marks === 2 ? "Calculate" : marks === 1 ? "State" : marks === 2 && req.kind === "quiz" ? "Identify" : tariff?.command ?? "Explain");
      const [action, yes, no] = decisions[i % decisions.length];
      const focus = [topic, commandWord, action, perspectives[j]].join(" ");
      n++;
      return { label: before?.label ?? "(" + "abcdefgh"[j] + ")", marks, commandWord, topic, focus,
        evidenceFor: commandWord === "Evaluate" ? yes : null, evidenceAgainst: commandWord === "Evaluate" ? no : null };
    }),
  }));
  return {
    sample: { subject: req.subject, unit: req.unit, seed },
    title: req.topics.slice(0, 2).join(" and ") + " practice",
    instructions: ["Answer every question.", "Use the information supplied. Explain your reasoning in full sentences."],
    caseStudies, outline,
  };
}

function numeric(source: Plan["caseStudies"][number], part: PlannedPart, topic: string, alternative: boolean) {
  const row = alternative ? 1 : 0;
  const cash = /cash flow/i.test(topic);
  const table = cash ? 0 : 1;
  const calculation: Calculation = {
    formula: cash ? "difference" : "breakEven", answer: 0, decimals: 0, unit: cash ? "£" : "items",
    cells: (cash ? [1,2] : [1,2,3]).map(column => ({ table, row, column })),
  };
  calculation.answer = recompute(source, calculation);
  const line = tablesFor(source)[table]?.rows[row]?.[0];
  const target = cash ? `the net cash flow for ${line} in whole pounds` : `the monthly break-even output for the ${line} line in whole items`;
  const link = /cash flow|break-even/i.test(topic) ? "" : ` This figure is used when studying ${topic.toLowerCase()}.`;
  const text = `Calculate ${target} at ${source.title}. Show your working.${link}`;
  const answer = cash ? "£" + calculation.answer : calculation.answer + " items";
  const method = cash ? "Deduct payments from receipts" : "Divide the fixed cost by the selling price less variable cost per item";
  const guidance = [method + " [1]", answer + " [" + (part.marks - 1) + "]"];
  return { text, answer, guidance, calculation };
}

function recall(topic: string, marks: number, n: number, edition: number, detail: string) {
  const phrase = topic.toLowerCase();
  const single = marks === 1;
  const material: Record<string, [string, string[]][]> = {
    "Business objectives": [
      ["one non-financial business objective", ["Cut waste per order"]],
      ["one financial business objective", ["Increase profit"]],
      ["two business objectives that may conflict", ["Increase short-term profits", "Invest in growth"]],
      ["two ways to measure progress towards a business objective of growth", ["Change in sales", "Change in market share"]],
      ["one business objective for a social enterprise", ["Provide jobs for local people"]],
      ["two reasons for changing business objectives", ["A new owner takes control", "Demand falls sharply"]],
    ],
    "Organisational culture": [
      ["one factor that can shape organisational culture", ["The owner’s leadership style"]],
      ["one way new staff learn an organisation’s culture", ["Observing how colleagues respond to mistakes"]],
      ["two signs of a participative organisational culture", ["Workers propose changes", "Teams share decisions"]],
      ["two influences on organisational culture during expansion", ["Recruitment choices", "Behaviour of new managers"]],
      ["one way a manager can reinforce organisational culture", ["Reward staff for sharing ideas"]],
      ["two ways to find out about a firm’s organisational culture", ["Ask employees about their experience", "Observe a team meeting"]],
    ],
    Motivation: [
      ["one financial method of motivation", ["Commission"]],
      ["one method of motivation that does not involve pay", ["Job rotation"]],
      ["two methods of motivation linked to pay", ["Piece rate", "Profit sharing"]],
      ["two ways to improve motivation by changing a job", ["Job enrichment", "Job rotation"]],
      ["one possible sign of low motivation", ["High absenteeism"]],
      ["two ways to recognise achievement and improve motivation", ["A thank-you from a manager", "An award voted for by colleagues"]],
    ],
  };
  const example = n < 2 ? material[topic]?.[edition === 2 && n === 0 ? (single ? 4 : 5) : (single ? 0 : 2) + (n + edition) % 2] : undefined;
  if (example) return { task: example[0], points: example[1] };
  const terms = detail.split(/[;,]/).map(t => t.trim().replace(/[.]$/, "")).filter(t => t.length > 2 && !/\d/.test(t));
  const aspect = ["idea", "factor", "term", "issue", "consideration", "feature", "concept", "decision"][n % 8];
  return {
    task: (single ? "one " + aspect : "two " + aspect + "s") + [" linked to ", " relevant to ", " associated with "][edition] + phrase,
    points: Array.from({ length: marks }, (_, i) => terms[(n+i) % terms.length] || "Any valid example of " + phrase),
  };
}

export function demoQuestion(plan: Sample, index: number, includeModel: boolean, twist = "", request?: PaperRequest, edition = twist ? 2 : plan.sample?.seed ? 1 : 0): GeneratedQuestion {
  const q = plan.outline[index];
  const cs = plan.caseStudies[q.caseStudyIndex];
  const context = request ?? plan.sample!;
  const profile = getProfile(context.subject);
  const unit = getUnitProfile(context);
  const result: GeneratedQuestion = { stem: null, parts: [], markScheme: [], modelAnswer: null };
  const models: string[] = [];
  for (const [i, raw] of q.parts.entries()) {
    const p = partDetails(q, raw);
    const { topic, commandWord: word, marks, label } = p;
    const firm = cs.title;
    const [action, positive, negative, effect] = decisions[index % decisions.length];
    const yes = p.evidenceFor ?? positive;
    const no = p.evidenceAgainst ?? negative;
    const variant = edition !== 0;
    const issue = variant ? no : yes;
    const subject = topic.toLowerCase();
    let text: string;
    let answer: string;
    let guidance: string[];
    let calculation: Calculation | null = null;
    let levels: GeneratedQuestion["markScheme"][number]["levels"] = null;
    if (word === "Calculate") {
      ({ text, answer, guidance, calculation } = numeric(cs, p, topic, variant));
      const earlier = plan.outline.flatMap(other => other.parts.map((part, j) => ({ part, number: other.number, j })))
        .filter(x => x.part.commandWord === "Calculate" && (x.number < q.number || (x.number === q.number && x.j < i))).length;
      if (request?.outline && earlier) text += ` Rowan will use this to plan ${perspectives[(earlier - 1) % perspectives.length]}.`;
    } else if (word === "State" || word === "Identify") {
      const earlier = [...plan.outline.slice(0, index).flatMap(other => other.parts), ...q.parts.slice(0, i)]
        .filter(x => x.topic === topic && x.marks === marks).length;
      const { task, points } = recall(topic, marks, earlier, edition, unit.content[topic]);
      const context = ["", " in a growing workshop", " in a newly opened workshop"][edition];
      text = word + " " + task + context + ".";
      guidance = points.map(point => point + " [1]");
      answer = points.join(". ") + ".";
    } else {
      const decision = `${firm}’s plan to ${action}`;
      const tip = edition === 2 ? "Consider the effect of a delay on the contract." : variant ? "Consider the concerns raised by staff." : "Use the owner’s reasons for the plan.";
      const angle = twist === "easier" ? "Use the details about the workshop." : twist === "harder" ? "Consider what could change over time." : tip;
      const count = marks === 10 ? "three" : "two";
      if (word === "Evaluate") {
        text = variant ? `Evaluate whether ${firm} should delay its plan to ${action}. Base your judgement on ${subject}.`
          : `Evaluate ${decision} in the light of ${subject}. Justify your judgement.`;
        guidance = [
          `Link ${subject} to the decision to ${action}. As ${yes}, the plan could help the workshop win the contract.`,
          `Weigh the risk that ${no}. Explain why ${effect}.`,
          "Reward either conclusion where the pupil weighs the two consequences, explains a condition and communicates the argument clearly.",
        ];
        answer = `The decision about ${subject} matters because ${yes}. This could help the workshop win the contract. However, ${no}, so ${effect}. I would delay the decision until the team has agreed how to protect deliveries. The contract has little value if the workshop cannot fulfil it.`;
      } else if (word === "Analyse") {
        text = `Analyse ${count} ways in which ${subject} could affect ${decision}. ${angle}`;
        guidance = [`Credit up to ${count} developed effects. Relate ${subject} to the fact that ${yes}.`, `Explain how the constraint that ${no} affects output, costs or reliability. Accept other supported chains.`];
        answer = `As ${yes}, the plan could make weekly deliveries more dependable and protect repeat sales. Yet ${no}. This means ${effect}. ${marks === 10 ? "A delay would also leave materials unused, tying up cash needed for the next order." : ""}`;
      } else {
        const side = variant ? "risk" : "benefit";
        text = `Explain ${marks === 6 ? "two ways" : "one way"} in which ${subject} could affect ${decision}. ${angle}`;
        const reason = `Link a ${side} of the decision to ${subject}`;
        const application = `Use the fact that ${issue} to explain the likely effect on deliveries`;
        guidance = usesLevels(marks, word) ? [reason + ".", application + ".", "Reward a second distinct explanation tied to the supply contract."] :
          [reason + " [" + Math.floor(marks / 2) + "]", application + " [" + Math.ceil(marks / 2) + "]"];
        answer = `For ${firm}, ${subject} matters because ${issue}. This affects the ability to deliver weekly orders and keep the contract.` +
          (marks === 6 ? ` Also, ${no}, so ${effect}.` : "");
        if (topic === "Business objectives" && index === 1 && marks === 4) {
          const objective = variant ? "keeping experienced workers" : "growth through the supply contract";
          text = `Explain how a business objective of ${objective} might affect ${firm}’s plan to add a weekend shift. ${angle}`;
          guidance = variant ? [
            "Recognise that compulsory weekend work conflicts with retaining trained staff [2]",
            "Link opposition to possible resignations and a decision to offer voluntary shifts instead [2]",
          ] : [
            "Explain how an extra shift could increase output to win a larger order [2]",
            "Use the spare machines to show how the workshop could meet demand without buying equipment [2]",
          ];
          answer = variant ? "Trained staff oppose weekend work. Making it compulsory risks resignations, so Rowan could offer voluntary shifts to retain skilled workers." :
            "Rowan wants to grow sales by winning a contract. A weekend shift would put spare machines to work, allowing the workshop to fill a larger order without waiting for new equipment.";
        }
      }
      if (usesLevels(marks, word)) {
        const criteria = [
          `Identifies a relevant point about ${subject} without explaining its effect.`,
          `Explains how a workshop fact affects the decision to ${action}.`,
          word === "Evaluate" ? `Develops competing consequences for ${firm} and compares their importance.` :
            `Explains the requested points separately with clear connections between evidence and consequences for ${firm}.`,
          "Reaches a clear judgement by weighing the trade-off and showing which constraint would change the decision.",
        ];
        levels = levelBands(profile, marks).map(b => ({ ...b, descriptor: criteria[Number(b.level.at(-1)) - 1] }));
        if (word === "Evaluate" && levels.length === 3) levels[0].descriptor += " Justifies a conclusion using both sides.";
      }
    }
    if (i && q.parts.slice(0,i).some(x => x.commandWord === word && x.topic === topic) && !["State", "Identify", "Calculate"].includes(word)) {
      text += " Focus on " + perspectives[i] + ".";
      answer += " This would also affect " + perspectives[i] + " if the buyer changes the order.";
    }
    result.parts.push({ label, marks, text, answerLines: Math.max(2, marks * 2) });
    result.markScheme.push({ label, marks, calculation, guidance, levels });
    models.push(label + " " + answer);
  }
  result.modelAnswer = includeModel ? models.join("\n") : null;
  return result;
}

export function checkedDemo(req: PaperRequest, plan: Sample, index: number, avoid: string[], twist = "") {
  const preferred = twist ? 2 : plan.sample?.seed ? 1 : 0;
  for (const edition of new Set([preferred, 0, 1, 2])) {
    const item = demoQuestion(plan, index, req.includeModelAnswers, twist, req, edition);
    if (!questionIssues(req, plan, index, item, avoid).length) return item;
  }
  throw new QualityError();
}

export function sleep(ms: number) {
  return new Promise(resolve => setTimeout(resolve, ms));
}
