import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import CategoryNav from "./CategoryNav";

const categories = [{ name: "Food", count: 3 }, { name: "Fashion", count: 1 }, { name: "Legal" }];

describe("CategoryNav", () => {
  it("stays in view on large screens while the page scrolls", () => {
    render(<CategoryNav categories={categories} active="" onSelect={vi.fn()} />);

    expect(screen.getByRole("navigation", { name: "Business categories" }).className).toContain(
      "laptop:sticky",
    );
  });

  it("lists every category with how many businesses it has", () => {
    render(<CategoryNav categories={categories} active="" onSelect={vi.fn()} />);

    expect(screen.getByText("3 businesses")).toBeInTheDocument();
    expect(screen.getByText("1 business")).toBeInTheDocument();
    // A category with no count loaded shows no count line.
    expect(screen.getByRole("button", { name: "Legal" })).toBeInTheDocument();
  });

  it("picks a category, or all of them", () => {
    const onSelect = vi.fn();
    render(<CategoryNav categories={categories} active="Fashion" onSelect={onSelect} />);

    fireEvent.click(screen.getByRole("button", { name: /Food/ }));
    expect(onSelect).toHaveBeenCalledWith("Food");

    fireEvent.click(screen.getByRole("button", { name: "All businesses" }));
    expect(onSelect).toHaveBeenCalledWith("");
    expect(screen.getByRole("button", { name: /Fashion/ })).toHaveAttribute("aria-pressed", "true");
  });
});
