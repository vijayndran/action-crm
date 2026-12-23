import { describe, expect, it } from "vitest";
import { authorize, type Actor } from "./authz.js";

const seller: Actor = { userId: "u1", roles: ["seller"] };
const approver: Actor = { userId: "u2", roles: ["approver"] };
const admin: Actor = { userId: "u3", roles: ["admin"] };
const viewer: Actor = { userId: "u4", roles: ["viewer"] };
const TENANT = "11111111-1111-4111-8111-111111111111";

describe("authorize (E1)", () => {
  it("allows seller to send email", () => {
    expect(authorize(seller, { type: "send_email", tenantId: TENANT }).allowed).toBe(true);
  });

  it("denies viewer everything", () => {
    expect(authorize(viewer, { type: "send_email", tenantId: TENANT }).allowed).toBe(false);
    expect(authorize(viewer, { type: "update_stage", tenantId: TENANT }).allowed).toBe(false);
  });

  it("gates large quotes behind approval", () => {
    expect(
      authorize(seller, { type: "generate_quote", tenantId: TENANT, amountUsd: 50_000 }).allowed,
    ).toBe(true);
    const big = authorize(seller, {
      type: "generate_quote",
      tenantId: TENANT,
      amountUsd: 150_000,
    });
    expect(big.allowed).toBe(false);
    expect(big.requiresApproval).toBe(true);
  });

  it("gates discounts above 20% behind approval", () => {
    expect(
      authorize(seller, { type: "apply_discount", tenantId: TENANT, discountPct: 10 }).allowed,
    ).toBe(true);
    const big = authorize(seller, {
      type: "apply_discount",
      tenantId: TENANT,
      discountPct: 25,
    });
    expect(big.allowed).toBe(false);
    expect(big.requiresApproval).toBe(true);
  });

  it("restricts deletes to admin and fails closed on unknown types", () => {
    expect(authorize(seller, { type: "delete_entity", tenantId: TENANT }).allowed).toBe(false);
    expect(authorize(admin, { type: "delete_entity", tenantId: TENANT }).allowed).toBe(true);
    expect(authorize(admin, { type: "nuke_everything", tenantId: TENANT }).allowed).toBe(false);
    expect(authorize(approver, { type: "rollback", tenantId: TENANT }).allowed).toBe(true);
    expect(authorize(seller, { type: "rollback", tenantId: TENANT }).allowed).toBe(false);
  });
});
