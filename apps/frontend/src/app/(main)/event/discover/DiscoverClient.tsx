"use client";
import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, Search } from "lucide-react";
import { Button, Input } from "@lemonade/ui";
import MainLayout from "@/components/layouts/MainLayout";
import { FallbackImage } from "@/components/global/FallbackImage";
import { NotifyMeButton } from "@/components/events/discover/NotifyMeButton";
import { Block, PosterCard, Row, WideCard, dayBadge } from "@/components/events/discover/parts";
import { useEventsQuery } from "@/features/events/queries";
import { images } from "@/lib/images";
import { routes } from "@/lib/routes";
import { formatDate } from "@/lib/dateTimeFormatter";
import { fieldClass, selectClass } from "@/lib/ui-classes";
import {
  type Collection,
  allEvents,
  buildCollections,
  categoriesFrom,
  hostsFrom,
  placeOf,
  placesFrom,
  priceLabel,
  searchEvents,
} from "@/lib/event-discovery";

/** A "made for you" tile with a random picture from the events inside it. */
function MixTile({ collection }: { collection: Collection }) {
  const [image] = useState(() => {
    const pictures = collection.events.map((event) => event.event_image).filter(Boolean);
    return pictures[Math.floor(Math.random() * pictures.length)];
  });

  return (
    <Link
      href={routes.EVENT_COLLECTION(collection.slug)}
      className="group relative flex min-h-40 flex-col justify-end overflow-hidden rounded-2xl bg-gray-800 p-4 text-white shadow-sm"
    >
      <FallbackImage
        src={image}
        fallbackSrc={images.DEFAULT_EVENT}
        alt=""
        fill
        sizes="(min-width: 1024px) 25vw, 50vw"
        className="object-cover transition-transform duration-300 group-hover:scale-105"
      />
      <span className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-black/10" />
      <span className="relative">
        <span className="text-body-l block font-sans leading-tight font-semibold">
          {collection.title}
        </span>
        <span className="text-meta mt-1 line-clamp-2 block opacity-90">{collection.blurb}</span>
        <span className="text-meta mt-2 flex items-center gap-1 font-semibold">
          Open mix <ArrowRight className="h-3 w-3" />
        </span>
      </span>
    </Link>
  );
}

const initials = (name: string) =>
  name
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");

