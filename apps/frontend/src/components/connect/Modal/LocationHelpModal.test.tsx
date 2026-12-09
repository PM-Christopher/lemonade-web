import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import LocationHelpModal, { detectDevice } from "./LocationHelpModal";

vi.mock("@/components/connect/AreaPicker", () => ({
  default: ({ onPick }: { onPick: (area: { latitude: number; longitude: number }) => void }) => (
    <button type="button" onClick={() => onPick({ latitude: 6.5, longitude: 3.4 })}>
      tap map
    </button>
  ),
}));

describe("detectDevice", () => {
  it("tells devices apart from the browser's user agent", () => {
    expect(detectDevice("Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X)")).toBe("iphone");
    expect(detectDevice("Mozilla/5.0 (Linux; Android 14; Pixel 8)")).toBe("android");
    expect(detectDevice("Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)")).toBe("mac");
    expect(detectDevice("Mozilla/5.0 (Windows NT 10.0; Win64; x64)")).toBe("windows");
    expect(detectDevice("")).toBe("other");
  });
});

describe("LocationHelpModal", () => {
  it("gives Mac steps when the position cannot be found", () => {
    render(
      <LocationHelpModal
        issue="unavailable"
        device="mac"
        onRetry={vi.fn()}
        onClose={vi.fn()}
        onChooseArea={vi.fn()}
      />,
    );

    expect(screen.getByText(/Privacy & Security, then Location Services/)).toBeInTheDocument();
    expect(screen.getByText(/nearby Wi-Fi networks/)).toBeInTheDocument();
  });

  it("gives browser steps when permission was denied, whatever the device", () => {
    render(
      <LocationHelpModal
        issue="denied"
        device="iphone"
        onRetry={vi.fn()}
        onClose={vi.fn()}
        onChooseArea={vi.fn()}
      />,
    );

    expect(screen.getByText(/lock or settings icon/)).toBeInTheDocument();
  });

  it("retries and closes", () => {
    const onRetry = vi.fn();
    const onClose = vi.fn();
    render(
      <LocationHelpModal
        issue="timeout"
        device="other"
        onRetry={onRetry}
        onClose={onClose}
        onChooseArea={vi.fn()}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: "Try again" }));
    fireEvent.click(screen.getByRole("button", { name: "Close" }));

    expect(onRetry).toHaveBeenCalled();
    expect(onClose).toHaveBeenCalled();
  });

  it("shows nothing when there is no problem", () => {
    render(
      <LocationHelpModal
        issue={null}
        device="mac"
        onRetry={vi.fn()}
        onClose={vi.fn()}
        onChooseArea={vi.fn()}
      />,
    );

    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("saves the area the person taps on the map", () => {
    const onChooseArea = vi.fn();
    render(
      <LocationHelpModal
        issue="unavailable"
        device="mac"
        onRetry={vi.fn()}
        onClose={vi.fn()}
        onChooseArea={onChooseArea}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: "Choose my area on the map" }));
    expect(screen.getByRole("button", { name: "Use this area" })).toBeDisabled();

    fireEvent.click(screen.getByRole("button", { name: "tap map" }));
    fireEvent.click(screen.getByRole("button", { name: "Use this area" }));

    expect(onChooseArea).toHaveBeenCalledWith({ latitude: 6.5, longitude: 3.4 });
  });

  it("goes back to the steps from the map", () => {
    render(
      <LocationHelpModal
        issue="unavailable"
        device="mac"
        onRetry={vi.fn()}
        onClose={vi.fn()}
        onChooseArea={vi.fn()}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: "Choose my area on the map" }));
    fireEvent.click(screen.getByRole("button", { name: "Back" }));

    expect(screen.getByRole("button", { name: "Try again" })).toBeInTheDocument();
  });
});
