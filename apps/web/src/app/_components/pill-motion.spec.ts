import { describe, expect, it } from "vitest";
import { pillMotion } from "./pill-motion";

const NONE = -1;

describe("pillMotion", () => {
  it.each([
    [0, 1, "right"],
    [1, 0, "left"],
    [NONE, 0, "fade"],
    [0, NONE, "fade"],
  ])("%i번에서 %i번으로 가면 %s", (from, to, expected) => {
    expect(pillMotion(from, to)).toBe(expected);
  });
});
