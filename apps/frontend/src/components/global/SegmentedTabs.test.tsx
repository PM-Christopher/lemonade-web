import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { SegmentedTabs } from "./SegmentedTabs";

const items = [
  { key: "a", label: "First" },
  { key: "b", label: "Second" },
  { key: "c", label: "Third" },
] as const;

describe("SegmentedTabs", () => {
  it("marks the active tab and reports the one picked", () => {
    const onChange = vi.fn();
    render(<SegmentedTabs items={items} active="b" onChange={onChange} />);

    expect(screen.getByRole("tab", { name: "Second" })).toHaveAttribute("aria-selected", "true");
    fireEvent.click(screen.getByRole("tab", { name: "Third" }));
    expect(onChange).toHaveBeenCalledWith("c");
  });
});
