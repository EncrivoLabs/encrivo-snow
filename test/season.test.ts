import { describe, expect, it } from "vitest";
import { inSeason } from "../src/season";

const winter = { from: [12, 1], until: [1, 7] } as const;
const summer = { from: [6, 1], until: [8, 31] } as const;

describe("inSeason", () => {
  it("is always in season without a season", () => {
    expect(inSeason(false, new Date(2026, 6, 4))).toBe(true);
  });

  it("runs across New Year", () => {
    expect(inSeason(winter, new Date(2026, 11, 1))).toBe(true);
    expect(inSeason(winter, new Date(2026, 11, 31))).toBe(true);
    expect(inSeason(winter, new Date(2027, 0, 7))).toBe(true);
    expect(inSeason(winter, new Date(2027, 0, 8))).toBe(false);
    expect(inSeason(winter, new Date(2026, 10, 30))).toBe(false);
  });

  it("handles a season inside one year", () => {
    expect(inSeason(summer, new Date(2026, 6, 15))).toBe(true);
    expect(inSeason(summer, new Date(2026, 8, 1))).toBe(false);
  });
});
