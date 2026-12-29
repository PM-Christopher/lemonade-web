import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { EmojiPicker } from "./EmojiPicker";

describe("EmojiPicker", () => {
  it("opens, hands back the emoji that was picked and stays open for more", () => {
    const onPick = vi.fn();
    render(<EmojiPicker onPick={onPick} />);

    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Add an emoji" }));
    fireEvent.click(screen.getByRole("button", { name: "😂" }));
    fireEvent.click(screen.getByRole("button", { name: "😍" }));

    expect(onPick.mock.calls).toEqual([["😂"], ["😍"]]);
    expect(screen.getByRole("dialog")).toBeInTheDocument();
  });

  it("switches groups and closes on Escape or a click outside", () => {
    render(<EmojiPicker onPick={vi.fn()} />);
    fireEvent.click(screen.getByRole("button", { name: "Add an emoji" }));
    fireEvent.click(screen.getByRole("button", { name: "Celebrate" }));
    expect(screen.getByRole("button", { name: "🎉" })).toBeInTheDocument();

    fireEvent.keyDown(document, { key: "Escape" });
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Add an emoji" }));
    fireEvent.mouseDown(document.body);
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });
});
