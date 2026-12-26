import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { Provider } from "react-redux";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { configureStore } from "@reduxjs/toolkit";
import toastifyReducer from "@/redux/toastifySlice";
import { CategoriesManager } from "./CategoriesManager";

const list = vi.fn();
const approve = vi.fn();

vi.mock("@/features/categories/api", () => ({
  CATEGORY_TYPES: ["tribes", "business", "report"],
  categoriesApi: {
    list: (...args: unknown[]) => list(...args),
    approve: (...args: unknown[]) => approve(...args),
    create: vi.fn(),
    update: vi.fn(),
    remove: vi.fn(),
  },
}));

const row = (id: string, name: string, status: "approved" | "pending") => ({
  id,
  type: "business",
  name,
  slug: id,
  description: null,
  status,
});

function renderManager() {
  const store = configureStore({ reducer: { toastify: toastifyReducer } });
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <Provider store={store}>
      <QueryClientProvider client={client}>
        <CategoriesManager type="business" />
      </QueryClientProvider>
    </Provider>,
  );
}

describe("CategoriesManager", () => {
  beforeEach(() => {
    list.mockReset();
    approve.mockReset();
    list.mockResolvedValue({
      type: "business",
      label: "Business categories",
      categories: [row("1", "Drone Repair", "pending"), row("2", "Food", "approved")],
    });
    approve.mockResolvedValue({ category: row("1", "Drone Repair", "approved") });
  });

  it("flags suggested categories and offers Approve only on those", async () => {
    renderManager();
    expect(await screen.findByText("Drone Repair")).toBeInTheDocument();
    expect(screen.getByText("Waiting for approval")).toBeInTheDocument();
    expect(screen.getAllByRole("button", { name: "Approve" })).toHaveLength(1);
  });

  it("approves a suggested category", async () => {
    renderManager();
    fireEvent.click(await screen.findByRole("button", { name: "Approve" }));
    await waitFor(() => expect(approve).toHaveBeenCalled());
    expect(approve.mock.calls[0]?.[0]).toBe("1");
  });
});
