import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import type { UserBusiness } from "@/features/user/api";

vi.mock("next/image", () => ({
  default: ({ src, alt }: { src: string; alt: string }) => (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={src} alt={alt} />
  ),
}));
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

describe("BusinessView", () => {
  it("shows every listing the user has, each with its status and a review link", () => {
    render(
      <BusinessView
        loading={false}
        businesses={[
          make("1", "Third", "PENDING"),
          make("2", "Second", "PENDING"),
          make("3", "First", "REJECTED", "Photos are unclear"),
        ]}
      />,
    );

    expect(screen.getByText("3 listings")).toBeInTheDocument();
    expect(screen.getByText("Third")).toBeInTheDocument();
    expect(screen.getByText("Second")).toBeInTheDocument();
    expect(screen.getByText("First")).toBeInTheDocument();
    expect(screen.getAllByText("Pending")).toHaveLength(2);
    expect(screen.getByText("Photos are unclear")).toBeInTheDocument();
    expect(screen.getAllByRole("link", { name: "Open to review" })[2]).toHaveAttribute(
      "href",
      "/businesses/3",
    );
  });

  it("says so when the user has none", () => {
    render(<BusinessView loading={false} businesses={[]} />);

    expect(screen.getByText("This user has no business listed.")).toBeInTheDocument();
  });
});
