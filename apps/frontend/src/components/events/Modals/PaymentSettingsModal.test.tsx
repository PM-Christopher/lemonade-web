import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import PaymentSettingsModal from "./PaymentSettingsModal";

const save = vi.fn();

vi.mock("@/images/icons/close.svg", () => ({ default: () => <svg /> }));
vi.mock("@/redux/hook", () => ({ useAppDispatch: () => vi.fn() }));
vi.mock("@/features/events/queries", () => ({
  usePaymentSettingQuery: () => ({ data: { payment_setting: { type: "weekly" } } }),
}));
vi.mock("@/features/events/mutations", () => ({
  useUpdatePaymentSettingMutation: () => ({ mutate: save, isPending: false }),
}));

describe("PaymentSettingsModal", () => {
  beforeEach(() => save.mockReset());

  it("offers daily, weekly and monthly payment and saves the daily choice", () => {
    render(<PaymentSettingsModal toggle={vi.fn()} option />);

    expect(screen.getByLabelText("Weekly payment")).toBeInTheDocument();
    expect(screen.getByLabelText("Monthly payment")).toBeInTheDocument();

    fireEvent.click(screen.getByLabelText("Daily payment"));
    fireEvent.click(screen.getByRole("button", { name: "Save changes" }));

    expect(save).toHaveBeenCalledWith({ type: "daily" }, expect.anything());
  });
});
