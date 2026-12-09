import React from "react";
import Link from "next/link";
import { FallbackImage } from "@/components/global/FallbackImage";
import type { PromotedItem } from "@/features/campaigns/api";
import { images } from "@/lib/images";

/** A paid promotion shown inside a sliding row, marked as sponsored. */
export function SponsoredCard({ item, href }: { item: PromotedItem; href: string }) {
  return (
    <Link
      href={href}
      className="flex w-[65vw] max-w-60 shrink-0 flex-col overflow-hidden rounded-2xl border bg-white shadow-sm"
    >
      <FallbackImage
        src={item.image}
        fallbackSrc={images.PLACEHOLDER}
        alt=""
        width={240}
        height={160}
        className="h-40 w-full object-cover"
      />
      <span className="flex flex-col gap-0.5 p-3">
        <span className="text-meta text-text-grey">Sponsored</span>
        <span className="text-body-s truncate font-semibold">{item.title}</span>
      </span>
    </Link>
  );
}
