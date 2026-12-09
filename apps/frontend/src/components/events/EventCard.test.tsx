import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import EventCard from "./EventCard";
import type { EventInterface } from "@/interfaces/EventInterface";

vi.mock("@/components/global/FallbackImage", () => ({
  FallbackImage: ({ alt, className }: { alt: string; className?: string }) => (
    <span data-testid="picture" className={className}>
      {alt}
    </span>
  ),
}));
vi.mock("@/images/icons/calendar.svg", () => ({ default: () => <svg /> }));
vi.mock("@/images/icons/dot.svg", () => ({ default: () => <svg /> }));
vi.mock("@/images/icons/location.svg", () => ({ default: () => <svg /> }));

const event = {
  id: "e1",
  event_name: "Launch night",
  start_date: "2026-12-20",
  end_date: "2026-12-20",
};

describe("EventCard", () => {
  it("keeps its fixed size by default", () => {
    render(<EventCard event={event as unknown as EventInterface} />);

    expect(screen.getByTestId("picture").className).toContain("laptop:w-79");
  });

  it("fills a narrow column when fluid, so it is not cut off", () => {
    render(<EventCard event={event as unknown as EventInterface} fluid />);

    const picture = screen.getByTestId("picture").className;
    expect(picture).toContain("w-full");
    expect(picture).not.toContain("laptop:w-79");
  });
});
