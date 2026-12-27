import { describe, expect, it, vi, beforeEach } from "vitest";
import { act, render, screen, fireEvent, waitFor } from "@testing-library/react";
import SignupPage from "./SignupClient";

const signupMock = vi.fn();

vi.mock("@/features/authentication/authApi", () => ({
  signup: (...args: unknown[]) => signupMock(...args),
}));

vi.mock("@/features/authentication/mutations", () => ({
  useGoogleAuthMutation: () => ({ mutateAsync: vi.fn() }),
  useFacebookAuthMutation: () => ({ mutateAsync: vi.fn() }),
  useAppleAuthMutation: () => ({ mutateAsync: vi.fn() }),
}));

vi.mock("@/components/layouts/AuthLayout", () => ({
  default: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
}));

// Avoid next/dynamic LoadableComponent resolving outside act() after mount.
vi.mock("@/components/legal/LegalDialog", () => ({ LegalDialog: () => null }));

vi.mock("@/redux/hook", () => ({
  useAppDispatch: () => vi.fn(),
}));

vi.mock("react-cookie", () => ({
  useCookies: () => [{}, vi.fn()],
}));

let searchParamsValue = new URLSearchParams();

vi.mock("@/hooks/useNavigation", () => ({
  useNavigation: () => ({
    push: vi.fn(),
    replace: vi.fn(),
    back: vi.fn(),
    forward: vi.fn(),
    pushWithQuery: vi.fn(),
    pathname: "/signup",
    search: "",
    isActive: () => false,
    getQueryParam: (key: string) => searchParamsValue.get(key),
  }),
}));

describe("SignupPage referral capture", () => {
  beforeEach(() => {
    signupMock.mockReset();
    searchParamsValue = new URLSearchParams();
  });

  it("prefills the referral code field from a ?referral= link", () => {
    searchParamsValue = new URLSearchParams({ referral: "FRIEND123" });

    render(<SignupPage />);

    const referralInput = screen.getByLabelText(/referral code/i) as HTMLInputElement;
    expect(referralInput.value).toBe("FRIEND123");
  });

  it("leaves the referral code empty and editable when no link param is present", () => {
    render(<SignupPage />);

    const referralInput = screen.getByLabelText(/referral code/i) as HTMLInputElement;
    expect(referralInput.value).toBe("");

    fireEvent.change(referralInput, { target: { value: "TYPED456" } });
    expect(referralInput.value).toBe("TYPED456");
  });

  it("includes the referral code in the submitted signup payload", async () => {
    searchParamsValue = new URLSearchParams({ referral: "FRIEND123" });
    signupMock.mockResolvedValue({ token: "t", user: { id: 1 } });

    render(<SignupPage />);

    await act(async () => {
      fireEvent.change(document.getElementById("fullname") as HTMLElement, {
        target: { value: "Test User" },
      });
      fireEvent.change(document.getElementById("email") as HTMLElement, {
        target: { value: "test@example.com" },
      });
      fireEvent.change(screen.getByLabelText(/^password$/i), {
        target: { value: "Password123!" },
      });
    });

    await act(async () => {
      fireEvent.submit(screen.getByRole("button", { name: /create account/i }).closest("form")!);
    });

    await waitFor(() => expect(signupMock).toHaveBeenCalled());

    const [submittedValues] = signupMock.mock.calls[0];
    expect(submittedValues.referral_code).toBe("FRIEND123");
  });
});
