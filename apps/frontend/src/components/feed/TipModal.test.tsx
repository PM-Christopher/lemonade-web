import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { TipModal } from "./TipModal";

vi.mock("@/redux/hook", () => ({ useAppDispatch: () => vi.fn() }));

const mutate = vi.fn();
vi.mock("@/features/posts/mutations", () => ({
  useTipPostMutation: () => ({ mutate, isPending: false }),
}));

let withdrawable = 100000;
vi.mock("@/features/settings/queries", () => ({
  useWalletSettingsQuery: () => ({ data: { withdrawable_minor: withdrawable }, isLoading: false }),
}));

const open = () => render(<TipModal postId="p1" authorName="ada" open onClose={vi.fn()} />);

describe("TipModal", () => {
  beforeEach(() => {
    mutate.mockReset();
    withdrawable = 100000;
  });

  it("sends a card tip for the chosen amount", () => {
    open();

    fireEvent.click(screen.getByRole("button", { name: "₦1,000" }));
    fireEvent.click(screen.getByRole("button", { name: "Send ₦1,000" }));

    expect(mutate).toHaveBeenCalledWith(
      expect.objectContaining({ amount: 1000, method: "card" }),
      expect.any(Object),
    );
  });

  it("sends a wallet tip when the balance covers it", () => {
    open();

    fireEvent.click(screen.getByLabelText(/Pay from my wallet/));
    fireEvent.click(screen.getByRole("button", { name: "Send ₦500" }));

    expect(mutate).toHaveBeenCalledWith(
      expect.objectContaining({ amount: 500, method: "wallet" }),
      expect.any(Object),
    );
  });

  it("blocks a wallet tip the balance cannot cover", () => {
    withdrawable = 10000;
    open();

    fireEvent.click(screen.getByLabelText(/Pay from my wallet/));

    expect(screen.getByText(/does not have enough/)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Send ₦500" })).toBeDisabled();
  });

  it("does not send a tip under the minimum", () => {
    open();

    fireEvent.change(screen.getByLabelText("Amount in naira"), { target: { value: "50" } });

    expect(screen.getByText(/Tips run from/)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Send tip" })).toBeDisabled();
  });
});
