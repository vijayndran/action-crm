import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    globalSetup: ["./vitest.global-setup.ts"],
    // Cap workers so parallel suites do not exhaust Postgres connections
    // (each file opens admin+app pools; 8 workers intermittently saturated
    // the default 100-connection limit and flaked suite setup).
    maxWorkers: 4,
  },
});
