import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import FollowersClient from "./FollowersClient";

vi.mock("@/components/layouts/MainLayout", () => ({
  default: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
}));
vi.mock("@/components/global/BackHeader", () => ({ BackHeader: () => null }));
vi.mock("@/redux/hook", () => ({
  useAppDispatch: () => vi.fn(),
  useAppSelector: () => ({ isLoggedIn: true }),
}));

const listMock = vi.fn();
const follow = vi.fn();
vi.mock("@/features/connect/queries", () => ({
  useFollowListQuery: (type: string) => listMock(type),
}));
vi.mock("@/features/connect/mutations", () => ({
  useSetFollowMutation: () => ({ mutate: follow, isPending: false }),
}));

const person = (over: Record<string, unknown>) => ({
  id: "u1",
  username: "ada",
  fullname: "Ada N",
  avatar: null,
  industry: "Tech",
  lemon_id: "1",
  is_following: false,
  follows_you: true,
  since: null,
  ...over,
});

const page = (people: unknown[]) => ({
  isLoading: false,
  isError: false,
  isSuccess: true,
  hasNextPage: false,
  isFetchingNextPage: false,
  fetchNextPage: vi.fn(),
  data: { pages: [{ people, total: people.length }] },
});

describe("FollowersClient", () => {
  beforeEach(() => follow.mockReset());

  it("offers Follow back to a follower you do not follow yet", () => {
    listMock.mockReturnValue(page([person({})]));
    render(<FollowersClient />);

    fireEvent.click(screen.getByRole("button", { name: "Follow back" }));

    expect(follow).toHaveBeenCalledWith({ userId: "u1", follow: true }, expect.any(Object));
  });

  it("offers Unfollow when you already follow them, and links to their profile", () => {
    listMock.mockReturnValue(page([person({ is_following: true })]));
    render(<FollowersClient />);

    fireEvent.click(screen.getByRole("button", { name: "Unfollow" }));

    expect(follow).toHaveBeenCalledWith({ userId: "u1", follow: false }, expect.any(Object));
    expect(screen.getByRole("link", { name: /ada/ })).toHaveAttribute("href", "/connect/people/u1");
  });

  it("says so when nobody follows you yet", () => {
    listMock.mockReturnValue(page([]));
    render(<FollowersClient />);

    expect(screen.getByText("Nobody follows you yet.")).toBeInTheDocument();
  });

  it("switches to the people you follow", () => {
    listMock.mockReturnValue(page([]));
    render(<FollowersClient />);

    fireEvent.click(screen.getByRole("tab", { name: "Following" }));

    expect(listMock).toHaveBeenLastCalledWith("following");
    expect(screen.getByText("You are not following anyone yet.")).toBeInTheDocument();
  });
});
