import { isStyled, joinRuns, styledLines, type Run } from "./wording";

const escape = (text: string) => text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

export function toHtml(text: string) {
  const html = (isStyled(text) ? styledLines(text) : text.split("\n").map((line) => [{ text: line, bold: false, underline: false }]))
    .map((line) => line.map(({ text, bold, underline }) => {
      const inner = underline ? `<u>${escape(text)}</u>` : escape(text);
      return bold ? `<b>${inner}</b>` : inner;
    }).join(""))
    .join("<br>");
  return text.endsWith("\n") ? `${html}<br>` : html;
}

type Look = Pick<Run, "bold" | "underline">;

function lookOf(el: HTMLElement, look: Look): Look {
  const { fontWeight, textDecorationLine, textDecoration } = el.style;
  const weight = fontWeight === "bold" ? 700 : fontWeight === "normal" ? 400 : Number(fontWeight);
  const lines = textDecorationLine || textDecoration;
  return {
    bold: weight ? weight >= 600 : look.bold || el.tagName === "B" || el.tagName === "STRONG",
    underline: look.underline || el.tagName === "U" || lines.includes("underline"),
  };
}

export function readWords(root: HTMLElement) {
  const lines: Run[][] = [[]];
  const newline = () => { lines.push([]); };
  const read = (node: ChildNode, look: Look) => {
    if (node.nodeType === Node.TEXT_NODE) {
      (node.nodeValue ?? "").replace(/\u00a0/g, " ").replace(/[\u200b\ufeff\ue010\ue011]/g, "").split("\n").forEach((text, i) => {
        if (i) newline();
        if (text) lines.at(-1)!.push({ text, ...look });
      });
      return;
    }
    if (!(node instanceof HTMLElement)) return;
    if (node.tagName === "BR") return newline();
    if (/^(DIV|P|LI)$/.test(node.tagName) && (lines.length > 1 || lines[0].length)) newline();
    const next = lookOf(node, look);
    node.childNodes.forEach((child) => read(child, next));
  };
  root.childNodes.forEach((child) => read(child, { bold: false, underline: false }));
  if (lines.length > 1 && !lines.at(-1)!.length) lines.pop();
  return joinRuns(lines);
}

function stops(root: HTMLElement) {
  const found: { node: Node; length: number }[] = [];
  const read = (node: Node) => {
    if (node.nodeType === Node.TEXT_NODE) found.push({ node, length: node.nodeValue?.length ?? 0 });
    else if (node.nodeName === "BR") found.push({ node, length: 1 });
    else node.childNodes.forEach(read);
  };
  read(root);
  return found;
}

export function selectedRange(root: HTMLElement): [number, number] | null {
  const selection = window.getSelection();
  if (!selection?.rangeCount || !root.contains(selection.anchorNode) || !root.contains(selection.focusNode)) return null;
  const range = selection.getRangeAt(0);
  const measure = (container: Node, offset: number) => {
    let at = 0;
    for (const { node, length } of stops(root)) {
      if (node === container) return at + offset;
      const point = document.createRange();
      point.selectNode(node);
      if (point.comparePoint(container, offset) <= 0) return at;
      at += length;
    }
    return at;
  };
  return [measure(range.startContainer, range.startOffset), measure(range.endContainer, range.endOffset)];
}

export function placeSelection(root: HTMLElement, from: number, to = from) {
  const all = stops(root);
  const find = (wanted: number): [Node, number] => {
    let at = 0;
    for (const { node, length } of all) {
      if (node.nodeName === "BR" ? wanted === at : wanted <= at + length) {
        return node.nodeName === "BR" ? [node.parentNode!, [...node.parentNode!.childNodes].indexOf(node as ChildNode)] : [node, wanted - at];
      }
      at += length;
    }
    return [root, root.childNodes.length];
  };
  const selection = window.getSelection();
  if (!selection) return;
  const [a, x] = find(from);
  const [b, y] = find(to);
  selection.setBaseAndExtent(a, x, b, y);
}
