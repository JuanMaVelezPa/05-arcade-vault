import { describe, expect, it } from "vitest";

import {
  MAX_GAME_ID,
  MAX_SCORE,
  cleanEmail,
  cleanUsername,
  validGameId,
  validPassword,
  validScore,
} from "@/lib/validation";

// Limits are written as numbers, not taken from the module, so that changing a
// rule by mistake fails here
describe("cleanEmail", () => {
  it("trims a valid email", () => {
    expect(cleanEmail("  player@example.com ")).toBe("player@example.com");
  });

  it("accepts 254 characters and rejects 255", () => {
    const domain = "@example.com";
    const ofLength = (n: number) => "a".repeat(n - domain.length) + domain;
    expect(cleanEmail(ofLength(254))).toBe(ofLength(254));
    expect(cleanEmail(ofLength(255))).toBeNull();
  });

  it.each(["", "player", "player@example", "a b@example.com", "a@@b.com"])(
    "rejects %j",
    (value) => {
      expect(cleanEmail(value)).toBeNull();
    },
  );

  it.each([null, undefined, 42, {}])("rejects the non-string %j", (value) => {
    expect(cleanEmail(value)).toBeNull();
  });
});

describe("validPassword", () => {
  const ofLength = (n: number) => "Aa1!".padEnd(n, "x");

  it.each([
    [7, false],
    [8, true],
    [72, true],
    [73, false],
  ])("with %i characters returns %s", (length, expected) => {
    expect(validPassword(ofLength(length))).toBe(expected);
  });

  it.each([
    ["lowercase", "AAAA111!"],
    ["uppercase", "aaaa111!"],
    ["digit", "AAAaaaa!"],
    ["symbol", "AAAaaa11"],
  ])("rejects a password without a %s", (_missing, value) => {
    expect(validPassword(value)).toBe(false);
  });

  it("rejects a non-string", () => {
    expect(validPassword(12345678)).toBe(false);
  });
});

describe("cleanUsername", () => {
  it("trims and converts to upper case", () => {
    expect(cleanUsername("  pix_el 9 ")).toBe("PIX_EL 9");
  });

  it("accepts 1 and 10 characters, rejects 0 and 11", () => {
    expect(cleanUsername("A")).toBe("A");
    expect(cleanUsername("A".repeat(10))).toBe("A".repeat(10));
    expect(cleanUsername("")).toBeNull();
    expect(cleanUsername("A".repeat(11))).toBeNull();
  });

  it.each(["   ", "ÑANDU", "A-B", "<b>", null, 7])("rejects %j", (value) => {
    expect(cleanUsername(value)).toBeNull();
  });
});

describe("validScore", () => {
  it.each([0, 1, 10_000_000])("accepts %i", (value) => {
    expect(validScore(value)).toBe(true);
  });

  it.each([-1, 10_000_001, 1.5, NaN, Infinity, "100", null])(
    "rejects %s",
    (value) => {
      expect(validScore(value)).toBe(false);
    },
  );

  it("exposes the database limit", () => {
    expect(MAX_SCORE).toBe(10_000_000);
  });
});

describe("validGameId", () => {
  it("accepts 1 to 64 characters", () => {
    expect(MAX_GAME_ID).toBe(64);
    expect(validGameId("tetris")).toBe(true);
    expect(validGameId("a".repeat(64))).toBe(true);
    expect(validGameId("a".repeat(65))).toBe(false);
  });

  it.each(["", null, 5])("rejects %j", (value) => {
    expect(validGameId(value)).toBe(false);
  });
});
