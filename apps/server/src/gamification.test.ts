import { describe, expect, it } from "vitest";
import {
  questWindow,
  rankContestStandings,
  rankLeaderboard,
  slugBadgeKey,
} from "./gamification.js";
import {
  allowedSubscriptionTransitions,
  canTransitionSubscription,
  isRenewingSoon,
  isSubscriptionStatus,
} from "./subscriptions.js";

describe("quest windows", () => {
  const now = new Date("2026-05-17T12:00:00Z");

  it("week quests run 7 days from creation day (UTC)", () => {
    const w = questWindow({ periodType: "week", createdAt: "2026-05-15T09:30:00Z" }, now);
    expect(w.since.toISOString()).toBe("2026-05-15T00:00:00.000Z");
    expect(w.until.toISOString()).toBe("2026-05-22T00:00:00.000Z");
  });

  it("expired windows freeze at their true expiry", () => {
    const w = questWindow({ periodType: "week", createdAt: "2026-04-01T00:00:00Z" }, now);
    expect(w.since.toISOString()).toBe("2026-04-01T00:00:00.000Z");
    expect(w.until.toISOString()).toBe("2026-04-08T00:00:00.000Z");
  });

  it("all_time quests are open-ended (capped at tomorrow)", () => {
    const w = questWindow({ periodType: "all_time", createdAt: "2026-01-01T00:00:00Z" }, now);
    expect(w.since.toISOString()).toBe("2026-01-01T00:00:00.000Z");
    expect(w.until.toISOString()).toBe("2026-05-18T00:00:00.000Z");
  });
});

describe("badge keys and rankings", () => {
  it("slugifies badge names", () => {
    expect(slugBadgeKey("First Deal")).toBe("first-deal");
    expect(slugBadgeKey("  Top  Closer!! ")).toBe("top-closer");
    expect(slugBadgeKey("!!!")).toBe("badge");
  });

  it("leaderboard sorts by points then deals, with competition ranks on ties", () => {
    const ranked = rankLeaderboard([
      { userId: "u2", email: "b@x.test", points: 100, dealsClosed: 1, activitiesLogged: 9 },
      { userId: "u1", email: "a@x.test", points: 200, dealsClosed: 2, activitiesLogged: 0 },
      { userId: "u3", email: "c@x.test", points: 100, dealsClosed: 1, activitiesLogged: 0 },
      { userId: "u4", email: "d@x.test", points: 100, dealsClosed: 3, activitiesLogged: 0 },
    ]);
    expect(ranked.map((r) => r.userId)).toEqual(["u1", "u4", "u2", "u3"]);
    expect(ranked.map((r) => r.rank)).toEqual([1, 2, 3, 3]);
  });

  it("contest winner is null on ties, leaders listed", () => {
    const tie = rankContestStandings(
      [
        { userId: "u1", email: "a@x.test", dealsClosedInTerritory: 2 },
        { userId: "u2", email: "b@x.test", dealsClosedInTerritory: 2 },
      ],
      10,
    );
    expect(tie.winner).toBeNull();
    expect(tie.leaders).toHaveLength(2);
    const win = rankContestStandings(
      [
        { userId: "u1", email: "a@x.test", dealsClosedInTerritory: 3 },
        { userId: "u2", email: "b@x.test", dealsClosedInTerritory: 1 },
      ],
      10,
    );
    expect(win.winner?.userId).toBe("u1");
    expect(win.winner?.points).toBe(30);
  });
});

describe("subscription lifecycle", () => {
  it("enforces the transition graph, admin-only reactivation", () => {
    expect(canTransitionSubscription("trialing", "active", false)).toBe(true);
    expect(canTransitionSubscription("active", "past_due", false)).toBe(true);
    expect(canTransitionSubscription("past_due", "active", false)).toBe(true);
    expect(canTransitionSubscription("cancelled", "active", false)).toBe(false);
    expect(canTransitionSubscription("cancelled", "active", true)).toBe(true);
    expect(canTransitionSubscription("active", "trialing", true)).toBe(false);
    expect(allowedSubscriptionTransitions("cancelled", true)).toContain("active");
    expect(allowedSubscriptionTransitions("cancelled", false)).toEqual([]);
  });

  it("flags renewals inside the window only for live subscriptions", () => {
    const today = new Date("2026-05-17T12:00:00Z");
    expect(isRenewingSoon({ status: "active", renewalDate: "2026-06-01" }, 30, today)).toBe(true);
    expect(isRenewingSoon({ status: "active", renewalDate: "2026-08-01" }, 30, today)).toBe(false);
    expect(isRenewingSoon({ status: "cancelled", renewalDate: "2026-05-20" }, 30, today)).toBe(false);
    expect(isRenewingSoon({ status: "active", renewalDate: null }, 30, today)).toBe(false);
    expect(isSubscriptionStatus("active")).toBe(true);
    expect(isSubscriptionStatus("paused")).toBe(false);
  });
});
