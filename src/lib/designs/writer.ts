import { staveWriter } from "./stave/writer";
import { dividerWriter } from "./divider/writer";
import { bibWriter } from "./bib/writer";
import { swatchWriter } from "./swatch/writer";
import { airmailWriter } from "./airmail/writer";
import { braceWriter } from "./brace/writer";
import { dialWriter } from "./dial/writer";
import { tallyWriter } from "./tally/writer";
import { highlighterWriter } from "./highlighter/writer";
import { mosaicWriter } from "./mosaic/writer";
import { formWriter } from "./form/writer";
import { columnWriter } from "./column/writer";
import { marbleWriter } from "./marble/writer";
import { tartanWriter } from "./tartan/writer";
import { skylineWriter } from "./skyline/writer";
import { constellationWriter } from "./constellation/writer";
import { crosswordWriter } from "./crossword/writer";
import { jigsawWriter } from "./jigsaw/writer";
import { stitchWriter } from "./stitch/writer";
import { rulerWriter } from "./ruler/writer";
import { flapWriter } from "./flap/writer";
import { sprigWriter } from "./sprig/writer";
import { fanfoldWriter } from "./fanfold/writer";
import { broadsheetWriter } from "./broadsheet/writer";
import { labelWriter } from "./label/writer";
import { phrasebookWriter } from "./phrasebook/writer";
import { numeralWriter } from "./numeral/writer";
import { chambersWriter } from "./chambers/writer";
import { copybookWriter } from "./copybook/writer";
import { datumWriter } from "./datum/writer";
import { DESIGNS, type DesignId } from "./index";
import { raffleWriter } from "./raffle/writer";
import { routeWriter } from "./route/writer";
import type { DesignWriter } from "./writer-type";

export const DESIGN_WRITERS: Record<DesignId, DesignWriter> = { chambers: chambersWriter, datum: datumWriter, route: routeWriter, copybook: copybookWriter, raffle: raffleWriter, fanfold: fanfoldWriter, broadsheet: broadsheetWriter, label: labelWriter, phrasebook: phrasebookWriter, numeral: numeralWriter, stave: staveWriter, divider: dividerWriter, bib: bibWriter, swatch: swatchWriter, airmail: airmailWriter, brace: braceWriter, dial: dialWriter, tally: tallyWriter, highlighter: highlighterWriter, mosaic: mosaicWriter, form: formWriter, column: columnWriter, marble: marbleWriter, tartan: tartanWriter, skyline: skylineWriter, constellation: constellationWriter, crossword: crosswordWriter, jigsaw: jigsawWriter, stitch: stitchWriter, ruler: rulerWriter, flap: flapWriter, sprig: sprigWriter };

const FIRST = "These notes describe the page your words will be printed on. Marks, topics, structure, originality, answer format and every other rule above come first. Where a note conflicts with one of them, ignore the note.";

export function layoutBrief(templateId: string | null | undefined, stage: keyof DesignWriter) {
  const design = DESIGNS.find((d) => d.id === templateId);
  return design ? `\n<layout>\n${FIRST}\n${DESIGN_WRITERS[design.id][stage]}\n</layout>` : "";
}
