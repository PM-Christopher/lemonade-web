import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { NotifyMeButton } from "./NotifyMeButton";

vi.mock("@/redux/hook", () => ({ useAppDispatch: () => vi.fn() }));

const mutate = vi.fn();
let ids: string[] = [];
vi.mock("@/features/events/queries", () => ({
  useEventRemindersQuery: () => ({ data: { event_ids: ids } }),
}));
vi.mock("@/features/events/mutations", () => ({
  useToggleReminderMutation: () => ({ mutate, isPending: false }),
}));

describe("NotifyMeButton", () => {
  beforeEach(() => {
    mutate.mockReset();
    ids = [];
  });

  it("asks for a reminder", () => {
    render(<NotifyMeButton eventId="e1" />);

    fireEvent.click(screen.getByRole("button", { name: "Notify me" }));

    expect(mutate).toHaveBeenCalledWith("e1", expect.any(Object));
  });

  it("shows when a reminder is already on", () => {
    ids = ["e1"];
    render(<NotifyMeButton eventId="e1" />);

    expect(screen.getByRole("button", { name: "Reminder on" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
  });
});
