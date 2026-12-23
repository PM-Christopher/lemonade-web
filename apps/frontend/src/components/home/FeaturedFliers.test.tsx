import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { BusinessFlier, EventFlier, TribeFlier } from "./FeaturedFliers";
import type { TribeInterface } from "@/interfaces/TribeInterface";
import type { EventInterface } from "@/interfaces/EventInterface";
import type { BusinessInterface } from "@/interfaces/BusinessInterface";

vi.mock("next/image", () => ({
  // eslint-disable-next-line @next/next/no-img-element
  default: ({ alt }: { alt: string }) => <img alt={alt} />,
}));

describe("featured fliers", () => {
  it("shows a tribe's price tag and member count, with no likes or comments", () => {
    const tribe = {
      id: 1,
      slug: "founders",
      tribe_name: "Founders",
      description: "Where builders meet",
      monetized: 1,
      membership_fee: 2000,
      members: 1200,
      category: "Business",
      likes: 9,
      comments: 4,
    } as unknown as TribeInterface;

    render(<TribeFlier tribe={tribe} index={0} />);

    expect(screen.getByText("Paid · ₦2,000")).toBeInTheDocument();
    expect(screen.getByText("1,200 members")).toBeInTheDocument();
    expect(screen.getByText("Where builders meet")).toBeInTheDocument();
    expect(screen.queryByAltText("like")).not.toBeInTheDocument();
    expect(screen.getByRole("link")).toHaveAttribute("href", "/tribe/founders");
  });

  it("shows an event's date, location and starting price", () => {
    const event = {
      id: "e1",
      event_name: "Night Market",
      start_date: "2026-12-30T18:00:00Z",
      location: "Lekki, Lagos",
      minimum_price: 150000,
    } as unknown as EventInterface;

    render(<EventFlier event={event} index={0} />);

    expect(screen.getByText("Lekki, Lagos")).toBeInTheDocument();
    expect(screen.getByText("From ₦1,500")).toBeInTheDocument();
    expect(screen.getByText("Night Market")).toBeInTheDocument();
  });

  it("marks a free event as free", () => {
    const event = {
      id: "e2",
      event_name: "Meetup",
      start_date: "2026-12-30T18:00:00Z",
      minimum_price: 0,
    } as unknown as EventInterface;

    render(<EventFlier event={event} index={0} />);

    expect(screen.getByText("Free")).toBeInTheDocument();
  });

  it("leads a business with its best offer and shows where it is", () => {
    const business = {
      id: 7,
      name: "Bright Cleaners",
      description: "Home and office cleaning",
      city: "Abuja",
      country: "NG",
      services: ["Cleaning", "Laundry", "Ironing"],
      service_rate: 500000,
      best_discount: 20,
      categories: ["Home"],
    } as unknown as BusinessInterface;

    render(<BusinessFlier business={business} index={0} />);

    expect(screen.getByText("20% off")).toBeInTheDocument();
    expect(screen.getByText("Cleaning, Laundry")).toBeInTheDocument();
    expect(screen.getByText(/Abuja/)).toBeInTheDocument();
    expect(screen.getByText("₦5,000/hr")).toBeInTheDocument();
  });
});
