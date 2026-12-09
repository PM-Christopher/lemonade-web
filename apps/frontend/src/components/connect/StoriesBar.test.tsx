import { beforeAll, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import StoriesBar from "./StoriesBar";

const addStory = vi.fn().mockResolvedValue({});
const upload = vi.hoisted(() => vi.fn());

vi.mock("@/redux/hook", () => ({ useAppDispatch: () => vi.fn() }));
vi.mock("@/features/shared", () => ({ sharedApi: { uploadMultipleFiles: upload } }));
vi.mock("@/features/connect/queries", () => ({
  useStoriesQuery: () => ({ data: { people: [] } }),
}));
vi.mock("@/features/connect/mutations", () => ({
  useStoryMutations: () => ({
    add: { mutateAsync: addStory },
    remove: { mutate: vi.fn() },
  }),
}));

beforeAll(() => {
  URL.createObjectURL = vi.fn(() => "blob:preview");
  URL.revokeObjectURL = vi.fn();
});

describe("StoriesBar", () => {
  it("posts every chosen photo as its own story with the same description", async () => {
    upload.mockResolvedValue({ images: ["https://x.test/a.jpg", "https://x.test/b.jpg"] });
    render(<StoriesBar />);

    fireEvent.click(screen.getByRole("button", { name: "Add story" }));
    fireEvent.change(screen.getByLabelText("Choose story photos or videos"), {
      target: {
        files: [
          new File(["a"], "a.jpg", { type: "image/jpeg" }),
          new File(["b"], "b.jpg", { type: "image/jpeg" }),
        ],
      },
    });
    fireEvent.change(screen.getByLabelText("Story description"), {
      target: { value: "Launch day" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Post story" }));

    await waitFor(() => expect(addStory).toHaveBeenCalledTimes(2));
    expect(addStory).toHaveBeenCalledWith({ url: "https://x.test/a.jpg", caption: "Launch day" });
    expect(addStory).toHaveBeenCalledWith({ url: "https://x.test/b.jpg", caption: "Launch day" });
  });

  it("allows posting without a description", async () => {
    addStory.mockClear();
    upload.mockResolvedValue({ images: ["https://x.test/a.jpg"] });
    render(<StoriesBar />);

    fireEvent.click(screen.getByRole("button", { name: "Add story" }));
    fireEvent.change(screen.getByLabelText("Choose story photos or videos"), {
      target: { files: [new File(["a"], "a.jpg", { type: "image/jpeg" })] },
    });
    fireEvent.click(screen.getByRole("button", { name: "Post story" }));

    await waitFor(() =>
      expect(addStory).toHaveBeenCalledWith({ url: "https://x.test/a.jpg", caption: null }),
    );
  });

  it("shows the chosen pictures, not their names, and lets you take one out", () => {
    render(<StoriesBar />);

    fireEvent.click(screen.getByRole("button", { name: "Add story" }));
    fireEvent.change(screen.getByLabelText("Choose story photos or videos"), {
      target: {
        files: [
          new File(["a"], "a.jpg", { type: "image/jpeg" }),
          new File(["b"], "b.jpg", { type: "image/jpeg" }),
        ],
      },
    });

    expect(screen.getAllByRole("img", { name: /Selected/ })).toHaveLength(2);
    expect(screen.queryByText("a.jpg")).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Remove 1" }));

    expect(screen.getAllByRole("img", { name: /Selected/ })).toHaveLength(1);
  });

  it("can be closed without posting", () => {
    render(<StoriesBar />);

    fireEvent.click(screen.getByRole("button", { name: "Add story" }));
    fireEvent.click(screen.getByRole("button", { name: "Close" }));

    expect(screen.queryByText("Add to your story")).not.toBeInTheDocument();
  });
});
