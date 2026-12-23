import type { DesignId } from "./index";
import type { Design } from "./kit";
import { chambers } from "./chambers/pdf";
import { copybook } from "./copybook/pdf";
import { datum } from "./datum/pdf";
import { raffle } from "./raffle/pdf";
import { route } from "./route/pdf";

export const DESIGN_PAGES: Record<DesignId, Design> = { chambers, datum, route, copybook, raffle };
