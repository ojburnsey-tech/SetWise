export const CODE_LETTERS = "23456789ABCDEFGHJKMNPQRTUVWXY";
export const CODE_LENGTH = 6;

export const printTitle = (title: string, variant: string) => (variant === "A" ? title : `${title}, Version ${variant}`);

export const spokenCode = (code: string) => `${code.slice(0, 3)}-${code.slice(3)}`;

export function readCode(typed: string) {
  const code = typed.toUpperCase().replace(/^\s*CODE\b/, "").replace(/[\s-]/g, "");
  return code.length === CODE_LENGTH && [...code].every((letter) => CODE_LETTERS.includes(letter)) ? code : null;
}

const letters = (n: number): string => (n < 0 ? "" : letters(Math.floor(n / 26) - 1) + String.fromCharCode(65 + (n % 26)));

export function nextVariant(used: string[]) {
  const taken = new Set(["A", ...used]);
  let n = 1;
  while (taken.has(letters(n))) n++;
  return letters(n);
}
