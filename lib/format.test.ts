import { afterEach, describe, expect, it, vi } from "vitest";

import {
  formatPlays,
  formatScoreDate,
  formatTimeAgo,
  runsLabel,
} from "@/lib/format";

describe("formatPlays", () => {
  it("shows NEW for a game without plays", () => {
    expect(formatPlays(0)).toBe("NEW");
  });

  it("groups thousands with commas", () => {
    expect(formatPlays(1)).toBe("1");
    expect(formatPlays(1234567)).toBe("1,234,567");
  });
});

describe("runsLabel", () => {
  it.each([
    [0, "RUNS SAVED"],
    [1, "RUN SAVED"],
    [2, "RUNS SAVED"],
  ])("%i reads as %s", (runs, expected) => {
    expect(runsLabel(runs)).toBe(expected);
  });
});

describe("formatScoreDate", () => {
  afterEach(() => vi.unstubAllEnvs());

  it("uses DD/MM/YYYY with leading zeros", () => {
    expect(formatScoreDate("2026-03-05T12:00:00Z")).toBe("05/03/2026");
  });

  it("uses the UTC day, whatever the server time zone is", () => {
    vi.stubEnv("TZ", "America/Bogota"); // UTC-5: still 31/12/2025 there
    expect(formatScoreDate("2026-01-01T02:00:00Z")).toBe("01/01/2026");
  });
});

describe("formatTimeAgo", () => {
  const now = new Date("2026-06-15T12:00:00Z");
  const secondsAgo = (s: number) =>
    formatTimeAgo(new Date(now.getTime() - s * 1000).toISOString(), now);

  const MIN = 60;
  const HOUR = 60 * MIN;
  const DAY = 24 * HOUR;

  it.each([
    [0, "just now"],
    [MIN - 1, "just now"],
    [MIN, "1 min ago"],
    [HOUR - 1, "59 min ago"],
    [HOUR, "1 h ago"],
    [DAY - 1, "23 h ago"],
    [DAY, "1 d ago"],
    [10 * DAY, "10 d ago"],
  ])("%i seconds ago reads as %s", (seconds, expected) => {
    expect(secondsAgo(seconds)).toBe(expected);
  });

  it("reads a date in the future as just now", () => {
    expect(secondsAgo(-HOUR)).toBe("just now");
  });
});
