import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import ThreadCard from "./ThreadCard";
import type { Thread, TribeInterface } from "@/interfaces/TribeInterface";

const { mutation, commentsQuery } = vi.hoisted(() => ({
  mutation: () => ({ mutate: () => undefined, mutateAsync: async () => undefined }),
  commentsQuery: vi.fn(),
}));

vi.mock("@/features/tribes/mutations", () => ({
  usePostCommentMutation: mutation,
  useLikeThreadMutation: mutation,
  useSubmitVoteMutation: mutation,
  useDeleteThreadMutation: mutation,
  usePinThreadMutation: mutation,
  useEditThreadMutation: mutation,
}));
vi.mock("@/features/tribes/queries", () => ({
  useThreadCommentsQuery: (...args: unknown[]) => {
    commentsQuery(...args);
    return { data: { comments: [] }, isLoading: false, isError: false };
  },
}));
vi.mock("@/features/posts/mutations", () => ({ useBookmarkPostMutation: mutation }));
vi.mock("@/redux/hook", () => ({ useAppDispatch: () => vi.fn() }));
vi.mock("react-redux", () => ({ useSelector: () => ({ user: null }) }));
vi.mock("./CommentSection", () => ({
  default: ({ isVisible }: { isVisible: boolean }) => (isVisible ? <p>the comments</p> : null),
}));

const thread = {
  id: "thread-1",
  thoughts: "Hello",
  likes: 0,
  comments: 3,
  all_comments: [],
  media: [],
  videos: [],
  tags: [],
  created_by: { user: { fullname: "Ada Obi", username: "ada" } },
} as unknown as Thread;

const noop = () => undefined;

describe("ThreadCard", () => {
  it("shows comments only once the reader asks for them", () => {
    render(
      <ThreadCard
        thread={thread}
        tribe={{ slug: "founders" } as TribeInterface}
        tribe_id={1}
        toggle={noop}
        switchUserId={noop}
        pinThread={noop}
        toggleThreadId={noop}
        toggleDeleteThread={noop}
      />,
    );

    expect(screen.queryByText("the comments")).not.toBeInTheDocument();
    expect(commentsQuery).toHaveBeenLastCalledWith(1, "thread-1", { enabled: false });

    fireEvent.click(screen.getByRole("button", { name: "Comments" }));

    expect(screen.getByText("the comments")).toBeInTheDocument();
    expect(commentsQuery).toHaveBeenLastCalledWith(1, "thread-1", { enabled: true });
  });
});
