delete process.env.DATABASE_URL;
delete process.env.RESEND_API_KEY;
delete process.env.STRIPE_SECRET_KEY;
process.env.PGLITE_DIR = "memory://";
process.env.ANTHROPIC_API_KEY = "dummy";
process.env.DEMO_LIMITS = "on";

const { SETWISE_ISOLATED_PG: name, PGHOST, PGPORT } = process.env;
if (name) {
  if (!/^setwise_test_[a-f0-9]{32}$/.test(name) || !PGHOST?.startsWith("/") || !PGPORT || !/^\d+$/.test(PGPORT)) {
    throw new Error("Expected a new local test database");
  }
  process.env.DATABASE_URL = `postgresql:///${name}?host=${encodeURIComponent(PGHOST)}&port=${PGPORT}`;
}

export {};
