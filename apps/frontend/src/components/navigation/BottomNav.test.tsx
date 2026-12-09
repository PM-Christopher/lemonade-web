import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import BottomNav from "./BottomNav";

vi.mock("next/navigation", () => ({ usePathname: () => "/connect" }));

describe("BottomNav", () => {
  it("fits all five menu options on a phone", () => {
    render(<BottomNav />);

    for (const name of ["Home", "Tribe", "Events", "Business", "Connect"]) {
      expect(screen.getByText(name)).toBeInTheDocument();
    }
    expect(screen.getByRole("navigation").firstElementChild?.className).toContain("grid-cols-5");
  });
});
