import { expect, it } from "vitest";

it("isolates the suite before any test module can use a developer database or a delivery key", () => {
  expect(process.env.PGLITE_DIR).toBe("memory://");
  const name = process.env.SETWISE_ISOLATED_PG;
  if (name) {
    expect(name).toMatch(/^setwise_test_[a-f0-9]{32}$/);
    const url = new URL(process.env.DATABASE_URL!);
    expect(url.pathname).toBe("/" + name);
    expect(url.hostname).toBe("");
    expect(url.searchParams.get("host")).toBe(process.env.PGHOST);
  } else {
    expect(process.env.DATABASE_URL).toBeFalsy();
  }
  expect(process.env.ANTHROPIC_API_KEY).toContain("dummy");
  expect(process.env.RESEND_API_KEY).toBeFalsy();
  expect(process.env.STRIPE_SECRET_KEY).toBeFalsy();
});
