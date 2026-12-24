import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { FeedCard } from "./FeedCard";
import type { FeedThread } from "@/features/tribes/api";

vi.mock("next/image", () => ({
  // eslint-disable-next-line @next/next/no-img-element
  default: ({ alt }: { alt: string }) => <img alt={alt} />,
}));
vi.mock("@/redux/hook", () => ({ useAppDispatch: () => vi.fn() }));

const like = vi.fn();
vi.mock("@/features/posts/mutations", () => ({
  useLikePostMutation: () => ({ mutate: like }),
  useBookmarkPostMutation: () => ({ mutate: vi.fn() }),
}));
vi.mock("@/components/feed/InlineComments", () => ({
  InlineComments: ({ postId, canComment }: { postId: string; canComment: boolean }) => (
    <div data-testid="comments">{`${postId}:${canComment}`}</div>
  ),
}));
vi.mock("@/components/feed/TipModal", () => ({
  TipModal: ({ open }: { open: boolean }) => (open ? <div>Tip window</div> : null),
}));

const thread = (over: Partial<FeedThread> = {}) =>
  ({
    id: "thread-1",
    topic: "Launch day",
    thoughts: "We open the doors on Friday.",
    media: [],
    polls: false,
    hasLiked: false,
    likes: 4,
    comments: 2,
    created_at: "3h",
    created_by: { user: { username: "ada", fullname: "Ada Obi", avatar: null } },
    from_joined_tribe: true,
    tribe: { id: "tribe-1", slug: "founders-ab12", name: "Founders", image: null },
    ...over,
  }) as unknown as FeedThread;

describe("FeedCard", () => {
  beforeEach(() => {
    like.mockReset();
  });

  it("shows the post and links its tribe chip to the tribe", () => {
    render(<FeedCard thread={thread()} />);

    expect(screen.getByText("Launch day")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Founders" })).toHaveAttribute(
      "href",
      "/tribe/founders-ab12",
    );
  });

  it("marks a paid post with an Ad tag, and leaves other posts alone", () => {
    const { rerender } = render(<FeedCard thread={thread({ promoted: true })} />);
    expect(screen.getByText("Ad")).toBeInTheDocument();

    rerender(<FeedCard thread={thread()} />);
    expect(screen.queryByText("Ad")).not.toBeInTheDocument();
  });

  it("likes by post id and counts it straight away", () => {
    render(<FeedCard thread={thread()} />);

    fireEvent.click(screen.getByRole("button", { name: "Like" }));

    expect(like).toHaveBeenCalledWith("thread-1", expect.any(Object));
    expect(screen.getByRole("button", { name: "Like" })).toHaveTextContent("5");
  });

  it("offers to join a tribe the user has not joined, and not one they have", () => {
    const { rerender } = render(<FeedCard thread={thread({ from_joined_tribe: false })} />);
    expect(screen.getByRole("link", { name: "Join tribe" })).toBeInTheDocument();

    rerender(<FeedCard thread={thread({ from_joined_tribe: true })} />);
    expect(screen.queryByRole("link", { name: "Join tribe" })).not.toBeInTheDocument();
  });

  it("cuts a long post and title and links to the tribe to read the rest", () => {
    render(<FeedCard thread={thread({ topic: "T".repeat(90), thoughts: "x".repeat(400) })} />);

    expect(screen.getByText(`${"T".repeat(60)}...`)).toBeInTheDocument();
    expect(screen.getByText(`${"x".repeat(100)}...`)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Read more" })).toHaveAttribute(
      "href",
      "/tribe/founders-ab12?thread=thread-1",
    );
  });

  it("shows a short post whole, with no Read more link", () => {
    render(<FeedCard thread={thread()} />);

    expect(screen.getByText("We open the doors on Friday.")).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "Read more" })).not.toBeInTheDocument();
  });

  it("opens the comments on the same page for a member", () => {
    render(<FeedCard thread={thread()} />);

    fireEvent.click(screen.getByRole("button", { name: "Comment" }));

    expect(screen.getByTestId("comments")).toHaveTextContent("thread-1:true");
  });

  it("opens the comments on the same page for a non-member too, who can read but not write", () => {
    render(<FeedCard thread={thread({ from_joined_tribe: false })} />);

    fireEvent.click(screen.getByRole("button", { name: "Comment" }));

    expect(screen.getByTestId("comments")).toHaveTextContent("thread-1:false");
  });

  it("lets anyone comment on a public post, which has no tribe", () => {
    render(
      <FeedCard thread={thread({ tribe: null, from_joined_tribe: false, visibility: "public" })} />,
    );

    expect(screen.getByText("Public")).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "Join tribe" })).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Comment" }));
    expect(screen.getByTestId("comments")).toHaveTextContent("thread-1:true");
  });

  it("copies a link to the post when the browser has no share sheet", async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.assign(navigator, { share: undefined, clipboard: { writeText } });
    render(<FeedCard thread={thread()} />);

    fireEvent.click(screen.getByRole("button", { name: "Share" }));

    await vi.waitFor(() =>
      expect(writeText).toHaveBeenCalledWith(expect.stringContaining("/post/thread-1")),
    );
  });

  it("shares the slug link when the post has one", async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.assign(navigator, { share: undefined, clipboard: { writeText } });
    render(<FeedCard thread={{ ...thread(), slug: "just-opened-my-shop-4821" }} />);

    fireEvent.click(screen.getByRole("button", { name: "Share" }));

    await vi.waitFor(() =>
      expect(writeText).toHaveBeenCalledWith(
        expect.stringContaining("/post/just-opened-my-shop-4821"),
      ),
    );
  });

  it("offers a tip on someone else's post, and not on the reader's own", () => {
    const { rerender } = render(<FeedCard thread={thread()} viewerUsername="someone" />);

    fireEvent.click(screen.getByRole("button", { name: "Tip" }));
    expect(screen.getByText("Tip window")).toBeInTheDocument();

    rerender(<FeedCard thread={thread()} viewerUsername="ada" />);
    expect(screen.queryByRole("button", { name: "Tip" })).not.toBeInTheDocument();
  });

  it("shows the author what their tips came to", () => {
    render(
      <FeedCard
        thread={thread({ tips: { count: 2, total_minor: 180000 } })}
        viewerUsername="ada"
      />,
    );

    expect(screen.getByText(/2 tips, ₦1,800 earned/)).toBeInTheDocument();
  });

  it("offers Promote only on the reader's own post", () => {
    const { rerender } = render(<FeedCard thread={thread()} viewerUsername="someone" />);
    expect(screen.queryByRole("link", { name: "Promote" })).not.toBeInTheDocument();

    rerender(<FeedCard thread={thread()} viewerUsername="ada" />);
    expect(screen.getByRole("link", { name: "Promote" })).toHaveAttribute(
      "href",
      "/settings/promotions?post=thread-1",
    );
  });
});
