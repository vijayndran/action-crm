import { describe, expect, it } from "vitest";
import { templateDraft, type DraftContext } from "./draft.js";

function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const rnd = mulberry32(23);
const names = ["Jane Doe", "Sandra Clark", "Marcus Thorne", "", "  ", "A"];
const companies = ["Acme Corp", "Sunnyvale Echo Construction - Spraying System", "", undefined];
const goals = ["follow up", "Follow-Up on pricing", "share the proposal", "book a meeting", undefined];

function randomContext(): DraftContext {
  return {
    recipientName: names[Math.floor(rnd() * names.length)],
    company: companies[Math.floor(rnd() * companies.length)],
    stage: ["discovery", "negotiation"][Math.floor(rnd() * 2)],
    amountUsd: rnd() > 0.5 ? Math.floor(rnd() * 1_000_000) : null,
    lastTouch: rnd() > 0.7 ? "Call on Monday" : undefined,
    goal: goals[Math.floor(rnd() * goals.length)],
  };
}

describe("templateDraft properties", () => {
  it("property: never quotes a monetary amount, even when one is supplied", () => {
    for (let round = 0; round < 100; round++) {
      const ctx = randomContext();
      const draft = templateDraft(ctx);
      expect(draft.bodyText).not.toContain("$");
      if (ctx.amountUsd) {
        expect(draft.bodyText).not.toContain(ctx.amountUsd.toLocaleString("en-US"));
      }
    }
  });

  it("property: never repeats the goal after a follow-up opener", () => {
    for (let round = 0; round < 60; round++) {
      const draft = templateDraft({ ...randomContext(), goal: "follow up" });
      expect(draft.bodyText).not.toContain("we'd like to follow up");
      expect(draft.bodyText.toLowerCase()).not.toContain("following up regarding following up");
    }
  });

  it("property: personalizes the greeting whenever a recipient name exists", () => {
    for (let round = 0; round < 60; round++) {
      const ctx = randomContext();
      const draft = templateDraft(ctx);
      const first = ctx.recipientName?.trim().split(/\s+/)[0];
      if (first) expect(draft.bodyText.startsWith(`Hi ${first},`)).toBe(true);
      else expect(draft.bodyText.startsWith("Hi there,")).toBe(true);
    }
  });

  it("property: subject is never empty and drafting is deterministic", () => {
    for (let round = 0; round < 60; round++) {
      const ctx = randomContext();
      const draft = templateDraft(ctx);
      expect(draft.subject.trim().length).toBeGreaterThan(0);
      expect(templateDraft(ctx)).toEqual(draft);
    }
  });
});
