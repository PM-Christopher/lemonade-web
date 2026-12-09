"use client";
import React from "react";
import Link from "next/link";
import { useSelector } from "react-redux";
import {
  Briefcase as BusinessIcon,
  CalendarPlus as EventIcon,
  MessageCircle as ConnectIcon,
  Users as TribeIcon,
} from "lucide-react";
import MainLayout from "@/components/layouts/MainLayout";
import { AutoRail } from "@/components/home/AutoRail";
import { HomeFeed } from "@/components/home/HomeFeed";
import { SponsoredTribes } from "@/components/home/SponsoredTribes";
import { SponsoredCard } from "@/components/home/SponsoredCard";
import TribeCard from "@/components/dashboard/TribeCard";
import { CreatePostButton } from "@/components/home/CreatePostButton";
import EventCard from "@/components/dashboard/EventCard";
import BusinessCard from "@/components/dashboard/BusinessCard";
import {
  useDashboardBusinessesQuery,
  useDashboardEventsQuery,
  useDashboardTribesQuery,
} from "@/features/dashboard/queries";
import { ConnectCard } from "@/components/home/ConnectCard";
import { usePromotedItemsQuery } from "@/features/campaigns/queries";
import { FallbackImage } from "@/components/global/FallbackImage";
import { images } from "@/lib/images";
import { formatName } from "@/lib/helper";
import { routes } from "@/lib/routes";
import type { RootState } from "@/redux/store";
import type { TribeInterface } from "@/interfaces/TribeInterface";
import type { EventInterface } from "@/interfaces/EventInterface";
import type { BusinessInterface } from "@/interfaces/BusinessInterface";

const QUICK_ACTIONS = [
  { label: "Create event", href: routes.EVENT_CREATE, Icon: EventIcon },
  { label: "Add business", href: routes.BUSINESS_ADD, Icon: BusinessIcon },
  { label: "Find tribes", href: routes.TRIBE, Icon: TribeIcon },
  { label: "Connect", href: routes.CONNECT, Icon: ConnectIcon },
] as const;

