import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import MapClient from "./MapClient";

const mutate = vi.fn();
const dispatch = vi.fn();

vi.mock("@/hooks/useNavigation", () => ({
  useNavigation: () => ({ push: vi.fn(), back: vi.fn() }),
}));
vi.mock("@/features/connect/queries", () => ({
  useMapQuery: () => ({ data: { on_map: false, center: null, users: [] }, isLoading: false }),
}));
vi.mock("@/features/connect/mutations", () => ({
  useUpdateMapMutation: () => ({ mutate, isPending: false }),
}));
vi.mock("@/redux/hook", () => ({ useAppDispatch: () => dispatch }));
vi.mock("@/components/layouts/MainLayout", () => ({
  default: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
}));
vi.mock("@/components/connect/AreaPicker", () => ({
  default: ({ onPick }: { onPick: (area: { latitude: number; longitude: number }) => void }) => (
    <button type="button" onClick={() => onPick({ latitude: 6.5, longitude: 3.4 })}>
      tap map
    </button>
  ),
}));
vi.mock("@/components/connect/PeopleMap", () => ({ default: () => null }));
vi.mock("@/components/connect/Modal/ConnectModal", () => ({ default: () => null }));

describe("MapClient", () => {
  const getCurrentPosition = vi.fn();

  beforeEach(() => {
    mutate.mockReset();
    dispatch.mockReset();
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

  it.each([
    [1, "Location is turned off for Lemonade"],
    [2, "We couldn't find where you are"],
    [3, "Finding your location is taking too long"],
  ])("opens help with steps when the location fails with code %i", (code, title) => {
    getCurrentPosition.mockImplementation((_done, fail) =>
      fail({ code, PERMISSION_DENIED: 1, POSITION_UNAVAILABLE: 2, TIMEOUT: 3 }),
    );
    render(<MapClient />);

    fireEvent.click(screen.getByRole("button", { name: "Show me on the map" }));

    expect(mutate).not.toHaveBeenCalled();
    expect(screen.getByText(title)).toBeInTheDocument();
    expect(screen.getAllByRole("listitem").length).toBeGreaterThanOrEqual(3);
  });

  it("tries again from the help window", () => {
    getCurrentPosition.mockImplementationOnce((_done, fail) =>
      fail({ code: 2, PERMISSION_DENIED: 1, POSITION_UNAVAILABLE: 2, TIMEOUT: 3 }),
    );
    render(<MapClient />);
    fireEvent.click(screen.getByRole("button", { name: "Show me on the map" }));

    getCurrentPosition.mockImplementationOnce((done) =>
      done({ coords: { latitude: 6.5, longitude: 3.4 } }),
    );
    fireEvent.click(screen.getByRole("button", { name: "Try again" }));

    expect(getCurrentPosition).toHaveBeenCalledTimes(2);
    expect(mutate).toHaveBeenCalledWith(
      { on_map: true, latitude: 6.5, longitude: 3.4 },
      expect.anything(),
    );
    expect(screen.queryByText("We couldn't find where you are")).not.toBeInTheDocument();
  });

  it("lets the person tap their area when the device cannot find them", () => {
    getCurrentPosition.mockImplementation((_done, fail) =>
      fail({ code: 2, PERMISSION_DENIED: 1, POSITION_UNAVAILABLE: 2, TIMEOUT: 3 }),
    );
    render(<MapClient />);
    fireEvent.click(screen.getByRole("button", { name: "Show me on the map" }));

    fireEvent.click(screen.getByRole("button", { name: "Choose my area on the map" }));
    fireEvent.click(screen.getByRole("button", { name: "tap map" }));
    fireEvent.click(screen.getByRole("button", { name: "Use this area" }));

    expect(mutate).toHaveBeenCalledWith(
      { on_map: true, latitude: 6.5, longitude: 3.4 },
      expect.anything(),
    );
  });
});
