import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import MapClient from "./MapClient";

const mutate = vi.fn();

vi.mock("@/hooks/useNavigation", () => ({
  useNavigation: () => ({ push: vi.fn(), back: vi.fn() }),
}));
vi.mock("@/features/connect/queries", () => ({
  useMapQuery: () => ({ data: { on_map: false, center: null, users: [] }, isLoading: false }),
}));
vi.mock("@/features/connect/mutations", () => ({
  useUpdateMapMutation: () => ({ mutate, isPending: false }),
}));
vi.mock("@/redux/hook", () => ({ useAppDispatch: () => vi.fn() }));
vi.mock("@/components/layouts/MainLayout", () => ({
  default: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
}));
vi.mock("@/components/connect/PeopleMap", () => ({ default: () => null }));
vi.mock("@/components/connect/Modal/ConnectModal", () => ({ default: () => null }));

describe("MapClient", () => {
  const getCurrentPosition = vi.fn();

  beforeEach(() => {
    mutate.mockReset();
    getCurrentPosition.mockReset();
    Object.defineProperty(navigator, "geolocation", {
      configurable: true,
      value: { getCurrentPosition },
    });
  });

  it("warns about meeting people and asks for a location only after opting in", () => {
    render(<MapClient />);

    expect(screen.getByRole("note")).toHaveTextContent("Always meet in public");
    expect(getCurrentPosition).not.toHaveBeenCalled();

    getCurrentPosition.mockImplementation((done) =>
      done({ coords: { latitude: 6.5, longitude: 3.4 } }),
    );
    fireEvent.click(screen.getByRole("button", { name: "Show me on the map" }));

    expect(mutate).toHaveBeenCalledWith(
      { on_map: true, latitude: 6.5, longitude: 3.4 },
      expect.anything(),
    );
  });
});
