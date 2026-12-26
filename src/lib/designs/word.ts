import { Document, Packer } from "docx";
import { staveWord } from "./stave/word";
import { dividerWord } from "./divider/word";
import { bibWord } from "./bib/word";
import { swatchWord } from "./swatch/word";
import { airmailWord } from "./airmail/word";
import { braceWord } from "./brace/word";
import { dialWord } from "./dial/word";
import { tallyWord } from "./tally/word";
import { highlighterWord } from "./highlighter/word";
import { mosaicWord } from "./mosaic/word";
import { formWord } from "./form/word";
import { columnWord } from "./column/word";
import { marbleWord } from "./marble/word";
import { tartanWord } from "./tartan/word";
import { skylineWord } from "./skyline/word";
import { constellationWord } from "./constellation/word";
import { crosswordWord } from "./crossword/word";
import { jigsawWord } from "./jigsaw/word";
import { stitchWord } from "./stitch/word";
import { rulerWord } from "./ruler/word";
import { flapWord } from "./flap/word";
import { sprigWord } from "./sprig/word";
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

const DESIGN_WORD: Record<DesignId, WordDesign> = { chambers: chambersWord, datum: datumWord, route: routeWord, copybook: copybookWord, raffle: raffleWord, fanfold: fanfoldWord, broadsheet: broadsheetWord, label: labelWord, phrasebook: phrasebookWord, numeral: numeralWord, stave: staveWord, divider: dividerWord, bib: bibWord, swatch: swatchWord, airmail: airmailWord, brace: braceWord, dial: dialWord, tally: tallyWord, highlighter: highlighterWord, mosaic: mosaicWord, form: formWord, column: columnWord, marble: marbleWord, tartan: tartanWord, skyline: skylineWord, constellation: constellationWord, crossword: crosswordWord, jigsaw: jigsawWord, stitch: stitchWord, ruler: rulerWord, flap: flapWord, sprig: sprigWord };

export async function renderDesignDocx(id: DesignId, c: DesignContext, what: "paper" | "markscheme" | "both") {
  const design = DESIGN_WORD[id];
  const document = new Document({
    creator: "SetAndMark",
    title: c.content.title,
    fonts: embedded(design),
    styles: { default: { document: { run: { font: design.body.font, size: Math.round(design.body.size * 2 * c.k) } } } },
    sections: [...(what !== "markscheme" ? await design.paper(c) : []), ...(what !== "paper" ? await design.scheme(c) : [])],
  });
  return Packer.toBuffer(document);
}
