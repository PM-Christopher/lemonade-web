import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import BusinessCarousel from "./BusinessCarousel";
import type { BusinessInterface } from "@/interfaces/BusinessInterface";

vi.mock("@/components/business/FeaturedBusiness", () => ({
  default: ({ business }: { business: BusinessInterface }) => <div>{business.name}</div>,
}));

const businesses = [
  { id: "a", name: "Alpha" },
  { id: "b", name: "Beta" },
] as unknown as BusinessInterface[];

describe("BusinessCarousel", () => {
  it("links each featured business to its page", () => {
    render(<BusinessCarousel businesses={businesses} />);

    expect(screen.getByRole("link", { name: "Alpha" })).toHaveAttribute("href", "/business/a");
    expect(screen.getByRole("link", { name: "Beta" })).toHaveAttribute("href", "/business/b");
  });

  it("shows one card at a time on phones, with the rest a swipe away", () => {
    render(<BusinessCarousel businesses={businesses} />);

    const card = screen.getByRole("link", { name: "Alpha" });
    expect(card.className).toContain("w-[88%]");
    expect(card.className).toContain("snap-start");
    expect(card.parentElement?.className).toContain("overflow-x-auto");
  });
});
