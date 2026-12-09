import React from "react";
import Link from "next/link";
import { FallbackImage } from "@/components/global/FallbackImage";
import { images } from "@/lib/images";
import { getInitials } from "@/lib/helper";

/** A story-style circle with a gradient ring and the name underneath. */
export function StoryCircle({
  href,
  name,
  image,
  note,
}: {
  href: string;
  name: string;
  image: string | null;
  note?: string;
}) {
  return (
    <Link href={href} className="flex w-18 shrink-0 flex-col items-center gap-1.5">
      <span className="bg-gradient-green rounded-full p-0.5">
        <span className="flex h-14 w-14 items-center justify-center overflow-hidden rounded-full border-2 border-white bg-white">
          {image ? (
            <FallbackImage
              src={image}
              fallbackSrc={images.PLACEHOLDER}
              alt=""
              width={56}
              height={56}
              className="h-full w-full object-cover"
            />
          ) : (
            <span className="text-body-s font-semibold">{getInitials(name)}</span>
          )}
        </span>
      </span>
      <span className="text-meta w-full truncate text-center">{name}</span>
      {note && <span className="text-meta text-text-grey -mt-1">{note}</span>}
    </Link>
  );
}
