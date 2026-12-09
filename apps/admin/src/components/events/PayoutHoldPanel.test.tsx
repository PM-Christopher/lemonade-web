import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { PayoutHoldPanel } from "./PayoutHoldPanel";

const mutate = vi.fn();
let hold: Record<string, unknown>;
let permissions: string[];

vi.mock("react-redux", () => ({ useDispatch: () => vi.fn() }));
vi.mock("@/features/events/payoutHold", () => ({
  usePayoutHoldQuery: () => ({ data: hold }),
  useConfirmEventHeldMutation: () => ({ mutate, isPending: false }),
}));
vi.mock("@/features/authentication/queries", () => ({
  useHasPermission: (permission: string) => permissions.includes(permission),
}));

const release = "Event happened, release money";

describe("PayoutHoldPanel", () => {
  beforeEach(() => {
    mutate.mockReset();
    permissions = ["wallet.withdrawals.decide"];
    hold = {
      ended: true,
      confirmed_at: null,
      held_minor: 700_000,
      held: "7000.00",
      attendees: 10,
      checked_in: 8,
    };
  });

  it("asks before releasing the money of an ended event", () => {
    render(<PayoutHoldPanel eventId="e1" enabled />);
    fireEvent.click(screen.getByRole("button", { name: release }));
    expect(mutate).not.toHaveBeenCalled();
    expect(screen.getByText("₦7,000 of ticket money is held")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Yes, release" }));
    expect(mutate).toHaveBeenCalled();
  });

  it("offers no release before the event ends or without the payout permission", () => {
    hold = { ...hold, ended: false };
    const { unmount } = render(<PayoutHoldPanel eventId="e1" enabled />);
    expect(screen.queryByRole("button", { name: release })).not.toBeInTheDocument();
    unmount();

    hold = { ...hold, ended: true };
    permissions = [];
    render(<PayoutHoldPanel eventId="e1" enabled />);
    expect(screen.queryByRole("button", { name: release })).not.toBeInTheDocument();
  });

  it("shows nothing when no money is held", () => {
    hold = { ...hold, held_minor: 0 };
    const { container } = render(<PayoutHoldPanel eventId="e1" enabled />);

    expect(container).toBeEmptyDOMElement();
  });
});
