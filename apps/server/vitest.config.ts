import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    globalSetup: ["./vitest.global-setup.ts"],
    // Cap workers so 20 parallel suites do not exhaust Postgres connections.
    maxWorkers: 8,
  },
});
