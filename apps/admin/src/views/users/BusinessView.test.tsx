import { fireEvent, render, screen } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { describe, expect, it, vi } from "vitest";
import type { UserBusiness } from "@/features/user/api";

vi.mock("next/image", () => ({
  default: ({ src, alt }: { src: string; alt: string }) => (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={src} alt={alt} />
  ),
}));
vi.mock("@/modals/businesses/ApproveModal", () => ({ default: () => null }));
vi.mock("@/modals/businesses/RejectModal", () => ({ default: () => null }));
vi.mock("@/icons/rocketIconGreen.svg", () => ({ default: () => null }));

const { default: BusinessView } = await import("./BusinessView");

const make = (id: string, name: string, status: string, reason?: string): UserBusiness => ({
  id,
  name,
  image: null,
  description: "About",
  categories: ["Food"],
  services: ["Cooking"],
  service_rate_naira: null,
  city: "Lagos",
  country: "Nigeria",
  email: "a@b.com",
  phone_number: "1",
  website_url: null,
  gallery: [],
  status,
  rating: 0,
  boosted: false,
  rejection_reason: reason ?? null,
});

const renderView = (businesses: UserBusiness[]) =>
  render(
    <QueryClientProvider client={new QueryClient()}>
      <BusinessView loading={false} businesses={businesses} />
    </QueryClientProvider>,
  );

describe("BusinessView", () => {
  it("lists every business as a row with its status", () => {
    renderView([
      make("1", "Third", "PENDING"),
      make("2", "Second", "PENDING"),
      make("3", "First", "REJECTED", "Photos are unclear"),
    ]);

    expect(screen.getByText(/3 listings/)).toBeInTheDocument();
    expect(screen.getByText("Third")).toBeInTheDocument();
    expect(screen.getByText("Second")).toBeInTheDocument();
    expect(screen.getAllByText("Pending")).toHaveLength(2);
    expect(screen.getByText("Rejected")).toBeInTheDocument();
    // Details stay hidden until a row is picked.
    expect(screen.queryByText("Photos are unclear")).not.toBeInTheDocument();
  });

  it("opens the full details with approve and reject for a pending listing", () => {
    renderView([
      make("1", "Third", "PENDING"),
      make("3", "First", "REJECTED", "Photos are unclear"),
    ]);

    fireEvent.click(screen.getByRole("button", { name: /Third/ }));

    expect(screen.getByRole("dialog")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Open full page" })).toHaveAttribute(
      "href",
      "/businesses/1",
    );
    expect(screen.getByRole("button", { name: "Approve" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Reject" })).toBeInTheDocument();
  });

  it("shows the reason for a rejected listing and no approve button", () => {
    renderView([make("3", "First", "REJECTED", "Photos are unclear")]);

    fireEvent.click(screen.getByRole("button", { name: /First/ }));

    expect(screen.getByText("Photos are unclear")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Approve" })).not.toBeInTheDocument();
  });

  it("says so when the user has none", () => {
    renderView([]);

    expect(screen.getByText("This user has no business listed.")).toBeInTheDocument();
  });
});
