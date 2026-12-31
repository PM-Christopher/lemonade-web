"use client";
import React from "react";
import Carousel from "@/components/global/ImageSlider";
import EventCard from "@/components/events/EventCard";
import { EventInterface } from "@/interfaces/EventInterface";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { EventsSkeleton, TrendingEventsSkeleton } from "@/components/Skeletons";
import { useEventsQuery } from "@/features/events/queries";
import { routes } from "@/lib/routes";
import { FallbackImage } from "@/components/global/FallbackImage";
import { images } from "@/lib/images";
import { formatDate } from "@/lib/dateTimeFormatter";
import { formatMinorNaira } from "@/lib/formatNumber";

type EventsInterface = {
  results: EventInterface[];
  searchTerm: string;
  searchLoading?: boolean;
  filtered: boolean;
  filteredEvents: EventInterface[];
  filteredLoading: boolean;
  onClearFilter?: () => void;
};

// One scrolling row on small screens, three columns on large ones.
function EventList({ events }: { events: EventInterface[] }) {
  return (
    <div className="scrollbar-hide laptop:grid laptop:grid-cols-3 laptop:gap-2 laptop:overflow-visible flex gap-2 overflow-x-auto py-2 xl:grid-cols-[repeat(auto-fill,minmax(220px,1fr))]">
      {events.map((event) => (
        <Link href={routes.EVENT_DETAIL(event.id)} key={event.id} className="shrink-0">
          <EventCard event={event} />
        </Link>
      ))}
    </div>
  );
}

function EmptyState({ title, hint }: { title: string; hint: string }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-lg bg-gray-50 py-10 text-center">
      <p className="font-medium text-gray-600">{title}</p>
      <p className="mt-1 text-sm text-gray-400">{hint}</p>
    </div>
  );
}

function Section({
  title,
  action,
  children,
}: {
  title: string;
  action?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <section className="mb-8">
      <div className="mb-2 flex items-center justify-between gap-3">
        <p className="text-title-r font-sans font-semibold">{title}</p>
        {action}
      </div>
      {children}
    </section>
  );
}

const EventsSectionView: React.FC<EventsInterface> = ({
  results,
  searchTerm,
  searchLoading = false,
  filtered,
  filteredEvents,
  filteredLoading,
  onClearFilter,
}) => {
  const {
    data: eventsData,
    isLoading: eventsLoading,
    hasNextPage,
    isFetchingNextPage,
    fetchNextPage,
  } = useEventsQuery();
  const events = eventsData ?? { trending: [], this_week: [], upcoming: [] };
  const isBrowsing = !searchTerm && !filtered;

  return (
    <div className="flex items-start justify-center gap-4">
      <section className="mt-2 flex min-w-0 flex-col items-center">
        {isBrowsing &&
          (eventsLoading ? (
            <div className="laptop:w-252 laptop:bg-light-green-50 flex w-full justify-center rounded-xl bg-none p-4">
              <TrendingEventsSkeleton />
            </div>
          ) : (
            events.trending.length > 0 && (
              <div className="laptop:w-252 laptop:bg-light-green-50 flex w-full justify-center rounded-xl bg-none p-4">
                <Carousel events={events.trending} showDots={true} showArrows={false} />
              </div>
            )
          ))}

        {isBrowsing && (
          <Link
            href={routes.EVENT_DISCOVER}
            className="bg-gradient-green laptop:w-252 laptop:flex-row laptop:items-center mx-4 mt-4 flex w-[calc(100%-2rem)] flex-col justify-between gap-3 rounded-2xl p-5 text-white shadow-sm transition-opacity hover:opacity-95"
          >
            <span>
              <span className="text-body-l block font-sans font-semibold">
                Discover collections and categories
              </span>
              <span className="text-body-s block">
                Top 10, weekend mixes, events near you and more, all in one place.
              </span>
            </span>
            <span className="text-body-s inline-flex w-fit shrink-0 items-center gap-2 rounded-xl bg-white px-5 py-2.5 font-semibold text-black">
              Start exploring <ArrowRight className="h-4 w-4" />
            </span>
          </Link>
        )}
        <div className="laptop:w-252 mt-6 w-full rounded-xl p-4">
          {searchTerm ? (
            <Section title="Search results">
              {searchLoading ? (
                <EventsSkeleton count={3} />
              ) : results.length > 0 ? (
                <EventList events={results} />
              ) : (
                <EmptyState title="No results found" hint="Search for another event." />
              )}
            </Section>
          ) : filtered ? (
            <Section
              title="Filtered events"
              action={
                onClearFilter && (
                  <button
                    type="button"
                    onClick={onClearFilter}
                    className="text-body-s text-light-green cursor-pointer font-semibold"
                  >
                    Clear filter
                  </button>
                )
              }
            >
              {filteredLoading ? (
                <EventsSkeleton count={3} />
              ) : filteredEvents.length > 0 ? (
                <EventList events={filteredEvents} />
              ) : (
                <EmptyState title="No events match your filter" hint="Try different options." />
              )}
            </Section>
          ) : eventsLoading ? (
            <EventsSkeleton count={6} />
          ) : (
            <>
              {events.this_week.length > 0 && (
                <Section title="This week">
                  <EventList events={events.this_week} />
                </Section>
              )}
              <Section title="All events">
                {events.upcoming.length > 0 ? (
                  <>
                    <EventList events={events.upcoming} />
                    {hasNextPage && (
                      <button
                        type="button"
                        onClick={() => void fetchNextPage()}
                        disabled={isFetchingNextPage}
                        className="text-light-green text-body-s mt-4 w-full cursor-pointer font-sans font-semibold disabled:opacity-60"
                      >
                        {isFetchingNextPage ? "Loading..." : "Show more events"}
                      </button>
                    )}
                  </>
                ) : (
                  <EmptyState title="No upcoming events" hint="Check back later for new events." />
                )}
              </Section>
            </>
          )}
        </div>
      </section>

      {events.trending.length > 0 && (
        <aside
          aria-label="Featured events"
          className="sticky top-24 mt-4 hidden max-h-[calc(100vh-7rem)] w-72 shrink-0 flex-col gap-2 rounded-xl bg-white p-3 xl:flex"
        >
          <p className="text-body-l font-sans font-semibold">Featured events</p>
          <ul className="flex min-h-0 flex-col overflow-y-auto">
            {events.trending.slice(0, 8).map((event) => (
              <li key={event.id}>
                <Link
                  href={routes.EVENT_DETAIL(event.id)}
                  className="hover:bg-light_grey flex items-center gap-3 rounded-xl p-2"
                >
                  <FallbackImage
                    src={event.event_image}
                    fallbackSrc={images.DEFAULT_EVENT}
                    alt=""
                    width={56}
                    height={56}
                    className="h-14 w-14 shrink-0 rounded-lg object-cover"
                  />
                  <span className="min-w-0">
                    <span className="text-body-s block truncate font-semibold">
                      {event.event_name}
                    </span>
                    <span className="text-meta text-text-grey block truncate">
                      {formatDate(event.start_date)}
                    </span>
                    <span className="text-meta text-light-green block font-semibold">
                      {event.minimum_price > 0
                        ? `From ${formatMinorNaira(event.minimum_price)}`
                        : "Free"}
                    </span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </aside>
      )}
    </div>
  );
};

export default EventsSectionView;
