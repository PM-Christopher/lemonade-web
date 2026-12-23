"use client";
import React from "react";
import Link from "next/link";
import { FeaturedTribes } from "@/components/home/FeaturedTribes";
import {
  useDashboardBusinessesQuery,
  useDashboardEventsQuery,
  useNetworkQuery,
} from "@/features/dashboard/queries";
import { FallbackImage } from "@/components/global/FallbackImage";
import { images } from "@/lib/images";
import { routes } from "@/lib/routes";
import { formatDate } from "@/lib/dateTimeFormatter";

interface Row {
  id: string | number;
  title: string;
  note: string;
  href: string;
  image?: string | null;
  fallback: string;
}

function Block({ title, href, rows }: { title: string; href: string; rows: Row[] }) {
  if (rows.length === 0) return null;

  return (
    <section aria-label={title} className="min-w-0">
      <div className="flex items-center justify-between gap-2">
        <p className="text-body-s font-semibold">{title}</p>
        <Link href={href} className="text-light-green text-meta font-semibold">
          See all
        </Link>
      </div>
      <ul className="mt-1">
        {rows.map((row) => (
          <li key={row.id}>
            <Link
              href={row.href}
              className="hover:bg-light_grey flex items-center gap-3 rounded-xl px-2 py-2"
            >
              <FallbackImage
                src={row.image}
                fallbackSrc={row.fallback}
                alt=""
                width={40}
                height={40}
                className="h-10 w-10 shrink-0 rounded-lg object-cover"
              />
              <span className="min-w-0">
                <span className="text-body-s block truncate font-semibold">{row.title}</span>
                <span className="text-meta text-text-grey block truncate">{row.note}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** What sits beside the tribe list: featured tribes, events and businesses, and the reader's network. */
export function TribeSidePanel() {
  const events = useDashboardEventsQuery().data?.events ?? [];
  const businesses = useDashboardBusinessesQuery().data?.businesses ?? [];
  const network = useNetworkQuery().data;

  return (
    <div className="flex flex-col gap-5">
      <FeaturedTribes />
      <Block
        title="From people you follow"
        href={routes.EVENT}
        rows={(network?.events ?? []).slice(0, 3).map((event) => ({
          id: `n-e-${event.id}`,
          title: event.event_name,
          note: `${formatDate(event.start_date)}${event.location ? `, ${event.location}` : ""}`,
          href: routes.EVENT_DETAIL(event.id),
          image: event.event_image,
          fallback: images.DEFAULT_EVENT,
        }))}
      />
      <Block
        title="Businesses from your network"
        href={routes.BUSINESS}
        rows={(network?.businesses ?? []).slice(0, 3).map((business) => ({
          id: `n-b-${business.id}`,
          title: business.name,
          note: [business.city, business.categories?.[0]].filter(Boolean).join(", "),
          href: routes.BUSINESS_DETAIL(business.id),
          image: business.image,
          fallback: images.BUSINESS_1,
        }))}
      />
      <Block
        title="Featured events"
        href={routes.EVENT}
        rows={events.slice(0, 4).map((event) => ({
          id: `e-${event.id}`,
          title: event.event_name,
          note: `${formatDate(event.start_date)}${event.location ? `, ${event.location}` : ""}`,
          href: routes.EVENT_DETAIL(event.id),
          image: event.event_image,
          fallback: images.DEFAULT_EVENT,
        }))}
      />
      <Block
        title="Featured businesses"
        href={routes.BUSINESS}
        rows={businesses.slice(0, 4).map((business) => ({
          id: `b-${business.id}`,
          title: business.name,
          note: [business.city, business.categories?.[0]].filter(Boolean).join(", "),
          href: routes.BUSINESS_DETAIL(business.id),
          image: business.image,
          fallback: images.BUSINESS_1,
        }))}
      />
    </div>
  );
}
