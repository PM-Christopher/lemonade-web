import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import SafetyNotice from "./SafetyNotice";

describe("SafetyNotice", () => {
  it("shows a title and the safety advice under it", () => {
    render(<SafetyNotice />);

    expect(screen.getByText("Stay Safe")).toBeInTheDocument();
    expect(screen.getByText(/Lemonade does not verify users’ identities/)).toBeInTheDocument();
    expect(screen.getByText(/Meet at your own risk\./)).toBeInTheDocument();
  });
});
