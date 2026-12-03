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
import { FeaturedTribes } from "@/components/home/FeaturedTribes";
import { CreatePostButton } from "@/components/home/CreatePostButton";
import TribeCard from "@/components/dashboard/TribeCard";
import EventCard from "@/components/dashboard/EventCard";
import BusinessCard from "@/components/dashboard/BusinessCard";
import {
  useDashboardBusinessesQuery,
  useDashboardEventsQuery,
  useDashboardTribesQuery,
} from "@/features/dashboard/queries";
import { useConnectionQuery } from "@/features/connect/queries";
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
  items,
}: {
  title: string;
  items: { id: string | number; label: string; href: string }[];
}) =>
  items.length === 0 ? null : (
    <section className="rounded-3xl bg-white p-4 shadow-sm ring-1 ring-black/5">
      <h2 className="text-body-s font-semibold">{title}</h2>
      <ul className="mt-2">
        {items.map((item) => (
          <li key={item.id}>
            <Link href={item.href} className="text-body-s block truncate py-1.5 hover:underline">
              {item.label}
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
  const nearby = useConnectionQuery(enabled).data?.visible_users?.length ?? 0;
  const firstName = user?.fullname ? formatName(user.fullname)?.[0] : "";

  const connectCard = (
    <section
      key="connect"
      aria-label="Connect"
      className="bg-gradient-light-green rounded-3xl p-4 shadow-sm ring-1 ring-black/5"
    >
      <h2 className="text-title-r font-sans font-semibold">Connect</h2>
      <p className="text-body-s text-light-black mt-1">
        {nearby > 0
          ? `${nearby} ${nearby === 1 ? "person is" : "people are"} open to connecting.`
          : "Meet creators and businesses on Lemonade."}
      </p>
      <Link
        href={routes.CONNECT}
        className="text-light-green text-body-s mt-3 inline-block rounded-full bg-white px-4 py-2 font-semibold"
      >
        Open Connect
      </Link>
    </section>
  );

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
    events.length > 0 && (
      <AutoRail key="events" title="Featured events" href={routes.EVENT}>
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
    businesses.length > 0 && (
      <AutoRail key="businesses" title="Featured businesses" href={routes.BUSINESS}>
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
            items={tribes.slice(0, 5).map((tribe) => ({
              id: tribe.id,
              label: tribe.tribe_name,
              href: routes.TRIBE_DETAIL(tribe.slug),
            }))}
          />
        </aside>

        <div className="flex min-w-0 flex-col gap-4">
          <h1 className="text-title-xl font-sans font-semibold">
            Hello{firstName ? `, ${firstName}` : ""}
          </h1>
          <FeaturedTribes />
          <HomeFeed rails={rails} enabled={isLoggedIn} />
        </div>

        <aside className="laptop:flex sticky top-24 hidden flex-col gap-4">
          <SideList
            title="Featured events"
            items={events.slice(0, 5).map((event) => ({
              id: event.id,
              label: event.event_name,
              href: routes.EVENT_DETAIL(event.id),
            }))}
          />
          <SideList
            title="Featured businesses"
            items={businesses.slice(0, 5).map((business) => ({
              id: business.id,
              label: business.name,
              href: routes.BUSINESS_DETAIL(business.id),
            }))}
          />
        </aside>
      </div>
      <CreatePostButton />
    </MainLayout>
  );
};

export default HomeClient;
