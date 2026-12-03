import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import ProfileSetupClient from "./ProfileSetupClient";

const profile = { fullname: "Ada Obi", bio: "Hi", address: null, skills: null, socials: null };
let loaded: typeof profile | undefined;

vi.mock("@/features/settings/queries", () => ({
  useUserProfileQuery: () => ({ data: loaded, isLoading: !loaded, isError: false }),
}));
vi.mock("@/hooks/useNavigation", () => ({ useNavigation: () => ({ push: vi.fn() }) }));
vi.mock("@/components/layouts/AuthLayout", () => ({
  default: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
}));
vi.mock("@/components/form-steps/profile-step", () => ({ default: () => <p>profile step</p> }));
vi.mock("@/components/form-steps/skills-step", () => ({ default: () => <p>skills step</p> }));
vi.mock("@/components/form-steps/social-step", () => ({ default: () => <p>social step</p> }));
vi.mock("@/components/form-steps/address-step", () => ({
  default: ({ skip_step }: { skip_step: () => void }) => (
    <button type="button" onClick={skip_step}>
      Skip for now
    </button>
  ),
}));

describe("ProfileSetupClient", () => {
  it("moves on to skills when the address is skipped", () => {
    const { rerender } = render(<ProfileSetupClient />);
    loaded = profile;
    rerender(<ProfileSetupClient />);

    fireEvent.click(screen.getByRole("button", { name: "Skip for now" }));

    expect(screen.getByText("skills step")).toBeInTheDocument();
  });
});
