import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import OfferPicker from "./OfferPicker";

const mutate = vi.fn();

vi.mock("@/features/business/mutations", () => ({
  useRequestOfferMutation: () => ({ mutate, isPending: false }),
}));
vi.mock("@/redux/hook", () => ({ useAppDispatch: () => vi.fn() }));

const offer = {
  id: "o1",
  title: "Bridal makeup",
  description: null,
  duration: "2 hours",
  price: 5000000,
  discount_price: 4000000,
  discount_ends_at: null,
  current_price: 4000000,
  discount_percent: 20,
  media: [],
};

describe("OfferPicker", () => {
  it("sends the chosen offer without a price, and offers a custom request", () => {
    const onCustom = vi.fn();
    render(<OfferPicker businessId="b1" offers={[offer]} onSent={vi.fn()} onCustom={onCustom} />);

    expect(screen.getByText("20% off")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Place order" })).toBeDisabled();

    fireEvent.click(screen.getByRole("radio"));
    fireEvent.click(screen.getByRole("button", { name: "Place order" }));
    expect(mutate).toHaveBeenCalledWith(
      { offer_id: "o1", additional_information: "" },
      expect.anything(),
    );

    fireEvent.click(screen.getByRole("button", { name: "request an offer" }));
    expect(onCustom).toHaveBeenCalledOnce();
  });

  it("shows how long an offer takes and that payment comes after the business accepts", () => {
    render(<OfferPicker businessId="b1" offers={[offer]} onSent={vi.fn()} onCustom={vi.fn()} />);
    expect(screen.getByText("Takes 2 hours")).toBeInTheDocument();
    expect(screen.getByText(/You only pay after they accept/)).toBeInTheDocument();
  });
});
