import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import IdentityClient from "./IdentityClient";

vi.mock("@/components/layouts/MainLayout", () => ({
  default: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
}));
vi.mock("@/components/global/BackHeader", () => ({ BackHeader: () => null }));
vi.mock("@/redux/hook", () => ({
  useAppDispatch: () => vi.fn(),
  useAppSelector: () => true,
}));
vi.mock("@/features/identity/queries", () => ({
  useIdentityQuery: () => ({
    data: { verification: null, unverified_payout_percent: 30 },
    isLoading: false,
    isError: false,
  }),
  useSubmitIdentityMutation: () => ({ mutate: vi.fn(), isPending: false }),
}));
vi.mock("@tanstack/react-query", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@tanstack/react-query")>()),
  useQueryClient: () => ({ invalidateQueries: vi.fn() }),
}));

describe("IdentityClient", () => {
  it("accepts only digits, up to 11, in the BVN and NIN fields", () => {
    render(<IdentityClient />);
    const bvn = screen.getByLabelText("BVN");
    const nin = screen.getByLabelText("NIN");

    fireEvent.change(bvn, { target: { value: "12ab34-5678 90123456" } });
    fireEvent.change(nin, { target: { value: "abc" } });

    expect(bvn).toHaveValue("12345678901");
    expect(nin).toHaveValue("");
  });
});
