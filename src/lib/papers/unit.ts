export type UnitCode = { word: string; code: string; rest: string };

const CODES = [/^(AS|A2)(?:\s*(\d+))?(?=\s|$)(.*)$/, /^()(M\d+)\b(.*)$/, /^(Unit|Component|Paper)\s+([A-Z]?\d+)\b(.*)$/];

export function unitCode(label: string): UnitCode {
  const [, unit, name] = /^(?:Assessment Unit\s+)?([^:]*?)(?::\s*([\s\S]*))?$/.exec(label.trim()) ?? ["", label, ""];
  const described = (detail: string) => {
    const kept = detail.trim();
    if (!name) return kept;
    return kept && !name.toLowerCase().includes(kept.toLowerCase()) ? `${kept}: ${name}` : name;
  };
  for (const pattern of CODES) {
    const found = pattern.exec(unit);
    if (!found) continue;
    const [, word, digits, detail] = found;
    if (/^A[S2]$/.test(word)) return { word: "", code: [word, digits].filter(Boolean).join(" "), rest: described(detail) };
    return { word, code: digits, rest: described(detail) };
  }
  return { word: "", code: "", rest: label };
}

export const marksBeside = (instructions: string[]) =>
  instructions.map((line) => (/\bmarks?\b/i.test(line) ? line.replace(/\b(shown|given|printed) in (?:square )?brackets\b/gi, "$1 on the right") : line));

const RUNNING = 340;

export const asParagraph = (instructions: string[]) =>
  instructions.length > 0 && instructions.every((line) => !line.includes("\n")) && instructions.join(" ").length <= RUNNING
    ? instructions.map((line) => (/[.!?:]\W*$/.test(line) ? line.trim() : `${line.trim()}.`)).join(" ")
    : null;

export const withCommas = (cell: string) => cell.replace(/^([£€$]?)(\d{5,})(?=$|\.\d+$)/, (_, sign: string, digits: string) => sign + digits.replace(/\B(?=(\d{3})+$)/g, ","));

export function tableShare(table: { columns: string[]; rows: string[][] }, scale: number) {
  const letters = table.columns.reduce((sum, head, i) => sum + 5 + Math.max(head.length, ...table.rows.map((row) => (row[i] ?? "").length)), 0);
  return Math.min(1, Math.max(0.45, (letters * scale) / 72));
}
