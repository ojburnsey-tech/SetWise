import type { Starter } from "./index";

export function orderFor(code = "01234") {
  if (code.length !== 5 || !/^[0-5]+$/.test(code) || new Set(code).size !== 5) return null;
  return Array.from(code, Number);
}

export function selectQuestions(set: Starter, order: number[]) {
  return order.map(index => set.items[index]);
}

export function replaceQuestion(order: number[], index: number) {
  const spare = [0,1,2,3,4,5].find(i => !order.includes(i));
  if (spare === undefined || !(index in order)) throw new Error("Choose a question in this set.");
  return order.map((n, i) => i === index ? spare : n);
}
