import { expect, it } from "vitest";
import robots from "@/app/robots";
import sitemap from "@/app/sitemap";

const rules = [robots().rules].flat()[0];
const longest = (path: string, list: string | string[] | undefined) =>
  Math.max(-1, ...[list ?? []].flat().filter(rule => path.startsWith(rule)).map(rule => rule.length));
const allowed = (path: string) => longest(path, rules.allow) >= longest(path, rules.disallow);

it("lets search engines read every page in the sitemap", () => {
  const paths = sitemap().map(page => new URL(page.url).pathname);
  expect(paths).toContain("/school-terms");
  expect(paths.filter(path => !allowed(path))).toEqual([]);
});

it("keeps signed-in areas out of search", () => {
  for (const path of ["/school", "/school/members", "/admin/activity", "/papers/new", "/dashboard"]) expect(allowed(path), path).toBe(false);
});
