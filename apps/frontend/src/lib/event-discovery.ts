import type { EventInterface } from "@/interfaces/EventInterface";
import type { EventsListResponse } from "@/features/events/api";
import { formatMinorNaira } from "@/lib/formatNumber";

export type EventsData = Partial<EventsListResponse> | undefined;

export interface Collection {
  slug: string;
  title: string;
  blurb: string;
  events: EventInterface[];
}

export const slugify = (value: string): string =>
  value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

/** Every event once, whichever list it came in. */
export function allEvents(data: EventsData): EventInterface[] {
  const seen = new Set<string>();
  return [...(data?.trending ?? []), ...(data?.this_week ?? []), ...(data?.upcoming ?? [])].filter(
    (event) => {
      const key = String(event.id);
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    },
  );
}

const time = (event: EventInterface) => new Date(event.start_date).getTime();

/** "Free" or "From ₦5,000". */
export function priceLabel(event: EventInterface): string {
  return event.minimum_price > 0 ? `From ${formatMinorNaira(event.minimum_price)}` : "Free";
}

/** The area an event is in, used for the "around you" picker. */
export const placeOf = (event: EventInterface): string =>
  (event.state || event.location || "").trim();

export function placesFrom(events: EventInterface[]): string[] {
  return [...new Set(events.map(placeOf).filter(Boolean))].sort();
}

export interface CategoryGroup {
  name: string;
  slug: string;
  events: EventInterface[];
}

/** Categories with their events, biggest first. */
export function categoriesFrom(events: EventInterface[]): CategoryGroup[] {
  const groups = new Map<string, CategoryGroup>();
  for (const event of events) {
    const name = event.category?.trim();
    if (!name) continue;
    const slug = slugify(name);
    const group = groups.get(slug) ?? { name, slug, events: [] };
    group.events.push(event);
    groups.set(slug, group);
  }
  return [...groups.values()].sort((a, b) => b.events.length - a.events.length);
}

/** The organiser's name. The API sends a string or a small user object. */
export function hostName(event: EventInterface): string {
  const raw: unknown = event.created_by?.name;
  if (typeof raw === "string") return raw.trim();
  if (raw && typeof raw === "object") {
    const user = raw as Record<string, unknown>;
    const name = user.fullname ?? user.name ?? user.username;
    return typeof name === "string" ? name.trim() : "";
  }
  return "";
}

export interface Host {
  name: string;
  slug: string;
  events: number;
}

/** Organisers ranked by how many events they have up. */
export function hostsFrom(events: EventInterface[]): Host[] {
  const counts = new Map<string, number>();
  for (const event of events) {
    const name = hostName(event);
    if (name) counts.set(name, (counts.get(name) ?? 0) + 1);
  }
  return [...counts.entries()]
    .map(([name, count]) => ({ name, slug: slugify(name), events: count }))
    .sort((a, b) => b.events - a.events);
}

/** The ready-made mixes, then one "best of" mix per category. */
export function buildCollections(data: EventsData): Collection[] {
  const events = allEvents(data);
  const mixes: Collection[] = [
    {
      slug: "weekend-mix",
      title: "Your Weekend Mix",
      blurb: "What is on this week, in the order it starts.",
      events: [...(data?.this_week ?? [])].sort((a, b) => time(a) - time(b)),
    },
    {
      slug: "trending",
      title: "Trending Now",
      blurb: "The events everyone is showing up for right now.",
      events: data?.trending ?? [],
    },
    {
      slug: "free-entry",
      title: "Free Entry",
      blurb: "Great plans that cost nothing to get into.",
      events: events.filter((event) => !(event.minimum_price > 0)),
    },
    {
      slug: "coming-up",
      title: "Coming Up",
      blurb: "Everything on the calendar, soonest first.",
      events: [...(data?.upcoming ?? [])].sort((a, b) => time(a) - time(b)),
    },
  ];
  const byCategory = categoriesFrom(events).map<Collection>((group) => ({
    slug: `category-${group.slug}`,
    title: `Best of ${group.name}`,
    blurb: `Hand-picked ${group.name.toLowerCase()} events.`,
    events: group.events,
  }));
  return [...mixes, ...byCategory].filter((collection) => collection.events.length > 0);
}

/** A mix by slug, including one page per host (`host-<slug>`). */
export function collectionBySlug(data: EventsData, slug: string): Collection | undefined {
  const mix = buildCollections(data).find((collection) => collection.slug === slug);
  if (mix || !slug.startsWith("host-")) return mix;
  const events = allEvents(data).filter((event) => `host-${slugify(hostName(event))}` === slug);
  if (events.length === 0) return undefined;
  const name = hostName(events[0]);
  return { slug, title: `Events by ${name}`, blurb: `Everything ${name} is hosting.`, events };
}

/** Events matching a search across name, category, place and host. */
export function searchEvents(events: EventInterface[], term: string): EventInterface[] {
  const needle = term.trim().toLowerCase();
  if (!needle) return events;
  return events.filter((event) =>
    [event.event_name, event.category, event.location, event.state, hostName(event)]
      .filter(Boolean)
      .some((field) => String(field).toLowerCase().includes(needle)),
  );
}
