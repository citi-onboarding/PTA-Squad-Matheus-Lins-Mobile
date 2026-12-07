import { motionDuration, staggerDelay } from "@/shared/motion";

/**
 * Design D6 and `DESIGN.md` § Motion: durations come from `tokens.motion`,
 * converted once, and the entrance cascade steps 55 ms per item, capped at
 * the tenth item.
 */

describe("motion durations", () => {
  it.each([
    ["enter", 650],
    ["enter-title", 1000],
    ["press", 200],
    ["tab-v2", 250],
  ] as const)("reads %s from the tokens as %i ms", (role, ms) => {
    expect(motionDuration(role)).toBe(ms);
  });
});

describe("entrance cascade", () => {
  it.each([
    [0, 0],
    [1, 55],
    [3, 165],
    [10, 550],
    [25, 550],
  ])("delays item %i by %i ms", (index, ms) => {
    expect(staggerDelay(index)).toBe(ms);
  });
});
