import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import FeatureTribeControl from "./FeatureTribeControl";

const mutate = vi.fn();

vi.mock("@/features/tribes/mutations", () => ({
  useFeatureTribeMutation: () => ({ mutate, isPending: false, isError: false }),
}));

describe("FeatureTribeControl", () => {
  it("features a tribe and removes the placement", () => {
    render(<FeatureTribeControl id="t1" featuredUntil="2027-01-01T00:00:00Z" />);

    fireEvent.click(screen.getByRole("button", { name: "Feature 7 days" }));
    fireEvent.click(screen.getByRole("button", { name: "Remove" }));

    expect(mutate.mock.calls).toEqual([[7], [0]]);
  });
});
