"use client";
import React from "react";
import Link from "next/link";
import { FallbackImage } from "@/components/global/FallbackImage";
import { usePromotedItemsQuery } from "@/features/campaigns/queries";
import type { PromotedItem } from "@/features/campaigns/api";
import { images } from "@/lib/images";
import { routes } from "@/lib/routes";

const hrefFor = (item: PromotedItem) => {
  if (item.type === "event") return routes.EVENT_DETAIL(item.id);
  if (item.type === "business") return routes.BUSINESS_DETAIL(item.id);
  // A tribe, or a post that opens its tribe.
  return routes.TRIBE_DETAIL(item.slug ?? item.id);
};

/** Paid promotions, marked as sponsored. Hidden when there are none. */
export function PromotedRow() {
  const items = usePromotedItemsQuery().data?.items ?? [];

  if (items.length === 0) return null;

  return (
    <section aria-label="Sponsored" className="min-w-0">
      <p className="text-body-s font-semibold">Sponsored</p>
      <div className="scrollbar-hide mt-2 flex gap-3 overflow-x-auto py-1">
        {items.map((item) => (
          <Link
            key={item.campaign_id}
            href={hrefFor(item)}
            className="flex w-40 shrink-0 flex-col overflow-hidden rounded-xl border bg-white"
          >
            <FallbackImage
              src={item.image ?? images.PLACEHOLDER}
              fallbackSrc={images.PLACEHOLDER}
              alt=""
              width={160}
              height={96}
              className="h-24 w-full object-cover"
            />
            <span className="text-body-s truncate px-3 pt-2 font-semibold">{item.title}</span>
            <span className="text-meta text-text-grey px-3 pb-2 capitalize">{item.type}</span>
          </Link>
        ))}
      </div>
    </section>
  );
}
