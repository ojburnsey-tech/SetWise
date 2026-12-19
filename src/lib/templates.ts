export type FontName = "Helvetica" | "Times-Roman" | "Inter" | "Atkinson" | "Lora";

export type TemplateStyle = {
  id: string;
  name: string;
  headingFont: FontName;
  bodyFont: FontName;
  headingWeight: "bold" | "normal";
  accent: string;
  builtIn: boolean;
  available: boolean;
};

export const FONTS: { id: FontName; label: string; docx: string; note: string }[] = [
  { id: "Helvetica", label: "Arial style", docx: "Arial", note: "Like real CCEA papers" },
  { id: "Times-Roman", label: "Times style", docx: "Times New Roman", note: "Traditional" },
  { id: "Inter", label: "Inter", docx: "Inter", note: "Clean and modern" },
  { id: "Atkinson", label: "Atkinson Hyperlegible", docx: "Atkinson Hyperlegible", note: "Easier for dyslexic readers" },
  { id: "Lora", label: "Lora", docx: "Lora", note: "Bookish serif" },
];

export const ACCENTS = ["#111111", "#23439A", "#0F6E5C", "#8A1C13", "#6B3FA0", "#B45309", "#0E7490", "#475569"];

export const MINIMAL: TemplateStyle = {
  id: "minimal",
  name: "Minimal",
  headingFont: "Helvetica",
  bodyFont: "Helvetica",
  headingWeight: "bold",
  accent: "#111111",
  builtIn: true,
  available: true,
};

export const BUILT_IN: TemplateStyle[] = [
  MINIMAL,
  ...Array.from({ length: 31 }, (_, i) => ({
    ...MINIMAL,
    id: `soon-${i + 2}`,
    name: `Template ${i + 2}`,
    builtIn: true,
    available: false,
  })),
];

export function fontDocx(f: string) {
  return FONTS.find((x) => x.id === f)?.docx ?? "Arial";
}

export function normaliseTemplate(t: {
  id: string;
  name: string;
  headingFont: string;
  bodyFont: string;
  headingWeight: string;
  accent: string;
}): TemplateStyle {
  const ok = (f: string): FontName => (FONTS.some((x) => x.id === f) ? (f as FontName) : "Helvetica");
  return {
    id: t.id,
    name: t.name,
    headingFont: ok(t.headingFont),
    bodyFont: ok(t.bodyFont),
    headingWeight: t.headingWeight === "normal" ? "normal" : "bold",
    accent: /^#[0-9a-fA-F]{6}$/.test(t.accent) ? t.accent : "#111111",
    builtIn: false,
    available: true,
  };
}
