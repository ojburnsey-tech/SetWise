import "server-only";
import { ZodError } from "zod/v4";
import { StudioError } from "./papers";

export function actionError(e: unknown) {
  if (e instanceof StudioError) return { error: e.message };
  if (e instanceof ZodError) return { error: "Check your choices and try again." };
  return { error: "We couldn’t save that change. Check your connection and try again." };
}
