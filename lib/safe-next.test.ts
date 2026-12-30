import { describe, expect, it } from "vitest";

import { safeNext } from "@/lib/safe-next";

describe("safeNext", () => {
  it.each(["/", "/games", "/player/tetris", "/game/snake?tab=top#scores"])(
    "keeps the same-origin path %s",
    (path) => {
      expect(safeNext(path)).toBe(path);
    },
  );

  // Each of these would send the user to another site after login
  it.each([
    "https://evil.com",
    "//evil.com",
    "/\\evil.com",
    "\\\\evil.com",
    "javascript:alert(1)",
    "evil.com",
    "/\t/evil.com",
    "/\n/evil.com",
  ])("rejects the open redirect %j", (next) => {
    expect(safeNext(next)).toBe("/games");
  });

  it.each([null, undefined, ""])("falls back to /games for %j", (next) => {
    expect(safeNext(next)).toBe("/games");
  });
});