const SideList = ({
  title,
  fallback,
  items,
}: {
  title: string;
  fallback: string;
  items: { id: string | number; label: string; href: string; image?: string | null }[];
}) =>
  items.length === 0 ? null : (
    <section className="rounded-3xl bg-white p-3 shadow-sm ring-1 ring-black/5">
      <h2 className="text-body-s px-3 pt-1 pb-1 font-semibold">{title}</h2>
      <ul>
        {items.map((item) => (
          <li key={item.id}>
            <Link
              href={item.href}
              className="text-body-s hover:bg-light_grey flex items-center gap-3 rounded-xl px-3 py-2.5 font-semibold"
            >
              <FallbackImage
                src={item.image}
                fallbackSrc={fallback}
                alt=""
                width={36}
                height={36}
                className="h-9 w-9 shrink-0 rounded-lg object-cover"
              />
              <span className="truncate">{item.label}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );

const HomeClient = () => {
  const { isLoggedIn, user } = useSelector((state: RootState) => state.auth);
  const enabled = { enabled: isLoggedIn };
  const tribes: TribeInterface[] = useDashboardTribesQuery(enabled).data?.tribes ?? [];
  const events: EventInterface[] = useDashboardEventsQuery(enabled).data?.events ?? [];
  const businesses: BusinessInterface[] =
    useDashboardBusinessesQuery(enabled).data?.businesses ?? [];
  // Paid events and businesses lead their sliding rows, unless they are already in it.
  const promoted = usePromotedItemsQuery().data?.items ?? [];
  const promotedEvents = promoted.filter(
    (item) => item.type === "event" && !events.some((event) => String(event.id) === item.id),
  );
  const promotedBusinesses = promoted.filter(
    (item) => item.type === "business" && !businesses.some((b) => String(b.id) === item.id),
  );
  const firstName = user?.fullname ? formatName(user.fullname)?.[0] : "";

  const connectCard = <ConnectCard key="connect" enabled={isLoggedIn} />;

  const rails = [
    tribes.length > 0 && (
      <AutoRail key="tribes" title="Discover tribes" href={routes.TRIBE}>
        {tribes.map((tribe) => (
          <div key={tribe.id} className="w-[75vw] max-w-72 shrink-0">
            <TribeCard tribe={tribe} />
          </div>
        ))}
      </AutoRail>
    ),
    (events.length > 0 || promotedEvents.length > 0) && (
      <AutoRail key="events" title="Featured events" href={routes.EVENT}>
        {promotedEvents.map((item) => (
          <SponsoredCard key={item.campaign_id} item={item} href={routes.EVENT_DETAIL(item.id)} />
        ))}
        {events.map((event) => (
          <Link
            key={event.id}
            href={routes.EVENT_DETAIL(event.id)}
            className="w-[65vw] max-w-60 shrink-0"
          >
            <EventCard event={event} />
          </Link>
        ))}
      </AutoRail>
    ),
    (businesses.length > 0 || promotedBusinesses.length > 0) && (
      <AutoRail key="businesses" title="Featured businesses" href={routes.BUSINESS}>
        {promotedBusinesses.map((item) => (
          <SponsoredCard
            key={item.campaign_id}
            item={item}
            href={routes.BUSINESS_DETAIL(item.id)}
          />
        ))}
        {businesses.map((business) => (
          <Link
            key={business.id}
            href={routes.BUSINESS_DETAIL(business.id)}
            className="w-[75vw] max-w-72 shrink-0"
          >
            <BusinessCard business={business} />
          </Link>
        ))}
      </AutoRail>
    ),
    connectCard,
  ].filter(Boolean) as React.ReactNode[];

  return (
    <MainLayout>
      <div className="phone:px-10 laptop:grid-cols-[240px_minmax(0,640px)_260px] laptop:px-6 mx-auto grid w-full max-w-320 grid-cols-1 items-start justify-center gap-5 px-4 pt-4 pb-24">
        <aside className="laptop:flex sticky top-24 hidden flex-col gap-4">
          <nav
            aria-label="Quick actions"
            className="rounded-3xl bg-white p-3 shadow-sm ring-1 ring-black/5"
          >
            {QUICK_ACTIONS.map(({ label, href, Icon }) => (
              <Link
                key={label}
                href={href}
                className="text-body-s hover:bg-light_grey flex items-center gap-3 rounded-xl px-3 py-2.5 font-semibold"
              >
                <Icon className="text-light-green h-5 w-5" aria-hidden="true" />
                {label}
              </Link>
            ))}
          </nav>
          <SideList
            title="Tribes to try"
            fallback={images.DEFAULT_TRIBE}
            items={tribes.slice(0, 5).map((tribe) => ({
              id: tribe.id,
              label: tribe.tribe_name,
              href: routes.TRIBE_DETAIL(tribe.slug),
              image: tribe.image,
            }))}
          />
        </aside>

        <div className="flex min-w-0 flex-col gap-4">
          <h1 className="text-title-xl font-sans font-semibold">
            Hello{firstName ? `, ${firstName}` : ""}
          </h1>
          <SponsoredTribes />
          <HomeFeed
            rails={rails}
            enabled={isLoggedIn}
            viewerUsername={user?.username ?? undefined}
          />
        </div>

        <aside className="laptop:flex sticky top-24 hidden flex-col gap-4">
          <SideList
            title="Featured events"
            fallback={images.DEFAULT_EVENT}
            items={events.slice(0, 5).map((event) => ({
              id: event.id,
              label: event.event_name,
              href: routes.EVENT_DETAIL(event.id),
              image: event.event_image,
            }))}
          />
          <SideList
            title="Featured businesses"
            fallback={images.BUSINESS_1}
            items={businesses.slice(0, 5).map((business) => ({
              id: business.id,
              label: business.name,
              href: routes.BUSINESS_DETAIL(business.id),
              image: business.image,
            }))}
          />
        </aside>
      </div>
      <CreatePostButton />
    </MainLayout>
  );
};

export default HomeClient;
