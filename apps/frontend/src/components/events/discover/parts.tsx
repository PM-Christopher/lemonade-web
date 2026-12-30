import React, { useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { FallbackImage } from "@/components/global/FallbackImage";
import { images } from "@/lib/images";
import { routes } from "@/lib/routes";
import { formatDate, formatLongTime } from "@/lib/dateTimeFormatter";
import { type Collection, priceLabel } from "@/lib/event-discovery";
import type { EventInterface } from "@/interfaces/EventInterface";

/** A section with a bold title, a grey line under it and room for an action on the right. */
export function Block({
  title,
  hint,
  action,
  children,
}: {
  title: string;
  hint?: string;
  action?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <section className="mt-12">
      <div className="mb-4 flex items-end justify-between gap-3">
        <div>
          <h2 className="text-title-r font-sans font-semibold">{title}</h2>
          {hint && <p className="text-text-grey text-body-s mt-1">{hint}</p>}
        </div>
        {action}
      </div>
      {children}
    </section>
  );
}

/** Cards in a row that scrolls on phones and wraps on large screens. */
export function Row({ children }: { children: React.ReactNode }) {
  return (
    <div className="hide-scrollbar laptop:grid laptop:grid-cols-4 laptop:overflow-visible flex snap-x gap-4 overflow-x-auto pb-1">
      {children}
    </div>
  );
}

/** A tall poster card: picture, name, date and place, and the price. */
export function PosterCard({
  event,
  badge,
  className = "",
}: {
  event: EventInterface;
  badge?: string;
  className?: string;
}) {
  return (
    <Link
      href={routes.EVENT_DETAIL(event.id)}
      className={`group block w-44 shrink-0 snap-start ${className} laptop:w-auto`}
    >
      <div className="relative aspect-[4/5] w-full overflow-hidden rounded-2xl bg-white shadow-sm">
        <FallbackImage
          src={event.event_image}
          fallbackSrc={images.DEFAULT_EVENT}
          alt=""
          fill
          sizes="(min-width: 1024px) 25vw, 176px"
          className="object-cover transition-transform duration-300 group-hover:scale-105"
        />
        {badge && (
          <span className="bg-gradient-green text-meta absolute top-2 left-2 rounded-full px-2.5 py-1 font-semibold text-white">
            {badge}
          </span>
        )}
      </div>
      <p className="text-body-s mt-3 truncate font-sans font-semibold">{event.event_name}</p>
      <p className="text-text-grey text-meta mt-1 truncate">
        {formatDate(event.start_date)} · {event.location}
      </p>
      <p className="text-light-green text-body-s mt-1 font-semibold">{priceLabel(event)}</p>
    </Link>
  );
}

/** A wide card for the weekend row: picture on top with the start time on it. */
export function WideCard({ event, badge }: { event: EventInterface; badge?: string }) {
  return (
    <Link
      href={routes.EVENT_DETAIL(event.id)}
      className="group tablet:w-[45%] laptop:w-auto block w-[85%] shrink-0 snap-start"
    >
      <div className="relative aspect-video w-full overflow-hidden rounded-2xl bg-white shadow-sm">
        <FallbackImage
          src={event.event_image}
          fallbackSrc={images.DEFAULT_EVENT}
          alt=""
          fill
          sizes="(min-width: 1024px) 33vw, 85vw"
          className="object-cover transition-transform duration-300 group-hover:scale-105"
        />
        {badge && (
          <span className="bg-gradient-green text-meta absolute top-3 left-3 rounded-full px-3 py-1 font-semibold text-white">
            {badge}
          </span>
        )}
        <span className="text-meta absolute right-3 bottom-3 rounded-full bg-black/60 px-3 py-1 font-semibold text-white">
          {formatLongTime(event.start_date)}
        </span>
      </div>
      <p className="text-body-l mt-3 truncate font-sans font-semibold">{event.event_name}</p>
      <p className="text-text-grey text-body-s mt-1 truncate">{event.location}</p>
      <p className="text-light-green text-body-s mt-1 font-semibold">{priceLabel(event)}</p>
    </Link>
  );
}

/** "Tonight", "Tomorrow", or the weekday, for the badge on a weekend card. */
export function dayBadge(event: EventInterface, now = new Date()): string {
  const start = new Date(event.start_date);
  const day = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
  const diff = Math.round((day(start) - day(now)) / 86_400_000);
  if (diff === 0) return "Tonight";
  if (diff === 1) return "Tomorrow";
  return start.toLocaleDateString("en-NG", { weekday: "long" });
}

/** A "made for you" tile with a random picture from the events inside it. */
export function MixTile({ collection }: { collection: Collection }) {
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
