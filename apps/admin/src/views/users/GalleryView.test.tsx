import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

vi.mock("next/image", () => ({
  default: ({ src, alt }: { src: string; alt: string }) => (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={src} alt={alt} />
  ),
}));

const { default: GalleryView } = await import("./GalleryView");

const items = [
  {
    id: "g1",
    url: "https://cdn.test/a.jpg",
    caption: "Sunset",
    created_at: "2026-12-20T10:30:00Z",
    comments: [
      {
        id: "c1",
        body: "Lovely",
        created_at: "2026-12-21T09:00:00Z",
        user: { id: "u2", fullname: "Bo", username: "bo", profile_image: null },
      },
    ],
  },
  {
    id: "g2",
    url: "https://cdn.test/b.jpg",
    caption: null,
    created_at: "2026-12-22T10:30:00Z",
    comments: [],
  },
];

describe("GalleryView", () => {
  it("says so when the gallery is empty", () => {
    render(<GalleryView items={[]} loading={false} />);

    expect(screen.getByText("This user has nothing in their gallery.")).toBeInTheDocument();
  });

  it("opens a photo with its date and comments, and steps to the next one", () => {
    render(<GalleryView items={items} loading={false} />);

    fireEvent.click(screen.getByLabelText("View gallery item 1 larger"));
    expect(screen.getByText("Lovely")).toBeInTheDocument();
    expect(screen.getByText("Comments (1)")).toBeInTheDocument();

    fireEvent.click(screen.getByLabelText("Next image"));
    expect(screen.getByText("Comments (0)")).toBeInTheDocument();
    expect(screen.getByText("No comments.")).toBeInTheDocument();
  });
});
