import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import TribeFilterModal, { NO_TRIBE_FILTERS, hasTribeFilters } from "./TribeFilterModal";

vi.mock("@/images/icons/close.svg", () => ({ default: () => <svg aria-hidden="true" /> }));
vi.mock("@/features/tribes/queries", () => ({
  useTribeCategoriesQuery: () => ({ data: { categories: [{ name: "Music" }, { name: "Tech" }] } }),
}));
vi.mock("@/components/global/PlaceFilter", () => ({ PlaceFilter: () => <p>places</p> }));

describe("TribeFilterModal", () => {
  it("applies the chosen interest and price, then closes", () => {
    const onApply = vi.fn();
    const toggle = vi.fn();
    render(<TribeFilterModal isOpen toggle={toggle} value={NO_TRIBE_FILTERS} onApply={onApply} />);

    fireEvent.change(screen.getByLabelText("Filter by interest"), { target: { value: "Music" } });
    fireEvent.click(screen.getByRole("button", { name: "Paid" }));
    fireEvent.click(screen.getByRole("button", { name: "Show tribes" }));

    expect(onApply).toHaveBeenCalledWith({ category: "Music", pricing: "paid", place: {} });
    expect(toggle).toHaveBeenCalled();
  });

  it("clears every filter", () => {
    const onApply = vi.fn();
    render(
      <TribeFilterModal
        isOpen
        toggle={vi.fn()}
        value={{ category: "Tech", pricing: "free", place: {} }}
        onApply={onApply}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: "Clear" }));

    expect(onApply).toHaveBeenCalledWith(NO_TRIBE_FILTERS);
  });

  it("knows when any filter is set", () => {
    expect(hasTribeFilters(NO_TRIBE_FILTERS)).toBe(false);
    expect(hasTribeFilters({ ...NO_TRIBE_FILTERS, pricing: "free" })).toBe(true);
  });
});
