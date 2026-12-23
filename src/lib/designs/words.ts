export function gridWords(title: string) {
  const plain = title.normalize("NFD").replace(/\p{M}/gu, "").replace(/[’‘]/g, "'").replace(/[–—]/g, "-").toUpperCase();
  return plain.replace(/[^A-Z0-9'&?!:\- ]/g, "").split(/\s+/).filter(Boolean);
}
