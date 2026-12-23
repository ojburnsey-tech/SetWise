import { Document, Packer } from "docx";
import { fanfoldWord } from "./fanfold/word";
import { broadsheetWord } from "./broadsheet/word";
import { labelWord } from "./label/word";
import { phrasebookWord } from "./phrasebook/word";
import { numeralWord } from "./numeral/word";
import { chambersWord } from "./chambers/word";
import { copybookWord } from "./copybook/word";
import { datumWord } from "./datum/word";
import type { DesignId } from "./index";
import type { DesignContext } from "./kit";
import { raffleWord } from "./raffle/word";
import { routeWord } from "./route/word";
import { embedded, type WordDesign } from "./word-kit";

const DESIGN_WORD: Record<DesignId, WordDesign> = { chambers: chambersWord, datum: datumWord, route: routeWord, copybook: copybookWord, raffle: raffleWord, fanfold: fanfoldWord, broadsheet: broadsheetWord, label: labelWord, phrasebook: phrasebookWord, numeral: numeralWord };

export async function renderDesignDocx(id: DesignId, c: DesignContext, what: "paper" | "markscheme" | "both") {
  const design = DESIGN_WORD[id];
  const document = new Document({
    creator: "Setwise",
    title: c.content.title,
    fonts: embedded(design),
    styles: { default: { document: { run: { font: design.body.font, size: Math.round(design.body.size * 2 * c.k) } } } },
    sections: [...(what !== "markscheme" ? design.paper(c) : []), ...(what !== "paper" ? design.scheme(c) : [])],
  });
  return Packer.toBuffer(document);
}
