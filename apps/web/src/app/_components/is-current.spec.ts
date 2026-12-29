import { describe, expect, it } from "vitest";
import { isCurrent } from "./is-current";

describe("isCurrent", () => {
  it.each([
    ["/study", true],
    ["/study/frontend", true],
    ["/study-log", false],
    ["/daily", false],
    ["/", false],
  ])("%s 주소에서 공부 메뉴 선택 여부는 %s", (pathname, expected) => {
    expect(isCurrent(pathname, "/study")).toBe(expected);
  });
});
