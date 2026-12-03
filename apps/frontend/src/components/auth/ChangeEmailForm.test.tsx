import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { ChangeEmailForm } from "./ChangeEmailForm";

const mutate = vi.fn();

vi.mock("@/features/authentication/mutations", () => ({
  useChangeSignupEmailMutation: () => ({ mutate, isPending: false, error: null }),
}));
vi.mock("@/redux/hook", () => ({ useAppDispatch: () => vi.fn() }));

describe("ChangeEmailForm", () => {
  it("sends the corrected address", () => {
    render(<ChangeEmailForm onChanged={() => undefined} />);

    fireEvent.click(screen.getByRole("button", { name: "Wrong email? Change it" }));
    fireEvent.change(screen.getByLabelText("New email address"), {
      target: { value: " right@example.com " },
    });
    fireEvent.click(screen.getByRole("button", { name: "Update email" }));

    expect(mutate).toHaveBeenCalledWith("right@example.com", expect.any(Object));
  });
});
