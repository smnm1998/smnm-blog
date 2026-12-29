import { cleanup, render, screen } from "@testing-library/react";
import { useSelectedLayoutSegment } from "next/navigation";

import { afterEach, describe, expect, it, vi } from "vitest";
import { Nav } from "./nav";

// 테스트에는 Next 라우터가 없어서 현재 주소만 대신 정해줌
vi.mock("next/navigation", () => ({ useSelectedLayoutSegment: vi.fn() }));

const visit = (segment: string | null) =>
  vi.mocked(useSelectedLayoutSegment).mockReturnValue(segment);

const currentLinks = () => screen.queryAllByRole("link", { current: true });

describe("Nav", () => {
  afterEach(cleanup);

  it("해당 메뉴 하나만 현재로 표시한다", () => {
    visit("study");
    render(<Nav />);

    expect(currentLinks()).toEqual([
      screen.getByRole("link", { name: "공부" }),
    ]);
  });

  it("홈에서는 어떤 메뉴도 현재로 표시하지 않는다", () => {
    visit(null);
    render(<Nav />);

    expect(currentLinks()).toEqual([]);
  });

  it("주소가 바뀌면 현재 표시도 옮겨 간다", () => {
    visit("study");
    const { rerender } = render(<Nav />);

    visit("daily");
    rerender(<Nav />);

    expect(currentLinks()).toEqual([
      screen.getByRole("link", { name: "일상" }),
    ]);
  });
});
