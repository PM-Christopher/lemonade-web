"use client";
import React from "react";
import { StoryCircle } from "@/components/home/StoryCircle";
import { useFeaturedTribesQuery } from "@/features/dashboard/queries";
import { routes } from "@/lib/routes";

/** Story-style circles for tribes with a featured placement. Hidden when there are none. */
export function FeaturedTribes() {
  const tribes = useFeaturedTribesQuery().data?.tribes ?? [];

  if (tribes.length === 0) return null;

  return (
    <section aria-label="Featured tribes" className="min-w-0">
      <p className="text-body-s font-semibold">Featured tribes</p>
      <div className="scrollbar-hide mt-2 flex gap-3 overflow-x-auto py-1">
        {tribes.map((tribe) => (
          <StoryCircle
            key={tribe.id}
            href={routes.TRIBE_DETAIL(tribe.slug)}
            name={tribe.name}
            image={tribe.image}
            note={tribe.monetized ? "Paid" : "Free"}
          />
        ))}
      </div>
    </section>
  );
}
