import { it,expect,vi } from "vitest";
import { strFromU8,unzipSync } from "fflate";
import { SAMPLE_PAPER } from "@/lib/sample-paper";
import { MINIMAL } from "@/lib/templates";
import { renderPdf } from "@/lib/export/pdf";
import { renderDocx } from "@/lib/export/docx";

vi.mock("server-only",()=>({}));

it("exports long questions, multiple wide tables, sterling, accents and levels in large print",async () => {
  const content = structuredClone(SAMPLE_PAPER);
  const cols = Array.from({length:8},(_,i)=>"Year "+i);
  content.caseStudies[0].tables = ["First caption","Second caption"].map(caption=>({caption,columns:cols,rows:[cols.map(()=>"£80")]}));
  content.questions[0].parts[0].text = "Explain the café’s decision. " + "Compare the costs. ".repeat(80);
  content.questions[0].modelAnswer = "Private answer";
  const options = {content,style:MINIMAL,subjectLabel:"Business Studies",levelLabel:"AS",enlarged:true,what:"both" as const};
  const xml = async (what:"paper"|"both") => strFromU8(unzipSync(await renderDocx({...options,what}))["word/document.xml"]);
  const both = await xml("both");
  for (const term of ["First caption","Second caption","Year 7","£80","café","Private answer","Level"]) expect(both.includes(term)).toBe(true);
  expect((await xml("paper")).includes("Private answer")).toBe(false);
  const pdf = await renderPdf(options);
  expect(pdf.slice(0,4).toString()).toBe("%PDF");
  expect(pdf.toString("latin1").match(/\/Type \/Page\b/g)?.length).toBeGreaterThan(2);
},30000);
