"use client";
import React from "react";
import Link from "next/link";
import { FallbackImage } from "@/components/global/FallbackImage";
import { useFeaturedTribesQuery } from "@/features/dashboard/queries";
import { images } from "@/lib/images";
import { routes } from "@/lib/routes";
import { getInitials } from "@/lib/helper";

/** Story-style circles for tribes with a featured placement. Hidden when there are none. */
export function FeaturedTribes() {
  const tribes = useFeaturedTribesQuery().data?.tribes ?? [];

  if (tribes.length === 0) return null;

  return (
    <section aria-label="Featured tribes" className="min-w-0">
      <p className="text-body-s font-semibold">Featured tribes</p>
      <div className="scrollbar-hide mt-2 flex gap-3 overflow-x-auto py-1">
        {tribes.map((tribe) => (
          <Link
            key={tribe.id}
            href={routes.TRIBE_DETAIL(tribe.slug)}
            className="flex w-18 shrink-0 flex-col items-center gap-1.5"
          >
            <span className="bg-gradient-green rounded-full p-0.5">
              <span className="flex h-14 w-14 items-center justify-center overflow-hidden rounded-full border-2 border-white bg-white">
                {tribe.image ? (
                  <FallbackImage
                    src={tribe.image}
                    fallbackSrc={images.PLACEHOLDER}
                    alt=""
                    width={56}
                    height={56}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <span className="text-body-s font-semibold">{getInitials(tribe.name)}</span>
                )}
              </span>
            </span>
            <span className="text-meta w-full truncate text-center">{tribe.name}</span>
            <span className="text-meta text-text-grey -mt-1">
              {tribe.monetized ? "Paid" : "Free"}
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}
