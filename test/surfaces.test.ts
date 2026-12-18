import { describe, expect, it } from "vitest";
import { measureRuns } from "../src/surfaces";

function surface(rest: number[], max = 9) {
  return {
    rest: Float32Array.from(rest),
    room: new Float32Array(rest.length),
    max,
    runOf: new Int16Array(rest.length),
    runs: [] as [number, number][],
    seen: new Uint8Array(0),
  };
}

describe("measureRuns", () => {
  it("splits piles at gaps", () => {
    const s = surface([NaN, 0, 0, 0, NaN, 0, 0]);
    measureRuns(s);
    expect(s.runs).toEqual([
      [1, 3],
      [5, 6],
    ]);
    expect(Array.from(s.runOf)).toEqual([-1, 0, 0, 0, -1, 1, 1]);
  });

  it("splits piles at tall steps", () => {
    const s = surface([0, 0, 10, 10]);
    measureRuns(s);
    expect(s.runs).toEqual([
      [0, 1],
      [2, 3],
    ]);
  });

  it("tapers piles towards their ends, up to the most they hold", () => {
    const s = surface(new Array(41).fill(0), 9);
    measureRuns(s);
    expect(s.room[0]).toBe(1);
    expect(s.room[20]).toBe(9);
    expect(s.room[1]).toBeGreaterThan(s.room[0]);
  });
});
