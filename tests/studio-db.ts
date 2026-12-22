export function isolatedDatabase() {
  delete process.env.DATABASE_URL;
  const name = process.env.SETWISE_ISOLATED_PG;
  if (name) {
    const { PGHOST, PGPORT } = process.env;
    if (!/^setwise_test_[a-f0-9]{32}$/.test(name) || !PGHOST?.startsWith("/") || !PGPORT || !/^\d+$/.test(PGPORT)) throw new Error("Expected a new local test database");
    process.env.DATABASE_URL = `postgresql:///${name}?host=${encodeURIComponent(PGHOST)}&port=${PGPORT}`;
  }
  process.env.PGLITE_DIR = "memory://";
}
