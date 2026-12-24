/**
 * Runs migrations once before any test file starts, so per-file
 * `runMigrations()` calls in beforeAll become read-only no-ops and
 * parallel workers never race on DDL. No-op without DATABASE_URL
 * (unit-only runs).
 *
 * Teardown drops the disposable test database afterwards — but only when
 * its name matches the `action_crm_ci<N>` pattern, so a misconfigured
 * DATABASE_URL can never drop the dev database. Set
 * VITEST_KEEP_TEST_DB=true to keep the database for debugging.
 */
export async function setup(): Promise<void> {
  const url = process.env.DATABASE_URL;
  if (!url) return;
  const mod = await import(new URL("../../packages/db/src/index.js", import.meta.url).href);
  await mod.runMigrations(url);
}

export async function teardown(): Promise<void> {
  const url = process.env.DATABASE_URL;
  if (!url || process.env.VITEST_KEEP_TEST_DB === "true") return;
  let parsed: URL;
  try {
    parsed = new URL(url);
  } catch {
    return;
  }
  const dbName = decodeURIComponent(parsed.pathname.replace(/^\//, ""));
  if (!/^action_crm_ci\d+$/.test(dbName)) return;
  const mod = await import(new URL("../../packages/db/src/index.js", import.meta.url).href);
  const admin = new URL(parsed);
  admin.pathname = "/postgres";
  const pool = mod.createPool(admin.toString());
  try {
    await pool.query(`DROP DATABASE IF EXISTS "${dbName}" WITH (FORCE)`);
  } finally {
    await pool.end();
  }
}
