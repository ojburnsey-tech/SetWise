export function fileName(title: string, limit = 80) {
  const clean = title.normalize("NFC").replace(/[^\p{L}\p{M}\p{N} ._'’&(),+-]+/gu, " ").replace(/\s+/g, " ").trim();
  return [...clean].slice(0, limit).join("").trim() || "Setwise paper";
}

export function fileDisposition(kind: "attachment" | "inline", name: string) {
  const plain = name.normalize("NFKD").replace(/[^\x20-\x7e]|["\\]/g, "").replace(/\s+/g, " ").trim();
  const simple = plain.startsWith(".") ? "Setwise paper" + plain : plain;
  if (simple === name) return `${kind}; filename="${name}"`;
  const encoded = encodeURIComponent(name).replace(/['()*]/g, (c) => "%" + c.charCodeAt(0).toString(16).toUpperCase());
  return `${kind}; filename="${simple}"; filename*=UTF-8''${encoded}`;
}
