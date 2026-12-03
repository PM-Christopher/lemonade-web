import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { JoinRequests } from "./JoinRequests";

const mutate = vi.fn();

vi.mock("@/features/tribes/queries", () => ({
  useJoinRequestsQuery: () => ({
    data: { requests: [{ id: "r1", user: { fullname: "Ada Obi", username: "ada" } }] },
  }),
}));
vi.mock("@/features/tribes/mutations", () => ({
  useDecideJoinRequestMutation: () => ({ mutate, isPending: false }),
}));
vi.mock("@/redux/hook", () => ({ useAppDispatch: () => vi.fn() }));

describe("JoinRequests", () => {
  it("sends the owner's answer", () => {
    render(<JoinRequests slug="founders" />);

    fireEvent.click(screen.getByRole("button", { name: "Approve" }));

    expect(mutate).toHaveBeenCalledWith({ id: "r1", decision: "approved" }, expect.any(Object));
  });
});
