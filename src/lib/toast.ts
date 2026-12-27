export const TOAST_EVENT = "setwise:toast";

export type Toast = { text: string; tone?: "problem"; action?: { label: string; run: () => void } };

export function showToast(toast: Toast | null) {
  window.dispatchEvent(new CustomEvent<Toast | null>(TOAST_EVENT, { detail: toast }));
}
