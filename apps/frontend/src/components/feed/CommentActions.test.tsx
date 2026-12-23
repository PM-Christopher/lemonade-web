import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { CommentActions } from "./CommentActions";

const like = vi.fn();
const reply = vi.fn();
vi.mock("@/redux/hook", () => ({ useAppDispatch: () => vi.fn() }));
vi.mock("@/features/posts/mutations", () => ({
  useLikeCommentMutation: () => ({ mutate: like }),
  useCommentOnPostMutation: () => ({ mutate: reply, isPending: false }),
}));

const comment = { id: "c1", likes: 2, hasLikedComment: false };

describe("CommentActions", () => {
  beforeEach(() => {
    like.mockReset();
    reply.mockReset();
  });

  it("likes a comment", () => {
    render(<CommentActions postId="p1" comment={comment} canReply />);

    fireEvent.click(screen.getByRole("button", { name: /Like/ }));

    expect(like).toHaveBeenCalled();
  });

  it("hides Reply when the reader cannot comment", () => {
    render(<CommentActions postId="p1" comment={comment} canReply={false} />);

    expect(screen.queryByRole("button", { name: "Reply" })).not.toBeInTheDocument();
  });
});
