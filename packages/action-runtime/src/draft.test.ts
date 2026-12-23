import { describe, expect, it } from "vitest";
import { templateDraft } from "./draft.js";

describe("templateDraft (F8 baseline)", () => {
  it("uses only provided facts", () => {
    const withoutAmount = templateDraft({
      recipientName: "Jane Doe",
      company: "Acme Corp",
      goal: "confirm the demo",
    });
    expect(withoutAmount.bodyText).toContain("Hi Jane,");
    expect(withoutAmount.bodyText).toContain("Acme Corp");
    expect(withoutAmount.bodyText).not.toContain("$");
  });

  it("never quotes the internal deal amount to the recipient", () => {
    const withAmount = templateDraft({
      recipientName: "Jane Doe",
      company: "Acme Corp",
      amountUsd: 24000,
      goal: "confirm the demo",
    });
    expect(withAmount.bodyText).not.toContain("$");
    expect(withAmount.bodyText).not.toContain("24,000");
  });

  it("does not repeat the goal after a follow-up opener", () => {
    const draft = templateDraft({ goal: "follow up" });
    expect(draft.bodyText).toContain("Just following up.");
    expect(draft.bodyText).not.toContain("we'd like to follow up");
  });

  it("is deterministic", () => {
    const ctx = { recipientName: "Sam Seller", company: "Vendor", goal: "follow up" };
    expect(templateDraft(ctx)).toEqual(templateDraft(ctx));
  });
});
