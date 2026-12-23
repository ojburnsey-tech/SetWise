import { chambersSample } from "./chambers/sample";
import { copybookSample } from "./copybook/sample";
import { datumSample } from "./datum/sample";
import type { DesignId } from "./index";
import { raffleSample } from "./raffle/sample";
import { routeSample } from "./route/sample";
import type { DesignSample } from "./types";

export const DESIGN_SAMPLES: Record<DesignId, DesignSample> = { chambers: chambersSample, datum: datumSample, route: routeSample, copybook: copybookSample, raffle: raffleSample };
