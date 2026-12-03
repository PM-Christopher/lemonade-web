import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { AffiliateCodeForm } from "./AffiliateCodeForm";

const mutate = vi.fn();

vi.mock("@/features/events/mutations", () => ({
  useSetAffiliateCodeMutation: () => ({ mutate, isPending: false }),
}));
vi.mock("@/redux/hook", () => ({ useAppDispatch: () => vi.fn() }));

describe("AffiliateCodeForm", () => {
  it("saves the code the agent typed", () => {
    render(<AffiliateCodeForm eventId="e1" />);

    fireEvent.change(screen.getByLabelText("Your own code"), { target: { value: "ada-deals" } });
    fireEvent.click(screen.getByRole("button", { name: "Save" }));

    expect(mutate).toHaveBeenCalledWith("ada-deals", expect.any(Object));
  });
});
