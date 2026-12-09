import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import BackBar from "./BackBar";

const push = vi.fn();
vi.mock("@/hooks/useNavigation", () => ({ useNavigation: () => ({ push, back: vi.fn() }) }));

describe("BackBar", () => {
  it("goes back to Connect", () => {
    render(<BackBar />);

    fireEvent.click(screen.getByRole("button", { name: "Back to Connect" }));

    expect(push).toHaveBeenCalledWith("/connect");
  });
});
