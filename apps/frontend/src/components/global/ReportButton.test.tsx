import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import ReportButton from "./ReportButton";

const mutate = vi.fn();

vi.mock("@/redux/hook", () => ({ useAppDispatch: () => vi.fn() }));
vi.mock("@/features/connect/mutations", () => ({
  useReportContentMutation: () => ({ mutate, isPending: false }),
}));
vi.mock("@/features/tribes/queries", () => ({
  useReportCategoriesQuery: () => ({
    data: { categories: [{ id: "1", name: "Spam", description: null }] },
  }),
}));

describe("ReportButton", () => {
  it("needs a reason, then sends what is being reported", () => {
    render(<ReportButton type="stories" contentId="s1" noun="story" />);
    fireEvent.click(screen.getByRole("button", { name: "Report this story" }));

    const send = screen.getByRole("button", { name: "Send report" });
    expect(send).toBeDisabled();
    fireEvent.click(screen.getByLabelText("Spam"));
    fireEvent.click(send);

    expect(mutate).toHaveBeenCalledWith(
      { type: "stories", content_id: "s1", reason: "Spam" },
      expect.anything(),
    );
  });
});
