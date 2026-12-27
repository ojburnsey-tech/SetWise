import type { PaperContent, QuestionPart } from "@/lib/papers/types";

export type CopySettings = { plain: boolean; scaffold: boolean; large: boolean };

export function copySettings(search: URLSearchParams): CopySettings {
  return { plain: search.get("plain") === "1", scaffold: search.get("scaffold") === "1", large: search.get("large") === "1" };
}

export function copyName(settings: CopySettings) {
  return [settings.large && "large print", settings.plain && "plain wording", settings.scaffold && "with prompts"].filter(Boolean).join(" - ") || "pupil copy";
}

export function pupilPart({ label, marks, text, answerLines, topic, commandWord, space }: QuestionPart): QuestionPart {
  return { label, marks, text, answerLines, topic, commandWord, ...(space ? { space } : {}) };
}

export function pupilPaper(content: PaperContent): PaperContent {
  return {
    title: content.title, unitLabel: content.unitLabel, minutes: content.minutes, totalMarks: content.totalMarks, ...(content.fit ? { fit: true } : {}),
    instructions: content.instructions, caseStudies: content.caseStudies,
    questions: content.questions.map(q => ({
      number: q.number, topic: q.topic, commandWord: q.commandWord, stem: q.stem, caseStudyIndex: q.caseStudyIndex, markScheme: [],
      tables: q.tables, figures: q.figures, listings: q.listings, ...(q.newPage ? { newPage: true } : {}),
      parts: q.parts.map(pupilPart),
    })),
  };
}

const shorter: [RegExp, string][] = [
  [/\bin order to\b/gi, "to"], [/\butilise\b/gi, "use"], [/\butilising\b/gi, "using"],
  [/\bthe extent to which\b/gi, "how far"], [/\bprior to\b/gi, "before"], [/\bsubsequent to\b/gi, "after"],
  [/\bat the present time\b/gi, "now"], [/\bin the event that\b/gi, "if"],
  [/\bis able to\b/gi, "can"], [/\bare able to\b/gi, "can"], [/\bwith regard to\b/gi, "about"],
  [/\bdue to the fact that\b/gi, "because"], [/\bways in which\b/gi, "ways"], [/\bway in which\b/gi, "way"],
  [/\bmake a decision about\b/gi, "decide on"],
  [/\bwith reference to the case study\b/gi, "using the case"], [/\buse the information supplied\b/gi, "use the information given"],
  [/\byour reasoning in full sentences\b/gi, "your reasons in full sentences"],
];

export function simplify(text: string, protectedTerms: string[]) {
  const safe: string[] = [];
  const terms = [...new Set(protectedTerms.filter(Boolean))].sort((a,b) => b.length-a.length);
  const patterns = terms.map(term => term.replace(/[.*+?^$()|[\]\\]/g, "\\$&"));
  if (/[\uE000\uE001]/.test(text)) return text;
  const pattern = new RegExp(['“[^”]+”', '‘[^’]+’', '"[^"]+"', "'[^']+'", ...patterns].join("|"), "gi");
  let result = text.replace(pattern, phrase => "\uE000" + (safe.push(phrase) - 1) + "\uE001");
  result = result.replace(/^Using the data, calculate\b/i, "Use the data. Calculate");
  for (const [re, replacement] of shorter) {
    result = result.replace(re, original => /^[A-Z]/.test(original) ? replacement[0].toUpperCase() + replacement.slice(1) : replacement);
  }
  return result.replace(/\uE000(\d+)\uE001/g, (_, i) => safe[Number(i)]);
}

function promptFor(part: QuestionPart, hasSource: boolean) {
  const command = (part.commandWord ?? part.text.match(/\b(?:state|identify|calculate|explain|analyse|evaluate)\b/i)?.[0] ?? "").toLowerCase();
  switch (command) {
    case "identify":
    case "state": return "Check how many separate points you need.";
    case "calculate": return "Check the units. Choose the figures, show each step and check your final rounding.";
    case "explain": return hasSource ? "Start with a point. Use a detail from the case to explain why it matters." : "Start with a point. Give a reason and explain how it supports your answer.";
    case "analyse": return "For each point, connect the evidence to a cause and then to a consequence.";
    case "evaluate": return "Consider both sides. Then weigh the evidence and justify your final judgement.";
    default: return "Underline the task. Plan a point and the information that supports it.";
  }
}

export function adaptPaper(input: PaperContent, settings: CopySettings) {
  const content = pupilPaper(input);
  const terms = content.caseStudies.map(c => c.title).concat(content.questions.flatMap(q => [q.topic, ...q.parts.map(p => p.topic ?? "")]));
  let changes = 0;
  const edit = (text: string) => {
    if (!settings.plain) return text;
    const next = simplify(text, terms);
    if (text !== next) changes++;
    return next;
  };
  content.instructions = content.instructions.map(edit);
  for (const q of content.questions) {
    if (q.stem) q.stem = edit(q.stem);
    for (const part of q.parts) {
      const start = part.text.search(/\r?\n[ \t]*\(?A[).:]?[ \t]+\S[^\r\n]*\r?\n(?:[ \t]*\r?\n)*[ \t]*\(?B[).:]?[ \t]+\S/);
      const options = start < 0 ? "" : part.text.slice(start);
      let question = edit(start < 0 ? part.text : part.text.slice(0, start));
      if (settings.scaffold) {
        const prompt = options ? "Read every option before choosing." :
          promptFor(part, q.caseStudyIndex !== -1 && content.caseStudies.length > 0);
        question += (/\n/.test(question.trim()) ? "\n" : " ") + "Plan your answer. " + prompt;
        if (!options) part.answerLines = Math.min(64, part.answerLines + (part.marks <= 2 ? 1 : 3));
      }
      part.text = question + options;
    }
  }
  return { content, changes };
}
