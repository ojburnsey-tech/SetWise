import { describe, expect, it } from "vitest";
import { fileDisposition, fileName } from "@/lib/export/file-name";

describe("download names", () => {
  it("keeps accents, other alphabets and numbers", () => {
    expect(fileName("Élasticité et coût: l'économie")).toBe("Élasticité et coût l'économie");
    expect(fileName("Gaeilge: an tséimhiú")).toBe("Gaeilge an tséimhiú");
    expect(fileName("中文 title 😀")).toBe("中文 title");
  });

  it("drops characters a computer can't use in a file name, and never comes out empty", () => {
    expect(fileName('a/b\\c:d*e?f"g<h>i|j')).toBe("a b c d e f g h i j");
    expect(fileName("???")).toBe("Setwise paper");
    expect(fileName("é".repeat(200))).toHaveLength(80);
  });

  it("sends a plain name for old browsers and the full name for the rest", () => {
    expect(fileDisposition("attachment", "Quiz.pdf")).toBe('attachment; filename="Quiz.pdf"');
    expect(fileDisposition("attachment", "Élan.pdf")).toBe(`attachment; filename="Elan.pdf"; filename*=UTF-8''%C3%89lan.pdf`);
    expect(fileDisposition("inline", "中文.pdf")).toBe(`inline; filename="Setwise paper.pdf"; filename*=UTF-8''%E4%B8%AD%E6%96%87.pdf`);
    const header = fileDisposition("attachment", fileName("∫ x² dx ≤ π\r\nSet-Cookie: a=b") + ".pdf");
    expect(header).toMatch(/^[\x20-\x7e]+$/);
    expect(() => new Headers({ "content-disposition": header })).not.toThrow();
  });
});
