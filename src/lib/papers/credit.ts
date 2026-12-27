export function splitCredit(line: string) {
  const all = line.match(/\[\d+\]/g) ?? [];
  const last = /^([\s\S]*?)\s*\[(\d+)\]\.?\s*$/.exec(line);
  const denied = /^do not (credit|accept|award)/i.test(line);
  if (all.length === 1 && last?.[1]) return { text: last[1], marks: Number(last[2]), denied };
  return { text: line, marks: undefined, denied };
}
