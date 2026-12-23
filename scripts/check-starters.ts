import assert from "node:assert/strict";
import { starterOptions, starterFor, orderFor, selectQuestions, replaceQuestion } from "@/lib/starters";

const list = starterOptions();
const prompts = new Set<string>();
let arrangements = 0;

for (const option of list) {
  const set = starterFor(option.value);
  assert(set);
  for (const [prompt] of set.items) {
    assert(!prompts.has(prompt), "Duplicate question in " + option.label + " · " + prompt);
    prompts.add(prompt);
  }
  const exercise = (prefix = "") => {
    if (prefix.length < 5) {
      for (const value of "012345") if (!prefix.includes(value)) exercise(prefix + value);
      return;
    }
    const order = orderFor(prefix);
    assert(order);
    const selected = selectQuestions(set, order);
    assert.equal(new Set(selected).size, 5);
    order.forEach((index, position) => {
      assert.deepEqual(set.items[index], selected[position]);
      const swap = replaceQuestion(order, position);
      assert.equal(new Set(swap).size, 5);
      assert(!order.includes(swap[position]));
      assert.equal(swap.filter((x,i) => x !== order[i]).length, 1);
    });
    arrangements++;
  };
  exercise();
}

console.log(list.length, "sets,", prompts.size, "distinct questions,", arrangements, "orders,", arrangements * 5, "single swaps.");
