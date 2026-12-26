import { unstable_rethrow } from "next/navigation";

export const SIGNED_OUT = "SIGNED_OUT";
export const TROUBLE_EVENT = "setwise:trouble";

export type Trouble = { text: string; signedOut: boolean };

export function readTrouble(error: unknown): Trouble {
  const digest = error && typeof error === "object" && "digest" in error ? String(error.digest) : "";
  return digest.startsWith(SIGNED_OUT)
    ? { text: "You've been signed out. Sign in again in another tab, then try again here. Nothing on this page has been lost.", signedOut: true }
    : { text: "We couldn't confirm that went through. Check your connection, then try again here.", signedOut: false };
}

export function tellTrouble(trouble: Trouble | null) {
  window.dispatchEvent(new CustomEvent<Trouble | null>(TROUBLE_EVENT, { detail: trouble }));
}

export function caughtTrouble(error: unknown): Trouble {
  unstable_rethrow(error);
  return readTrouble(error);
}

export async function attempt(run: () => Promise<unknown>) {
  try {
    await run();
    tellTrouble(null);
    return true;
  } catch (error) {
    tellTrouble(caughtTrouble(error));
    return false;
  }
}
