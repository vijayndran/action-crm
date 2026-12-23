import { describe, expect, it } from "vitest";
import { AuthError, resolveContext } from "./tenancy.js";

const TENANT = "11111111-1111-4111-8111-111111111111";

describe("resolveContext", () => {
  it("parses a valid context", () => {
    const ctx = resolveContext({
      "x-tenant-id": TENANT,
      "x-user-id": "user-1",
      "x-user-roles": "admin, seller",
    });
    expect(ctx.tenantId).toBe(TENANT);
    expect(ctx.userId).toBe("user-1");
    expect(ctx.roles).toEqual(["admin", "seller"]);
  });

  it("rejects a missing tenant header", () => {
    expect(() => resolveContext({})).toThrow(AuthError);
  });

  it("rejects an invalid tenant id", () => {
    expect(() => resolveContext({ "x-tenant-id": "nope" })).toThrow(AuthError);
  });

  it("defaults user and roles", () => {
    const ctx = resolveContext({ "x-tenant-id": TENANT });
    expect(ctx.userId).toBeNull();
    expect(ctx.roles).toEqual([]);
  });
});
