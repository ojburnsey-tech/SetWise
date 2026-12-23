import type { DesignId } from "./index";
import type { Design } from "./kit";
import { stave } from "./stave/pdf";
import { divider } from "./divider/pdf";
import { bib } from "./bib/pdf";
import { swatch } from "./swatch/pdf";
import { airmail } from "./airmail/pdf";
import { fanfold } from "./fanfold/pdf";
import { broadsheet } from "./broadsheet/pdf";
import { label } from "./label/pdf";
import { phrasebook } from "./phrasebook/pdf";
import { numeral } from "./numeral/pdf";
import { chambers } from "./chambers/pdf";
import { copybook } from "./copybook/pdf";
import { datum } from "./datum/pdf";
import { raffle } from "./raffle/pdf";
import { route } from "./route/pdf";

export const DESIGN_PAGES: Record<DesignId, Design> = { chambers, datum, route, copybook, raffle, fanfold, broadsheet, label, phrasebook, numeral, stave, divider, bib, swatch, airmail };
