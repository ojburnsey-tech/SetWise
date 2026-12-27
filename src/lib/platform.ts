"use client";

import { useSyncExternalStore } from "react";

const never = () => () => {};

export const isApple = () => typeof navigator !== "undefined" && /mac|iphone|ipad/i.test(navigator.platform || navigator.userAgent);

export function useApple() {
  return useSyncExternalStore(never, isApple, () => false);
}
