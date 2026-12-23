import React from "react";
import { Megaphone } from "lucide-react";
import { Flier } from "@/components/home/Flier";
import type { PromotedItem } from "@/features/campaigns/api";
import { images } from "@/lib/images";

/** A paid promotion shown inside a sliding row, in the same flier layout and marked as sponsored. */
export function SponsoredCard({
  item,
  href,
  index = 0,
}: {
  item: PromotedItem;
  href: string;
  index?: number;
}) {
  return (
    <Flier
      index={index}
      href={href}
      image={item.image}
      fallbackImage={images.PLACEHOLDER}
      badge="Sponsored"
      tone="dark"
      title={item.title}
      lines={[{ Icon: Megaphone, text: "Promoted" }]}
      cta="Take a look"
    />
  );
}
