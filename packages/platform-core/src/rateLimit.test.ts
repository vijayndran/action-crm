import { describe, expect, it } from "vitest";
import { RateLimiter } from "./rateLimit.js";

function mulberry32(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const SEEDS = [1, 2, 3, 42, 1337, 2024, 99991];

describe("RateLimiter", () => {
  it("allows max calls then rejects within a window", () => {
    const limiter = new RateLimiter({ windowMs: 1000, max: 3 });
    expect(limiter.take("a", 0)).toEqual({
      allowed: true,
      remaining: 2,
      retryAfterMs: 0,
    });
    expect(limiter.take("a", 10)).toEqual({
      allowed: true,
      remaining: 1,
      retryAfterMs: 0,
    });
    expect(limiter.take("a", 20)).toEqual({
      allowed: true,
      remaining: 0,
      retryAfterMs: 0,
    });
    const rejected = limiter.take("a", 30);
    expect(rejected.allowed).toBe(false);
    expect(rejected.remaining).toBe(0);
    expect(rejected.retryAfterMs).toBe(970);
  });

  it("tracks keys independently", () => {
    const limiter = new RateLimiter({ windowMs: 1000, max: 1 });
    expect(limiter.take("a", 0).allowed).toBe(true);
    expect(limiter.take("b", 0).allowed).toBe(true);
    expect(limiter.take("a", 0).allowed).toBe(false);
    expect(limiter.take("b", 0).allowed).toBe(false);
  });

  it("starts a fresh window once windowMs elapses", () => {
    const limiter = new RateLimiter({ windowMs: 100, max: 2 });
    limiter.take("k", 0);
    limiter.take("k", 0);
    expect(limiter.take("k", 99).allowed).toBe(false);
    const result = limiter.take("k", 100);
    expect(result.allowed).toBe(true);
    expect(result.remaining).toBe(1);
  });

  it("reset clears all buckets", () => {
    const limiter = new RateLimiter({ windowMs: 100, max: 1 });
    limiter.take("a", 0);
    expect(limiter.take("a", 0).allowed).toBe(false);
    limiter.reset();
    expect(limiter.size).toBe(0);
    expect(limiter.take("a", 0).allowed).toBe(true);
  });

  it("prunes expired buckets on take", () => {
    const limiter = new RateLimiter({ windowMs: 100, max: 1, maxKeys: 10 });
    limiter.take("a", 0);
    limiter.take("b", 50);
    expect(limiter.size).toBe(2);
    limiter.take("c", 120);
    expect(limiter.size).toBe(2);
  });

  it("evicts the oldest bucket when full", () => {
    const limiter = new RateLimiter({ windowMs: 1000, max: 1, maxKeys: 2 });
    expect(limiter.take("a", 0).allowed).toBe(true);
    expect(limiter.take("b", 1).allowed).toBe(true);
    expect(limiter.take("c", 2).allowed).toBe(true);
    expect(limiter.size).toBe(2);
    expect(limiter.take("a", 3).allowed).toBe(true);
    expect(limiter.size).toBe(2);
    expect(limiter.take("c", 4).allowed).toBe(false);
  });

  it("rejects invalid options", () => {
    expect(() => new RateLimiter({ windowMs: 0, max: 1 })).toThrow(RangeError);
    expect(() => new RateLimiter({ windowMs: 100, max: -1 })).toThrow(
      RangeError,
    );
    expect(
      () => new RateLimiter({ windowMs: 100, max: 1, maxKeys: 0 }),
    ).toThrow(RangeError);
  });

  it("never allows more than max calls in one window (property)", () => {
    for (const seed of SEEDS) {
      const rand = mulberry32(seed);
      const windowMs = 1000;
      const max = 1 + Math.floor(rand() * 10);
      const limiter = new RateLimiter({ windowMs, max });
      let allowed = 0;
      let now = 0;
      for (let i = 0; i < 200; i++) {
        now = Math.min(windowMs - 1, now + Math.floor(rand() * 10));
        if (limiter.take("key", now).allowed) allowed++;
      }
      expect(allowed).toBeLessThanOrEqual(max);
    }
  });

  it("allows a previously rejected key after the window elapses (property)", () => {
    for (const seed of SEEDS) {
      const rand = mulberry32(seed);
      const windowMs = 1 + Math.floor(rand() * 500);
      const max = 1 + Math.floor(rand() * 5);
      const limiter = new RateLimiter({ windowMs, max });
      const start = Math.floor(rand() * 1000);
      let rejected = false;
      for (let i = 0; i < max + 5; i++) {
        rejected = !limiter.take("k", start).allowed;
      }
      expect(rejected).toBe(true);
      const result = limiter.take("k", start + windowMs);
      expect(result.allowed).toBe(true);
      expect(result.remaining).toBe(max - 1);
    }
  });

  it("keeps retryAfterMs within [0, windowMs] (property)", () => {
    for (const seed of SEEDS) {
      const rand = mulberry32(seed);
      const windowMs = 1 + Math.floor(rand() * 1000);
      const max = 1 + Math.floor(rand() * 5);
      const limiter = new RateLimiter({ windowMs, max });
      let now = 0;
      for (let i = 0; i < 500; i++) {
        now += Math.floor(rand() * 200);
        const key = `key-${Math.floor(rand() * 20)}`;
        const result = limiter.take(key, now);
        expect(result.retryAfterMs).toBeGreaterThanOrEqual(0);
        expect(result.retryAfterMs).toBeLessThanOrEqual(windowMs);
        expect(result.remaining).toBeGreaterThanOrEqual(0);
      }
      const backwards = limiter.take("k", Math.max(0, now - 5000));
      expect(backwards.retryAfterMs).toBeGreaterThanOrEqual(0);
      expect(backwards.retryAfterMs).toBeLessThanOrEqual(windowMs);
    }
  });

  it("never exceeds maxKeys buckets (property)", () => {
    for (const seed of SEEDS) {
      const rand = mulberry32(seed);
      const maxKeys = 1 + Math.floor(rand() * 10);
      const limiter = new RateLimiter({ windowMs: 100, max: 5, maxKeys });
      for (let i = 0; i < 1000; i++) {
        limiter.take(`key-${i}`, i);
        expect(limiter.size).toBeLessThanOrEqual(maxKeys);
      }
    }
  });

  it("handles max 1 with a tiny window across many keys", () => {
    const limiter = new RateLimiter({ windowMs: 50, max: 1, maxKeys: 100 });
    for (let i = 0; i < 1000; i++) {
      const now = i * 3;
      const key = `k${i % 200}`;
      const first = limiter.take(key, now);
      expect(first.allowed).toBe(true);
      expect(first.remaining).toBe(0);
      const second = limiter.take(key, now);
      expect(second.allowed).toBe(false);
      expect(second.remaining).toBe(0);
      expect(second.retryAfterMs).toBeGreaterThanOrEqual(0);
      expect(second.retryAfterMs).toBeLessThanOrEqual(50);
      expect(limiter.size).toBeLessThanOrEqual(100);
    }
  });
});
