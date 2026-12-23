export type Block =
  | { kind: "h2"; text: string }
  | { kind: "h3"; text: string }
  | { kind: "p"; text: string }
  | { kind: "ul"; items: string[] }
  | { kind: "table"; head: string[]; rows: string[][] };

const cells = (line: string) => line.replace(/^\||\|$/g, "").split("|").map((cell) => cell.trim());

export function blocks(source: string): Block[] {
  return source
    .trim()
    .split(/\n{2,}/)
    .map((chunk): Block => {
      const lines = chunk.trim().split("\n");
      if (chunk.startsWith("### ")) return { kind: "h3", text: chunk.slice(4) };
      if (chunk.startsWith("## ")) return { kind: "h2", text: chunk.slice(3) };
      if (lines.every((line) => line.startsWith("- "))) return { kind: "ul", items: lines.map((line) => line.slice(2)) };
      if (lines[0].startsWith("|")) return { kind: "table", head: cells(lines[0]), rows: lines.slice(2).map(cells) };
      return { kind: "p", text: lines.join(" ") };
    });
}

export type Span = { text: string; href?: string; bold?: boolean };

export function spans(text: string): Span[] {
  return text
    .split(/(\[[^\]]+\]\([^)]+\)|\*\*[^*]+\*\*)/)
    .filter(Boolean)
    .map((part) => {
      const link = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
      if (link) return { text: link[1], href: link[2] };
      return part.startsWith("**") ? { text: part.slice(2, -2), bold: true } : { text: part };
    });
}

export function plainText(source: string, base: string) {
  const inline = (text: string) =>
    spans(text)
      .map((s) => (s.href ? `${s.text} (${s.href.startsWith("/") ? base + s.href : s.href})` : s.text))
      .join("");
  return blocks(source)
    .map((b) => {
      if (b.kind === "ul") return b.items.map((item) => `- ${inline(item)}`).join("\n");
      if (b.kind === "table") return b.rows.map((row) => row.map((cell, i) => `${b.head[i]}: ${inline(cell)}`).join("\n")).join("\n\n");
      return b.kind === "p" ? inline(b.text) : inline(b.text).toUpperCase();
    })
    .join("\n\n");
}
