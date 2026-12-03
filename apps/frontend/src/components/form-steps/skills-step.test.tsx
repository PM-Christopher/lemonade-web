import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import SkillStep from "./skills-step";

vi.mock("@/features/authentication/queries", () => ({
  useSuggestedInterestsQuery: () => ({ data: { interests: ["Software"] } }),
}));
vi.mock("@/redux/hook", () => ({ useAppDispatch: () => vi.fn() }));

describe("SkillStep", () => {
  it("puts the interests for the user's industry first", () => {
    render(<SkillStep loading={false} next_step={vi.fn()} prev_step={vi.fn()} />);

    expect(screen.getByText("Suggested for your industry: Software")).toBeInTheDocument();
    const software = screen.getByText("Software");
    const arts = screen.getByText("Arts");
    expect(software.compareDocumentPosition(arts) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });
});
