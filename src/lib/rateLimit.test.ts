import { describe, expect, test, beforeEach } from "bun:test";
import { checkAiRateLimit, resetAiRateLimitForTests } from "./rateLimit";

describe("checkAiRateLimit", () => {
  beforeEach(() => resetAiRateLimitForTests());

  test("allows requests up to the limit, then blocks", () => {
    const now = 1_000_000;
    expect(checkAiRateLimit("user-a", 2, 60_000, now).allowed).toBe(true);
    expect(checkAiRateLimit("user-a", 2, 60_000, now + 1000).allowed).toBe(true);
    const blocked = checkAiRateLimit("user-a", 2, 60_000, now + 2000);
    expect(blocked.allowed).toBe(false);
    expect(blocked.retryAfterSeconds).toBeGreaterThan(0);
  });

  test("tracks users independently", () => {
    const now = 1_000_000;
    checkAiRateLimit("user-a", 1, 60_000, now);
    expect(checkAiRateLimit("user-a", 1, 60_000, now).allowed).toBe(false);
    expect(checkAiRateLimit("user-b", 1, 60_000, now).allowed).toBe(true);
  });

  test("resets after the window expires", () => {
    const now = 1_000_000;
    checkAiRateLimit("user-a", 1, 60_000, now);
    expect(checkAiRateLimit("user-a", 1, 60_000, now + 60_001).allowed).toBe(true);
  });
});
