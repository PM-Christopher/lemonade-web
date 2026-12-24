import { render } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ApiError } from "@lemonade/api-client";

const push = vi.fn();
const state = vi.hoisted(() => ({
  query: { isSuccess: false, isError: false, error: null as unknown, data: undefined as unknown },
  user: null as unknown,
}));

vi.mock("@/hooks/useNavigation", () => ({ useNavigation: () => ({ push }) }));
vi.mock("react-responsive", () => ({ useMediaQuery: () => false }));
vi.mock("@/redux/hook", () => ({
  useAppDispatch: () => vi.fn(),
  useAppSelector: (select: (s: unknown) => unknown) => select({ auth: { user: state.user } }),
}));
vi.mock("@/features/authentication/queries", () => ({ useCurrentAdminQuery: () => state.query }));
vi.mock("@/components/global/SideNav", () => ({ default: () => null }));
vi.mock("@/components/global/TopNav", () => ({ default: () => null }));
vi.mock("@/components/global/BottomNav", () => ({ default: () => null }));
vi.mock("@/components/global/InactivityGuard", () => ({ InactivityGuard: () => null }));

const { default: MainLayout } = await import("./MainLayout");

const authError = new ApiError({
  status: 401,
  errorCode: "not-specified",
  message: "Unauthenticated",
  kind: "auth",
});

describe("MainLayout session check", () => {
  beforeEach(() => {
    push.mockClear();
    state.query = { isSuccess: false, isError: false, error: null, data: undefined };
    state.user = null;
  });

  it("sends the admin to login when the session is refused, even with a saved admin in memory", () => {
    state.user = { id: "a1" };
    state.query = { isSuccess: false, isError: true, error: authError, data: undefined };

    render(<MainLayout>page</MainLayout>);

    expect(push).toHaveBeenCalledWith(expect.stringContaining("/login"));
  });

  it("stays put on a network error when an admin is already loaded", () => {
    state.user = { id: "a1" };
    state.query = {
      isSuccess: false,
      isError: true,
      error: new Error("Network error"),
      data: undefined,
    };

    render(<MainLayout>page</MainLayout>);

    expect(push).not.toHaveBeenCalled();
  });
});
