import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { HomeFeed } from "./HomeFeed";

let threads: { id: string }[] = [];

vi.mock("@/components/feed/FeedCard", () => ({
  FeedCard: ({ thread }: { thread: { id: string } }) => <p>post {thread.id}</p>,
}));
vi.mock("@/features/dashboard/queries", () => ({
  useHomeFeedQuery: () => ({
    data: { pages: [{ threads }] },
    isLoading: false,
    isError: false,
    hasNextPage: false,
  }),
}));

const rails = [<p key="a">row A</p>, <p key="b">row B</p>];
const order = (container: HTMLElement) =>
  Array.from(container.querySelectorAll("p")).map((node) => node.textContent);

describe("HomeFeed", () => {
  it("loops the sliding rows between posts", () => {
    threads = Array.from({ length: 11 }, (_, index) => ({ id: String(index + 1) }));
    const { container } = render(<HomeFeed rails={rails} enabled />);

    const seen = order(container);
    expect(seen[3]).toBe("row A");
    expect(seen[8]).toBe("row B");
    expect(seen.filter((text) => text === "row A")).toHaveLength(2);
  });

  it("still shows every row when there are no posts", () => {
    threads = [];
    render(<HomeFeed rails={rails} enabled />);

    expect(screen.getByText("row A")).toBeInTheDocument();
    expect(screen.getByText("row B")).toBeInTheDocument();
  });
});
