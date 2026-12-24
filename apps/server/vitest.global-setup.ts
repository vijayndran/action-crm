/**
 * Runs migrations once before any test file starts, so per-file
 * `runMigrations()` calls in beforeAll become read-only no-ops and
 * parallel workers never race on DDL. No-op without DATABASE_URL
 * (unit-only runs).
 */
export async function setup(): Promise<void> {
  const url = process.env.DATABASE_URL;
  if (!url) return;
  const mod = await import(new URL("../../packages/db/src/index.js", import.meta.url).href);
  await mod.runMigrations(url);
}
