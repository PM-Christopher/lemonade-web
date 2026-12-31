import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import FindEventSubMenu from "./FindEvent";

vi.mock("@/features/events/mutations", () => ({
  useSearchAffiliateEventsMutation: () => ({
    mutate: vi.fn(),
    reset: vi.fn(),
    data: undefined,
    isPending: false,
  }),
}));
vi.mock("@/components/events/AgentEventCard", () => ({
  default: ({ name }: { name: string }) => <span>{name}</span>,
}));

const events = (count: number) =>
  Array.from({ length: count }, (_, i) => ({ id: i + 1, event_name: `Event ${i + 1}` })) as never;

describe("FindEventSubMenu", () => {
  it("asks the server for more once every loaded event is showing", () => {
    const onLoadMore = vi.fn();
    render(
      <FindEventSubMenu
        initialEvents={events(12)}
        loading={false}
        hasMore
        onLoadMore={onLoadMore}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: "Show more" }));

    expect(onLoadMore).toHaveBeenCalledTimes(1);
  });

  it("reveals loaded events first without calling the server", () => {
    const onLoadMore = vi.fn();
    render(
      <FindEventSubMenu
        initialEvents={events(30)}
        loading={false}
        hasMore
        onLoadMore={onLoadMore}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: "Show more" }));

    expect(onLoadMore).not.toHaveBeenCalled();
    expect(screen.getByText("Event 24")).toBeTruthy();
  });

  it("shows no button when everything is loaded and showing", () => {
    render(<FindEventSubMenu initialEvents={events(5)} loading={false} />);

    expect(screen.queryByRole("button", { name: "Show more" })).toBeNull();
  });
});
