import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import PromotionsClient from "./PromotionsClient";

const create = vi.fn();
const stop = vi.fn();
const verify = vi.fn();

vi.mock("@tanstack/react-query", () => ({
  useQueryClient: () => ({ invalidateQueries: vi.fn() }),
}));
vi.mock("@/redux/hook", () => ({
  useAppDispatch: () => vi.fn(),
  useAppSelector: () => ({ isLoggedIn: true }),
}));
vi.mock("@/hooks/useNavigation", () => ({ useNavigation: () => ({ replace: vi.fn() }) }));
vi.mock("@/components/layouts/MainLayout", () => ({
  default: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
}));
vi.mock("@/components/global/BackHeader", () => ({ BackHeader: () => null }));
vi.mock("@/features/campaigns/queries", () => ({
  campaignKeys: { all: () => ["campaigns"] },
  usePromotablePostsQuery: () => ({ data: undefined }),
  useReachEstimateQuery: () => ({ data: { low: 8000, high: 12000 } }),
  useCampaignsQuery: () => ({
    data: {
      min_daily_budget_minor: 200_000,
      max_days: 30,
      campaigns: [
        {
          id: "c1",
          title: "Launch night",
          status: "active",
          days: 5,
          daily_budget: "2000.00",
          refundable: "6000.00",
          refunded: "0.00",
          ends_at: null,
        },
      ],
    },
  }),
  useCreateCampaignMutation: () => ({ mutate: create, isPending: false }),
  useStopCampaignMutation: () => ({ mutate: stop, isPending: false }),
}));
vi.mock("@/features/events/queries", () => ({
  useOrganizerEventsQuery: () => ({ data: { upcoming: [{ id: "e1", event_name: "Open day" }] } }),
}));
vi.mock("@/features/tribes/queries", () => ({ useTribesQuery: () => ({ data: undefined }) }));
vi.mock("@/features/business/queries", () => ({ useListingsQuery: () => ({ data: undefined }) }));
vi.mock("@/features/transaction/mutations", () => ({
  useVerifyTransactionMutation: () => ({ mutate: verify }),
}));

const pick = (budget: string) => {
  fireEvent.change(screen.getByLabelText("Which one"), { target: { value: "e1" } });
  fireEvent.change(screen.getByLabelText(/Daily budget/), { target: { value: budget } });
  fireEvent.change(screen.getByLabelText(/Days/), { target: { value: "3" } });
};

describe("PromotionsClient", () => {
  beforeEach(() => {
    create.mockReset();
    stop.mockReset();
    verify.mockReset();
  });

  it("does not allow less than the daily minimum", () => {
    render(<PromotionsClient />);
    pick("1999");

    expect(screen.getByRole("button", { name: "Pay and start" })).toBeDisabled();
  });

  it("shows the total and sends the choice to checkout", () => {
    render(<PromotionsClient />);
    pick("2500");

    expect(screen.getByText("Total: ₦7,500")).toBeInTheDocument();
    expect(screen.getByText("8,000 to 12,000 people")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Pay and start" }));

    expect(create).toHaveBeenCalledWith(
      expect.objectContaining({
        target_type: "event",
        target_id: "e1",
        daily_budget: 2500,
        days: 3,
      }),
      expect.any(Object),
    );
  });

  it("says what comes back before stopping", () => {
    render(<PromotionsClient />);

    fireEvent.click(screen.getByRole("button", { name: "Stop" }));
    expect(screen.getByText(/₦6,000 will go back to your wallet/)).toBeInTheDocument();
    expect(stop).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole("button", { name: "Confirm stop" }));
    expect(stop).toHaveBeenCalledWith("c1", expect.any(Object));
  });

  it("confirms the payment once when Paystack sends the user back", () => {
    const { rerender } = render(<PromotionsClient paymentReference="ref-1" />);
    rerender(<PromotionsClient paymentReference="ref-1" />);

    expect(verify).toHaveBeenCalledTimes(1);
    expect(verify).toHaveBeenCalledWith({ trx_ref: "ref-1" }, expect.any(Object));
  });

  it("starts with the post picked from the feed", () => {
    render(<PromotionsClient postId="p1" />);
    fireEvent.change(screen.getByLabelText(/Daily budget/), { target: { value: "2000" } });
    fireEvent.click(screen.getByRole("button", { name: "Pay and start" }));

    expect(create).toHaveBeenCalledWith(
      expect.objectContaining({ target_type: "post", target_id: "p1" }),
      expect.any(Object),
    );
  });

  it("shows the daily budget with thousand separators", () => {
    render(<PromotionsClient />);
    pick("25000");

    expect(screen.getByLabelText(/Daily budget/)).toHaveValue("25,000");
  });
});
