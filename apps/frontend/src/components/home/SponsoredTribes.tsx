"use client";
import React from "react";
import { StoryCircle } from "@/components/home/StoryCircle";
import { useFeaturedTribesQuery } from "@/features/dashboard/queries";
import { usePromotedItemsQuery } from "@/features/campaigns/queries";
import { routes } from "@/lib/routes";

type Circle = { key: string; href: string; name: string; image: string | null };

/** Story-style circles for tribes that paid to be discovered. Hidden when there are none. */
export function SponsoredTribes() {
  const featured = useFeaturedTribesQuery().data?.tribes ?? [];
  const promoted = usePromotedItemsQuery().data?.items ?? [];

  // Promoted tribes first, then featured ones, each tribe once.
  const circles: Circle[] = [
    ...promoted
      .filter((item) => item.type === "tribe" || item.type === "post")
      .map((item) => ({
        key: item.slug ?? item.id,
        href: routes.TRIBE_DETAIL(item.slug ?? item.id),
        name: item.title,
        image: item.image,
      })),
    ...featured.map((tribe) => ({
      key: tribe.slug,
      href: routes.TRIBE_DETAIL(tribe.slug),
      name: tribe.name,
      image: tribe.image,
    })),
  ].filter((circle, index, all) => all.findIndex((other) => other.key === circle.key) === index);

  if (circles.length === 0) return null;

  return (
    <section aria-label="Sponsored" className="min-w-0">
      <p className="text-body-s font-semibold">Sponsored</p>
      <div className="scrollbar-hide mt-2 flex gap-4 overflow-x-auto py-1">
        {circles.map((circle) => (
          <StoryCircle
            key={circle.key}
            href={circle.href}
            name={circle.name}
            image={circle.image}
          />
        ))}
      </div>
    </section>
  );
}
