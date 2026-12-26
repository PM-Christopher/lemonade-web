import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ReachEstimate } from "./ReachEstimate";

const query = vi.fn();
vi.mock("@/features/campaigns/queries", () => ({
  useReachEstimateQuery: (...args: unknown[]) => query(...args),
}));

describe("ReachEstimate", () => {
  beforeEach(() => query.mockReset());

  it("shows the range the server returns", () => {
    query.mockReturnValue({ data: { low: 420, high: 580 } });
    render(<ReachEstimate amount={1000} days={1} />);
    expect(screen.getByText("420 to 580 people")).toBeInTheDocument();
  });

  it("shows nothing until there is an amount and an answer", () => {
    query.mockReturnValue({ data: undefined });
    const { container, rerender } = render(<ReachEstimate amount={1000} days={1} />);
    expect(container).toBeEmptyDOMElement();

    query.mockReturnValue({ data: { low: 1, high: 2 } });
    rerender(<ReachEstimate amount={0} days={1} />);
    expect(container).toBeEmptyDOMElement();
  });
});
