import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { PillTabs } from "./PillTabs";

const items = [
  { key: "a", label: "First" },
  { key: "b", label: "Second", count: 3, alert: true },
] as const;

describe("PillTabs", () => {
  it("marks the active tab and tells the page when another is picked", () => {
    const onChange = vi.fn();
    render(<PillTabs items={items} active="a" onChange={onChange} ariaLabel="Demo" />);

    expect(screen.getByRole("tab", { name: "First" })).toHaveAttribute("aria-selected", "true");
    fireEvent.click(screen.getByRole("tab", { name: /Second/ }));
    expect(onChange).toHaveBeenCalledWith("b");
  });

  it("shows a count beside the label and links tabs to their panels", () => {
    render(<PillTabs items={items} active="b" onChange={vi.fn()} idPrefix="demo" bare />);

    expect(screen.getByText("3")).toHaveClass("bg-red-1");
    expect(screen.getByRole("tab", { name: /Second/ })).toHaveAttribute(
      "aria-controls",
      "demo-panel-b",
    );
  });
});
