import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { ServiceListView } from "./ServiceListView";

const list = vi.fn();

vi.mock("react-redux", () => ({
  useSelector: (select: (state: unknown) => unknown) => select({ auth: { isLoggedIn: true } }),
}));
vi.mock("@/hooks/useNavigation", () => ({ useNavigation: () => ({ push: vi.fn() }) }));
vi.mock("@/features/businesses/queries", () => ({
  useServiceListQuery: (...args: unknown[]) => list(...args),
}));

const job = (id: string) => ({
  id,
  unique_id: `SE-${id}`,
  business: { id: "b1", name: `Business ${id}`, image: null },
  client: { id: "c1", name: "Ada", image: null },
  amount: "30000.00",
  services: [],
  status: "In-progress",
  start_date: "2026-10-18T10:00:00Z",
});

const response = (page: number) => ({
  amount_in_escrow: "0",
  services_in_progress: 25,
  services_completed: 0,
  services_in_dispute: 0,
  services: [job(String(page))],
  meta: { current_page: page, last_page: 3, per_page: 10, total: 25 },
});

describe("ServiceListView", () => {
  beforeEach(() => {
    list.mockReset();
    list.mockImplementation((_filters, options?: { page?: number }) => ({
      data: response(options?.page ?? 1),
      isLoading: false,
    }));
  });

  it("asks the server for the first page", () => {
    render(<ServiceListView filters={{ status: "all" }} />);

    expect(list).toHaveBeenLastCalledWith({ status: "all" }, expect.objectContaining({ page: 1 }));
    expect(screen.getByText("SE-1")).toBeTruthy();
  });

  it("asks the server for the page that was clicked", () => {
    render(<ServiceListView filters={{ status: "all" }} />);

    fireEvent.click(screen.getByRole("button", { name: "2" }));

    expect(list).toHaveBeenLastCalledWith({ status: "all" }, expect.objectContaining({ page: 2 }));
  });

  it("goes back to page 1 when the filters change", () => {
    const { rerender } = render(<ServiceListView filters={{ status: "all" }} />);
    fireEvent.click(screen.getByRole("button", { name: "2" }));

    rerender(<ServiceListView filters={{ status: "completed" }} />);

    expect(list).toHaveBeenLastCalledWith(
      { status: "completed" },
      expect.objectContaining({ page: 1 }),
    );
  });
});
