import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import CategoryNav from "./CategoryNav";

describe("CategoryNav", () => {
  it("stays in view on large screens while the page scrolls", () => {
    render(<CategoryNav categories={["Food", "Fashion"]} active="" onSelect={vi.fn()} />);

    expect(screen.getByRole("navigation", { name: "Business categories" }).className).toContain(
      "laptop:sticky",
    );
  });

  it("picks a category", () => {
    const onSelect = vi.fn();
    render(<CategoryNav categories={["Food", "Fashion"]} active="" onSelect={onSelect} />);

    fireEvent.click(screen.getByRole("button", { name: "Fashion" }));

    expect(onSelect).toHaveBeenCalledWith("Fashion");
  });
});
