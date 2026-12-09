import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import IdentityChecksClient from "./IdentityChecksClient";

const decide = vi.fn();
let permissions = ["identity.view", "identity.decide"];

vi.mock("react-redux", () => ({ useDispatch: () => vi.fn() }));
vi.mock("@/features/authentication/queries", () => ({
  useHasPermission: (permission: string) => permissions.includes(permission),
}));
vi.mock("@/features/identity/queries", () => ({
  useIdentityListQuery: () => ({
    data: {
      total: 1,
      per_page: 20,
      items: [
        {
          id: "v1",
          type: "individual",
          status: "pending",
          user: { id: "u1", fullname: "Ada Obi", email: "ada@example.com", avatar: null },
          business_name: null,
          submitted_at: "2026-12-04T10:00:00Z",
        },
      ],
    },
  }),
  useIdentityDetailQuery: (id: string | null) => ({
    data: id
      ? {
          verification: {
            id,
            type: "individual",
            status: "pending",
            user: { fullname: "Ada Obi", email: "ada@example.com", avatar: null },
            bvn: "22345678901",
            nin: "12345678909",
            bvn_used_elsewhere: true,
            nin_used_elsewhere: false,
          },
          history: [
            {
              event: "submitted",
              at: "2026-12-01T10:00:00Z",
              details: { nin: "11111111111" },
              changed: [],
            },
            {
              event: "rejected",
              at: "2026-12-02T10:00:00Z",
              reason: "NIN does not match",
              admin: "Sade",
            },
            {
              event: "submitted",
              at: "2026-12-03T10:00:00Z",
              details: { nin: "12345678909" },
              changed: ["nin"],
            },
          ],
        }
      : undefined,
  }),
  useDecideIdentityMutation: () => ({ mutate: decide, isPending: false }),
}));

const openReview = () => {
  fireEvent.click(screen.getByRole("button", { name: /Actions for/ }));
  fireEvent.click(screen.getByRole("menuitem", { name: "Review" }));
};

describe("IdentityChecksClient", () => {
  beforeEach(() => {
    decide.mockReset();
    permissions = ["identity.view", "identity.decide"];
  });

  it("shows the numbers only once a check is opened, with a reuse warning", () => {
    render(<IdentityChecksClient />);
    expect(screen.queryByText("22345678901")).not.toBeInTheDocument();

    openReview();

    expect(screen.getByText("22345678901")).toBeInTheDocument();
    expect(screen.getByText("Also used on another account")).toBeInTheDocument();
  });

  it("needs a reason to reject, and approves without one", () => {
    render(<IdentityChecksClient />);
    openReview();
    expect(screen.getByRole("button", { name: "Reject" })).toBeDisabled();

    fireEvent.click(screen.getByRole("button", { name: "Approve" }));
    expect(decide).toHaveBeenLastCalledWith({ id: "v1", reason: undefined }, expect.any(Object));

    fireEvent.change(screen.getByLabelText("Reason for rejecting"), {
      target: { value: " Name does not match " },
    });
    fireEvent.click(screen.getByRole("button", { name: "Reject" }));
    expect(decide).toHaveBeenLastCalledWith(
      { id: "v1", reason: "Name does not match" },
      expect.any(Object),
    );
  });

  it("hides Review from an admin who cannot decide", () => {
    permissions = ["identity.view"];
    render(<IdentityChecksClient />);

    expect(screen.queryByRole("button", { name: /Actions for/ })).not.toBeInTheDocument();
  });

  it("shows an earlier rejection and what changed in the next try", () => {
    render(<IdentityChecksClient />);
    openReview();

    expect(screen.getByText("Reason: NIN does not match")).toBeInTheDocument();
    expect(screen.getByText("Changed: NIN (12345678909)")).toBeInTheDocument();
  });
});
