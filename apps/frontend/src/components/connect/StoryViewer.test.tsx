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

  it("goes on when the right side is tapped and back when the left side is tapped", () => {
    openViewer();
    fireEvent.click(screen.getByRole("button", { name: "Next story" }));
    expect(screen.getByText("Second")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Previous story" }));
    expect(screen.getByText("First")).toBeInTheDocument();
  });

  it("has no Previous or Next links, and the delete control is an icon", () => {
    openViewer();

    expect(screen.queryByText("Previous")).not.toBeInTheDocument();
    expect(screen.queryByText("Next")).not.toBeInTheDocument();
    expect(screen.queryByText("Delete")).not.toBeInTheDocument();
  });

  it("does not move when a tap was really a long press", () => {
    openViewer();
    const picture = screen.getByAltText("First").parentElement as HTMLElement;

    fireEvent.pointerDown(picture);
    act(() => vi.advanceTimersByTime(400));
    fireEvent.pointerUp(picture);
    fireEvent.click(screen.getByRole("button", { name: "Next story" }));

    expect(screen.getByText("First")).toBeInTheDocument();
  });

  it("lets the owner delete a story with the bin icon", () => {
    person.is_me = true;
    render(<StoriesBar />);
    fireEvent.click(screen.getByRole("button", { name: /Your story/ }));

    expect(screen.getByRole("button", { name: "Delete story" })).toBeInTheDocument();
    person.is_me = false;
  });
});
