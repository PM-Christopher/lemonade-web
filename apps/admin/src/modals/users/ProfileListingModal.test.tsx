import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import ProfileListingModal from "./ProfileListingModal";

const mutate = vi.fn();

vi.mock("react-redux", () => ({ useDispatch: () => vi.fn() }));
vi.mock("@/features/user/mutations", () => ({
  useProfileListingMutation: () => ({ mutate, isPending: false }),
}));

describe("ProfileListingModal", () => {
  it("needs a reason before delisting", () => {
    render(<ProfileListingModal id="u1" delisted={false} toggle={vi.fn()} />);
    const button = screen.getByRole("button", { name: "Delist profile" });
    expect(button).toBeDisabled();

    fireEvent.change(screen.getByLabelText("Reason"), { target: { value: " Fake profile " } });
    fireEvent.click(button);

    expect(mutate).toHaveBeenCalledWith("Fake profile", expect.anything());
  });

  it("lists a delisted profile again without a reason", () => {
    render(<ProfileListingModal id="u1" delisted toggle={vi.fn()} />);
    fireEvent.click(screen.getByRole("button", { name: "List profile again" }));

    expect(mutate).toHaveBeenCalledWith(null, expect.anything());
  });
});
