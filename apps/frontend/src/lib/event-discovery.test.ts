import { describe, expect, it } from "vitest";
import type { EventInterface } from "@/interfaces/EventInterface";
import {
  allEvents,
  buildCollections,
  categoriesFrom,
  collectionBySlug,
  hostsFrom,
  priceLabel,
  searchEvents,
  slugify,
} from "./event-discovery";

const make = (id: number, extra: Partial<EventInterface> = {}): EventInterface =>
  ({
    id,
    event_name: `Event ${id}`,
    category: "Music",
    location: "Lagos",
    start_date: `2027-01-0${id}T10:00:00Z`,
    minimum_price: 0,
    created_by: { name: "Host A" },
    ...extra,
  }) as EventInterface;

const data = {
  trending: [make(1, { minimum_price: 500000 }), make(2)],
  this_week: [make(2), make(3, { category: "Tech" })],
  upcoming: [make(4, { created_by: { name: "Host B" } })],
};

describe("event discovery", () => {
  it("lists each event once", () => {
    expect(allEvents(data).map((e) => e.id)).toEqual([1, 2, 3, 4]);
  });

  it("labels the price", () => {
    expect(priceLabel(make(1))).toBe("Free");
    expect(priceLabel(make(1, { minimum_price: 500000 }))).toBe("From ₦5,000");
  });

  it("groups categories and hosts, biggest first", () => {
    expect(categoriesFrom(allEvents(data)).map((c) => [c.slug, c.events.length])).toEqual([
      ["music", 3],
      ["tech", 1],
    ]);
    expect(hostsFrom(allEvents(data))[0]).toEqual({ name: "Host A", slug: "host-a", events: 3 });
    expect(collectionBySlug(data, "host-host-a")?.events).toHaveLength(3);
  });

  it("builds mixes and per-category collections, leaving out empty ones", () => {
    const slugs = buildCollections(data).map((c) => c.slug);
    expect(slugs).toEqual(
      expect.arrayContaining(["weekend-mix", "trending", "free-entry", "category-music"]),
    );
    expect(buildCollections({}).length).toBe(0);
    expect(collectionBySlug(data, "weekend-mix")?.events.map((e) => e.id)).toEqual([2, 3]);
  });

  it("searches name, category, place and host", () => {
    expect(searchEvents(allEvents(data), "tech").map((e) => e.id)).toEqual([3]);
    expect(searchEvents(allEvents(data), "host b").map((e) => e.id)).toEqual([4]);
    expect(searchEvents(allEvents(data), "  ")).toHaveLength(4);
  });

  it("makes slugs", () => {
    expect(slugify("Culture & Art")).toBe("culture-art");
  });
});
