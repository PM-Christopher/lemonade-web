"use client";
import React, { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import MainLayout from "@/components/layouts/MainLayout";
import { Button } from "@lemonade/ui";
import { Block, MixTile } from "@/components/events/discover/parts";
import { useEventsQuery } from "@/features/events/queries";
import { routes } from "@/lib/routes";
import { allEvents, buildCollections, hostsFrom } from "@/lib/event-discovery";

const initials = (name: string) =>
  name
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");

export default function AllCollectionsClient() {
  const { data, isLoading } = useEventsQuery({ all: true });
  const [showAllHosts, setShowAllHosts] = useState(false);
  const collections = useMemo(() => buildCollections(data), [data]);
  const hosts = useMemo(() => hostsFrom(allEvents(data)), [data]);
  const mixes = collections.filter((c) => !c.slug.startsWith("category-"));
  const categories = collections.filter((c) => c.slug.startsWith("category-"));

  return (
    <MainLayout>
      <div className="laptop:px-16 mx-auto max-w-5xl px-4 pt-6 pb-16">
        <Link
          href={routes.EVENT_DISCOVER}
          className="text-text-grey text-body-s inline-flex items-center gap-1 font-semibold"
        >
          <ArrowLeft className="h-4 w-4" /> Discover
        </Link>
        <h1 className="mt-3 font-sans text-3xl font-semibold">All collections</h1>
        <p className="text-text-grey text-body-s mt-1">
          Every mix, category and host in one place.
        </p>

        {isLoading ? (
          <p className="text-text-grey text-body-s py-20 text-center">Loading…</p>
        ) : collections.length === 0 ? (
          <div className="mt-8 rounded-2xl bg-white py-20 text-center">
            <p className="text-body-l font-semibold">No collections yet</p>
            <p className="text-text-grey text-body-s mt-1">Check back when more events are up.</p>
          </div>
        ) : (
          <>
            {mixes.length > 0 && (
              <Block title="Mixes" hint="Made from what is on right now.">
                <div className="laptop:grid-cols-3 grid grid-cols-2 gap-3">
                  {mixes.map((collection) => (
                    <MixTile key={collection.slug} collection={collection} />
                  ))}
                </div>
              </Block>
            )}
            {categories.length > 0 && (
              <Block title="By category" hint="The best of each scene.">
                <div className="laptop:grid-cols-3 grid grid-cols-2 gap-3">
                  {categories.map((collection) => (
                    <MixTile key={collection.slug} collection={collection} />
                  ))}
                </div>
              </Block>
            )}
            {hosts.length > 0 && (
              <Block title="By host" hint="Everything a creator is putting on.">
                <div className="laptop:grid-cols-3 grid grid-cols-2 gap-3">
                  {(showAllHosts ? hosts : hosts.slice(0, 12)).map((host) => (
                    <Link
                      key={host.slug}
                      href={routes.EVENT_COLLECTION(`host-${host.slug}`)}
                      className="flex items-center gap-3 rounded-2xl bg-white p-3 shadow-sm transition-shadow hover:shadow-md"
                    >
                      <span className="bg-gradient-green flex h-12 w-12 shrink-0 items-center justify-center rounded-full font-semibold text-white">
                        {initials(host.name)}
                      </span>
                      <span className="min-w-0">
                        <span className="text-body-s block truncate font-semibold">
                          {host.name}
                        </span>
                        <span className="text-text-grey text-meta block">
                          {host.events} {host.events === 1 ? "event" : "events"}
                        </span>
                      </span>
                    </Link>
                  ))}
                </div>
                {hosts.length > 12 && (
                  <div className="mt-4 text-center">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => setShowAllHosts((v) => !v)}
                    >
                      {showAllHosts ? "Show fewer" : `Show all ${hosts.length} hosts`}
                    </Button>
                  </div>
                )}
              </Block>
            )}
          </>
        )}
      </div>
    </MainLayout>
  );
}