export default function DiscoverClient() {
  const { data, isLoading } = useEventsQuery();
  const events = useMemo(() => allEvents(data), [data]);
  const collections = useMemo(() => buildCollections(data), [data]);
  const categories = useMemo(() => categoriesFrom(events), [events]);
  const hosts = useMemo(() => hostsFrom(events).slice(0, 8), [events]);
  const places = useMemo(() => placesFrom(events), [events]);

  const [term, setTerm] = useState("");
  const [place, setPlace] = useState("");
  const [slide, setSlide] = useState(0);

  const trending = data?.trending ?? [];
  const featured = (trending.length ? trending : events).slice(0, 3);
  const topTen = [...trending, ...events.filter((e) => !trending.some((t) => t.id === e.id))].slice(
    0,
    10,
  );
  const weekend = (data?.this_week ?? []).slice(0, 3);
  const nearby = events.filter((event) => !place || placeOf(event) === place).slice(0, 4);
  const comingUp = [...(data?.upcoming ?? [])].sort(
    (a, b) => new Date(a.start_date).getTime() - new Date(b.start_date).getTime(),
  )[0];
  const results = searchEvents(events, term);
  const chips = [...categories.slice(0, 4).map((c) => c.name), "Free"];

  // The hero turns over by itself every few seconds.
  useEffect(() => {
    if (featured.length < 2) return;
    const timer = setInterval(() => setSlide((n) => (n + 1) % featured.length), 6000);
    return () => clearInterval(timer);
  }, [featured.length]);

  const hero = featured[slide % Math.max(featured.length, 1)];

  return (
    <MainLayout>
      <div className="laptop:px-16 mx-auto max-w-7xl px-4 pt-6 pb-16">
        {isLoading ? (
          <p className="text-text-grey text-body-s py-20 text-center">Loading events…</p>
        ) : events.length === 0 ? (
          <div className="rounded-2xl bg-white py-20 text-center">
            <p className="text-body-l font-semibold">No events yet</p>
            <p className="text-text-grey text-body-s mt-1">Check back soon for new events.</p>
          </div>
        ) : (
          <>
            {hero && (
              <section className="bg-light-green-10 laptop:flex-row laptop:items-center laptop:p-10 flex flex-col-reverse gap-6 rounded-3xl p-5">
                <div className="min-w-0 flex-1">
                  <p className="text-light-green text-meta font-semibold tracking-widest uppercase">
                    Featured event
                  </p>
                  <h1 className="laptop:text-4xl mt-2 font-sans text-3xl leading-tight font-semibold">
                    {hero.event_name}
                  </h1>
                  <p className="text-text-grey text-body-l mt-2">
                    {formatDate(hero.start_date)} · {hero.location}
                  </p>
                  <span className="text-body-s mt-4 inline-block rounded-full bg-white px-4 py-2 font-semibold">
                    {priceLabel(hero)}
                  </span>
                  <div className="mt-6">
                    <Button asChild variant="brand" size="xl" className="px-8">
                      <Link href={routes.EVENT_DETAIL(hero.id)}>Get tickets</Link>
                    </Button>
                  </div>
                  {featured.length > 1 && (
                    <div className="mt-6 flex gap-2" role="tablist" aria-label="Featured events">
                      {featured.map((event, index) => (
                        <button
                          key={event.id}
                          type="button"
                          role="tab"
                          aria-selected={index === slide % featured.length}
                          aria-label={`Show ${event.event_name}`}
                          onClick={() => setSlide(index)}
                          className={`h-2 cursor-pointer rounded-full transition-all ${
                            index === slide % featured.length
                              ? "bg-gradient-green w-8"
                              : "w-2 bg-gray-300"
                          }`}
                        />
                      ))}
                    </div>
                  )}
                </div>
                <Link
                  href={routes.EVENT_DETAIL(hero.id)}
                  className="relative mx-auto aspect-[4/5] w-full max-w-72 shrink-0 overflow-hidden rounded-2xl bg-white shadow-md"
                >
                  <FallbackImage
                    src={hero.event_image}
                    fallbackSrc={images.DEFAULT_EVENT}
                    alt={hero.event_name}
                    fill
                    priority
                    sizes="288px"
                    className="object-cover"
                  />
                </Link>
              </section>
            )}

            <div className="mx-auto mt-8 max-w-2xl">
              <div className="relative">
                <Search
                  className="text-text-grey pointer-events-none absolute top-1/2 left-4 h-5 w-5 -translate-y-1/2"
                  aria-hidden
                />
                <Input
                  aria-label="Search events, hosts or places"
                  value={term}
                  onChange={(e) => setTerm(e.target.value)}
                  className={`${fieldClass} w-full bg-white`}
                  style={{
                    paddingLeft: "2.75rem",
                    backgroundColor: "#ffffff",
                    boxShadow: "0 1px 4px rgba(0,0,0,0.12)",
                  }}
                />
              </div>
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <span className="text-text-grey text-meta">Trending searches</span>
                {chips.map((chip) => (
                  <button
                    key={chip}
                    type="button"
                    onClick={() => setTerm(chip === "Free" ? "" : chip)}
                    className="text-body-s cursor-pointer rounded-full bg-white px-3 py-1 font-medium shadow-sm"
                  >
                    {chip}
                  </button>
                ))}
              </div>
            </div>

            {term.trim() ? (
              <Block title="Search results" hint={`${results.length} found`}>
                {results.length > 0 ? (
                  <Row>
                    {results.map((event) => (
                      <PosterCard key={event.id} event={event} />
                    ))}
                  </Row>
                ) : (
                  <p className="text-text-grey text-body-s">No events match that search.</p>
                )}
              </Block>
            ) : (
              <>
                <Block title="The Lemonade Top 10" hint="The most hyped events right now.">
                  <div className="hide-scrollbar flex gap-2 overflow-x-auto pb-2">
                    {topTen.map((event, index) => (
                      <div key={event.id} className="flex shrink-0 items-start gap-1">
                        <span
                          aria-hidden
                          className="mt-8 font-sans text-7xl leading-none font-black text-transparent select-none"
                          style={{ WebkitTextStroke: "2px #405E00" }}
                        >
                          {index + 1}
                        </span>
                        <PosterCard event={event} className="!w-40" />
                      </div>
                    ))}
                  </div>
                </Block>

                {weekend.length > 0 && (
                  <Block
                    title="This weekend"
                    hint="Plans are forming. Don't be the one left at home."
                  >
                    <div className="hide-scrollbar laptop:grid laptop:grid-cols-3 laptop:overflow-visible flex snap-x gap-4 overflow-x-auto">
                      {weekend.map((event) => (
                        <WideCard key={event.id} event={event} badge={dayBadge(event)} />
                      ))}
                    </div>
                  </Block>
                )}

                <Block
                  title="Around you"
                  hint="Discover events in your backyard."
                  action={
                    places.length > 0 && (
                      <select
                        aria-label="Choose a place"
                        value={place}
                        onChange={(e) => setPlace(e.target.value)}
                        className={`${selectClass} w-auto max-w-48`}
                      >
                        <option value="">Everywhere</option>
                        {places.map((name) => (
                          <option key={name} value={name}>
                            {name}
                          </option>
                        ))}
                      </select>
                    )
                  }
                >
                  {nearby.length > 0 ? (
                    <Row>
                      {nearby.map((event) => (
                        <PosterCard key={event.id} event={event} badge={placeOf(event)} />
                      ))}
                    </Row>
                  ) : (
                    <p className="text-text-grey text-body-s">Nothing here yet.</p>
                  )}
                </Block>

                {collections.length > 0 && (
                  <Block title="Curated collections" hint="Handpicked events for every vibe.">
                    <div className="hide-scrollbar laptop:grid laptop:grid-cols-3 laptop:overflow-visible flex snap-x gap-4 overflow-x-auto">
                      {collections.slice(0, 3).map((collection) => (
                        <Link
                          key={collection.slug}
                          href={routes.EVENT_COLLECTION(collection.slug)}
                          className="group bg-gradient-green laptop:w-auto relative block h-56 w-[85%] shrink-0 snap-start overflow-hidden rounded-3xl p-5 text-white"
                        >
                          {collection.events[0]?.event_image && (
                            <FallbackImage
                              src={collection.events[0].event_image}
                              fallbackSrc={images.DEFAULT_EVENT}
                              alt=""
                              fill
                              sizes="(min-width: 1024px) 33vw, 85vw"
                              className="object-cover opacity-30 transition-transform duration-300 group-hover:scale-105"
                            />
                          )}
                          <div className="relative flex h-full flex-col justify-between">
                            <span className="text-meta font-semibold tracking-widest uppercase">
                              The Lemonade Network
                            </span>
                            <div>
                              <p className="text-title-r font-sans leading-tight font-semibold">
                                {collection.title}
                              </p>
                              <p className="text-body-s mt-1">
                                {collection.events.length}{" "}
                                {collection.events.length === 1 ? "event" : "events"}
                              </p>
                            </div>
                          </div>
                        </Link>
                      ))}
                    </div>
                  </Block>
                )}

                {trending.length > 0 && (
                  <Block title="Trending now" hint="What everyone is showing up for right now.">
                    <Row>
                      {trending.slice(0, 4).map((event, index) => (
                        <PosterCard
                          key={event.id}
                          event={event}
                          badge={index === 0 ? "Trending" : undefined}
                        />
                      ))}
                    </Row>
                  </Block>
                )}

                <Block title="Made for you" hint="Mixes to match your mood.">
                  <div className="laptop:grid-cols-4 grid grid-cols-2 gap-3">
                    {collections
                      .filter((c) => !c.slug.startsWith("category-"))
                      .slice(0, 4)
                      .map((collection) => (
                        <MixTile key={collection.slug} collection={collection} />
                      ))}
                  </div>
                </Block>

                {categories.length > 0 && (
                  <Block
                    title="Explore by category"
                    hint="Dive into the scenes that move the city."
                  >
                    <div className="laptop:grid-cols-4 grid auto-rows-[9rem] grid-cols-2 gap-3">
                      {categories.slice(0, 5).map((group, index) => (
                        <Link
                          key={group.slug}
                          href={routes.EVENT_COLLECTION(`category-${group.slug}`)}
                          className={`group relative overflow-hidden rounded-2xl bg-gray-800 ${
                            index === 0 ? "laptop:col-span-2 laptop:row-span-2" : ""
                          }`}
                        >
                          <FallbackImage
                            src={group.events[0]?.event_image}
                            fallbackSrc={images.DEFAULT_EVENT}
                            alt=""
                            fill
                            sizes="(min-width: 1024px) 25vw, 50vw"
                            className="object-cover opacity-70 transition-transform duration-300 group-hover:scale-105"
                          />
                          <span className="text-body-l absolute inset-0 flex items-center justify-center px-2 text-center font-sans font-semibold tracking-widest text-white uppercase">
                            {group.name}
                          </span>
                        </Link>
                      ))}
                    </div>
                  </Block>
                )}

                {hosts.length > 0 && (
                  <Block title="Creators & hosts" hint="Follow the minds behind the magic.">
                    <div className="hide-scrollbar flex gap-6 overflow-x-auto pb-1">
                      {hosts.map((host) => (
                        <Link
                          key={host.name}
                          href={routes.EVENT_COLLECTION(`host-${host.slug}`)}
                          className="w-24 shrink-0 text-center transition-opacity hover:opacity-80"
                        >
                          <div className="bg-gradient-green mx-auto flex h-16 w-16 items-center justify-center rounded-full text-lg font-semibold text-white">
                            {initials(host.name)}
                          </div>
                          <p className="text-body-s mt-2 truncate font-semibold">{host.name}</p>
                          <p className="text-text-grey text-meta">
                            {host.events} {host.events === 1 ? "event" : "events"}
                          </p>
                        </Link>
                      ))}
                    </div>
                  </Block>
                )}

                {comingUp && (
                  <Block title="Coming up" hint="Set a date. These will sell out.">
                    <div className="laptop:flex-row laptop:items-center flex flex-col gap-6 rounded-3xl bg-white p-5 shadow-sm">
                      <Link
                        href={routes.EVENT_DETAIL(comingUp.id)}
                        className="laptop:w-96 laptop:shrink-0 relative aspect-video w-full overflow-hidden rounded-2xl bg-gray-100"
                      >
                        <FallbackImage
                          src={comingUp.event_image}
                          fallbackSrc={images.DEFAULT_EVENT}
                          alt={comingUp.event_name}
                          fill
                          sizes="(min-width: 1024px) 384px, 100vw"
                          className="object-cover"
                        />
                      </Link>
                      <div className="min-w-0">
                        <p className="text-light-green text-meta font-semibold tracking-widest uppercase">
                          Highly anticipated
                        </p>
                        <h3 className="text-title-r mt-1 font-sans font-semibold">
                          {comingUp.event_name}
                        </h3>
                        <p className="text-body-s mt-2 font-semibold">
                          {formatDate(comingUp.start_date)}
                        </p>
                        <p className="text-text-grey text-body-s">{comingUp.location}</p>
                        <div className="mt-4 flex flex-wrap gap-3">
                          <Button asChild variant="brand" size="xl" className="px-8">
                            <Link href={routes.EVENT_DETAIL(comingUp.id)}>View event</Link>
                          </Button>
                          <NotifyMeButton eventId={comingUp.id} />
                        </div>
                      </div>
                    </div>
                  </Block>
                )}
              </>
            )}
          </>
        )}
      </div>
    </MainLayout>
  );
}
