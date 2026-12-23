import { afterAll, beforeAll, describe, expect, it } from "vitest";
import {
  bearerToken,
  signAccessToken,
  verifyAccessToken,
} from "./auth.js";

const TENANT = "22222222-2222-4222-8222-222222222222";

describe("JWT auth", () => {
  beforeAll(() => {
    process.env.JWT_SECRET = "test-secret-for-unit-tests";
  });
  afterAll(() => {
    delete process.env.JWT_SECRET;
  });

  it("round-trips claims", async () => {
    const token = await signAccessToken({
      tenantId: TENANT,
      userId: "user-9",
      roles: ["seller"],
    });
    const ctx = await verifyAccessToken(token);
    expect(ctx.tenantId).toBe(TENANT);
    expect(ctx.userId).toBe("user-9");
    expect(ctx.roles).toEqual(["seller"]);
  });

  it("rejects tampered tokens", async () => {
    const token = await signAccessToken({
      tenantId: TENANT,
      userId: "user-9",
      roles: ["seller"],
    });
    await expect(verifyAccessToken(token + "x")).rejects.toThrow(
      /invalid or expired/,
    );
  });

  it("parses bearer headers", () => {
    expect(bearerToken("Bearer abc.def")).toBe("abc.def");
    expect(bearerToken("Basic abc")).toBeNull();
    expect(bearerToken(undefined)).toBeNull();
  });
});
