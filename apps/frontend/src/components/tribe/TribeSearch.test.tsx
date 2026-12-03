import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { TribeSearch } from "./TribeSearch";

const mutate = vi.fn();

vi.mock("@/features/tribes/queries", () => ({
  useTribeCategoriesQuery: () => ({ data: { categories: [{ name: "Arts" }] } }),
}));
vi.mock("@/features/tribes/mutations", () => ({
  useSearchTribeMutation: () => ({ mutate, data: undefined, isPending: false }),
}));

vi.mock("@/components/global/PlaceFilter", () => ({ PlaceFilter: () => null }));

describe("TribeSearch", () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it("searches once typing pauses and sends the chosen filters", () => {
    render(<TribeSearch />);
    expect(mutate).not.toHaveBeenCalled();

    fireEvent.change(screen.getByLabelText("Search tribe"), { target: { value: "des" } });
    fireEvent.change(screen.getByLabelText("Filter by price"), { target: { value: "paid" } });
    act(() => vi.advanceTimersByTime(300));

    expect(mutate).toHaveBeenLastCalledWith({ search: "des", pricing: "paid" });
  });
});
