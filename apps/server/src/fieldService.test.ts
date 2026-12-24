import { describe, expect, it } from "vitest";
import { optimizeRoute } from "./fieldService.js";

describe("route sequencing", () => {
  it("orders by nearest neighbour from the earliest scheduled stop", () => {
    const stops = [
      { id: "far", lat: 3.2, lng: 101.7, scheduledAt: "2026-06-01T09:00:00Z" },
      { id: "near", lat: 3.01, lng: 101.01, scheduledAt: "2026-06-01T10:00:00Z" },
      { id: "mid", lat: 3.05, lng: 101.05, scheduledAt: "2026-06-01T11:00:00Z" },
    ];
    // Earliest scheduled (far) starts; nearest from far is mid, then near.
    expect(optimizeRoute(stops)).toEqual(["far", "mid", "near"]);
  });

  it("falls back to scheduled order without coordinates", () => {
    const stops = [
      { id: "b", scheduledAt: "2026-06-01T10:00:00Z" },
      { id: "a", scheduledAt: "2026-06-01T09:00:00Z" },
    ];
    expect(optimizeRoute(stops)).toEqual(["a", "b"]);
  });

  it("appends coordinate-less stops after the routed sequence", () => {
    const stops = [
      { id: "nocoord", scheduledAt: "2026-06-01T08:00:00Z" },
      { id: "one", lat: 1, lng: 1, scheduledAt: "2026-06-01T09:00:00Z" },
      { id: "two", lat: 1.01, lng: 1.01, scheduledAt: "2026-06-01T07:00:00Z" },
    ];
    const order = optimizeRoute(stops);
    expect(order[2]).toBe("nocoord");
    expect(new Set(order).size).toBe(3);
  });
});
