import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { SponsoredTribes } from "./SponsoredTribes";

let featured: {
  id: string;
  slug: string;
  name: string;
  image: string | null;
  monetized: boolean;
}[];
let promoted: {
  campaign_id: string;
  type: string;
  id: string;
  title: string;
  image: string | null;
  slug: string | null;
}[];

vi.mock("@/features/dashboard/queries", () => ({
  useFeaturedTribesQuery: () => ({ data: { tribes: featured } }),
}));
vi.mock("@/features/campaigns/queries", () => ({
  usePromotedItemsQuery: () => ({ data: { items: promoted } }),
}));
vi.mock("@/components/home/StoryCircle", () => ({
  StoryCircle: ({ name, href }: { name: string; href: string }) => <a href={href}>{name}</a>,
}));

describe("SponsoredTribes", () => {
  it("shows paid tribes once each, promoted ones first, and leaves out events and businesses", () => {
    featured = [
      { id: "1", slug: "chess", name: "Chess Club", image: null, monetized: false },
      { id: "2", slug: "runners", name: "Runners", image: null, monetized: true },
    ];
    promoted = [
      {
        campaign_id: "c1",
        type: "tribe",
        id: "t9",
        title: "Chess Club",
        image: null,
        slug: "chess",
      },
      {
        campaign_id: "c2",
        type: "event",
        id: "e1",
        title: "Launch night",
        image: null,
        slug: null,
      },
      {
        campaign_id: "c3",
        type: "business",
        id: "b1",
        title: "Corner Shop",
        image: null,
        slug: null,
      },
    ];
    render(<SponsoredTribes />);

    expect(screen.getByRole("region", { name: "Sponsored" })).toBeInTheDocument();
    expect(screen.getAllByRole("link").map((link) => link.textContent)).toEqual([
      "Chess Club",
      "Runners",
    ]);
  });

  it("is hidden when no tribe is sponsored", () => {
    featured = [];
    promoted = [
      { campaign_id: "c2", type: "event", id: "e1", title: "Launch", image: null, slug: null },
    ];
    const { container } = render(<SponsoredTribes />);

    expect(container).toBeEmptyDOMElement();
  });
});
