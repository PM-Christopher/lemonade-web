import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, fireEvent, render, screen } from "@testing-library/react";
import StoriesBar from "./StoriesBar";

const person = {
  user_id: "u1",
  username: "ada",
  avatar: null,
  is_me: false,
  stories: [
    { id: "s1", media_url: "https://x.test/a.jpg", caption: "First", created_at: "" },
    { id: "s2", media_url: "https://x.test/b.jpg", caption: "Second", created_at: "" },
  ],
};

vi.mock("@/redux/hook", () => ({ useAppDispatch: () => vi.fn() }));
vi.mock("@/features/shared", () => ({ sharedApi: { uploadMultipleFiles: vi.fn() } }));
vi.mock("@/features/connect/queries", () => ({
  useStoriesQuery: () => ({ data: { people: [person] } }),
}));
vi.mock("@/features/connect/mutations", () => ({
  useStoryMutations: () => ({ add: { mutateAsync: vi.fn() }, remove: { mutate: vi.fn() } }),
}));
vi.mock("@/components/global/ReportButton", () => ({ default: () => null }));

const openViewer = () => {
  render(<StoriesBar />);
  fireEvent.click(screen.getByRole("button", { name: /ada/ }));
};

describe("story viewer", () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it("moves to the next story by itself after 10 seconds, then closes after the last", () => {
    openViewer();
    expect(screen.getByText("First")).toBeInTheDocument();

    act(() => vi.advanceTimersByTime(10_000));
    expect(screen.getByText("Second")).toBeInTheDocument();

    act(() => vi.advanceTimersByTime(10_000));
    expect(screen.queryByText("Second")).not.toBeInTheDocument();
  });

  it("stays on a story while it is held down", () => {
    openViewer();
    const picture = screen.getByAltText("First");

    fireEvent.pointerDown(picture.parentElement as HTMLElement);
    act(() => vi.advanceTimersByTime(15_000));
    expect(screen.getByText("First")).toBeInTheDocument();

    fireEvent.pointerUp(picture.parentElement as HTMLElement);
    act(() => vi.advanceTimersByTime(10_000));
    expect(screen.getByText("Second")).toBeInTheDocument();
  });

  it("goes back with Previous", () => {
    openViewer();
    fireEvent.click(screen.getByRole("button", { name: "Next" }));
    expect(screen.getByText("Second")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Previous" }));
    expect(screen.getByText("First")).toBeInTheDocument();
  });
});
