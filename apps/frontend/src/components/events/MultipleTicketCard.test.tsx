import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import MultipleTicketCard from "./MultipleTicketCard";

const find = vi.fn();
vi.mock("@/features/events/api", () => ({
  eventsApi: { findTicketRecipient: (q: string) => find(q) },
}));

const ticket = {
  id: 1,
  ticket_name: "VIP",
  ticket_description: "",
  quantity: 1,
  purchase_limit: 5,
};

const renderCard = () => {
  const setValue = vi.fn();
  render(
    <MultipleTicketCard
      ticket={ticket}
      index={0}
      // The card only passes these through to the form.
      control={{} as never}
      register={(() => ({ name: "x", onChange: vi.fn(), onBlur: vi.fn(), ref: vi.fn() })) as never}
      setValue={setValue}
      errors={{}}
      me={{ fullname: "Ada Obi", email: "ada@example.com" }}
    />,
  );
  return setValue;
};

describe("MultipleTicketCard", () => {
  beforeEach(() => find.mockReset());

  it("fills in the buyer's own details with one tap", () => {
    const setValue = renderCard();

    fireEvent.click(screen.getByRole("button", { name: "This one is mine" }));

    expect(setValue).toHaveBeenCalledWith(
      "assigned_tickets.0.fullname",
      "Ada Obi",
      expect.anything(),
    );
    expect(setValue).toHaveBeenCalledWith(
      "assigned_tickets.0.email",
      "ada@example.com",
      expect.anything(),
    );
  });

  it("gives the ticket to a member found by username", async () => {
    find.mockResolvedValue({
      user: { id: "u1", fullname: "Tobi Ade", username: "tobi", profile_image: null },
    });
    const setValue = renderCard();

    fireEvent.click(screen.getByRole("button", { name: "Lemonade member" }));
    fireEvent.change(screen.getByLabelText("Username or lemon tag"), {
      target: { value: "@tobi" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Find" }));

    await waitFor(() => expect(screen.getByText(/Tobi Ade/)).toBeInTheDocument());
    expect(find).toHaveBeenCalledWith("@tobi");
    expect(setValue).toHaveBeenCalledWith(
      "assigned_tickets.0.recipient",
      "tobi",
      expect.anything(),
    );
  });
});
