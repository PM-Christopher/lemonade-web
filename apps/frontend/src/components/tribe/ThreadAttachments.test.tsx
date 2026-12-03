import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { ThreadAttachments } from "./ThreadAttachments";

describe("ThreadAttachments", () => {
  it("links a document and gives sound a player", () => {
    const { container } = render(
      <ThreadAttachments
        attachments={[
          { url: "https://res.cloudinary.com/a/guide.pdf", name: "guide.pdf", type: "document" },
          { url: "https://res.cloudinary.com/a/song.mp3", name: "song.mp3", type: "audio" },
        ]}
      />,
    );

    expect(screen.getByRole("link", { name: "guide.pdf" })).toHaveAttribute("target", "_blank");
    expect(container.querySelector("audio")).toHaveAttribute(
      "src",
      "https://res.cloudinary.com/a/song.mp3",
    );
  });
});
