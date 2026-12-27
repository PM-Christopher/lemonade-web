import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import OfferFormModal from "./OfferFormModal";

const mutate = vi.fn();

vi.mock("@/features/business/mutations", () => ({
  useSaveOfferMutation: () => ({ mutate, isPending: false }),
}));
vi.mock("@/redux/hook", () => ({ useAppDispatch: () => vi.fn() }));
vi.mock("@/components/global/MultipleFileUploader", () => ({
  default: ({ title, max }: { title: string; max: number }) => (
    <div data-testid="uploader">
      {title} {max}
    </div>
  ),
}));

describe("OfferFormModal", () => {
  it("uses the shared uploader and saves the typed values", () => {
    render(<OfferFormModal businessId="b1" offer={null} onClose={() => {}} />);

    expect(screen.getByTestId("uploader").textContent).toContain("Upload photos or videos 6");

    fireEvent.change(screen.getByLabelText("Name"), { target: { value: "Haircut" } });
    fireEvent.change(screen.getByLabelText("How long it takes (optional)"), {
      target: { value: "2 hours" },
    });
    fireEvent.change(screen.getByLabelText("Price (₦)"), { target: { value: "5000" } });
    fireEvent.click(screen.getByRole("button", { name: /save offer/i }));

    const sent = mutate.mock.calls[0][0].data;
    expect(sent.title).toBe("Haircut");
    expect(sent.duration).toBe("2 hours");
  });
});
