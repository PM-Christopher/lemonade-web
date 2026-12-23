import React from "react";
import { CalendarDays, Layers, MapPin, Star, Users, Wallet, Wrench } from "lucide-react";
import { Flier } from "@/components/home/Flier";
import { images } from "@/lib/images";
import { routes } from "@/lib/routes";
import { formatCountry } from "@lemonade/domain";
import { formatDate, formatTime } from "@/lib/dateTimeFormatter";
import { formatMinorNaira, formatNumber, formatNairaWhole } from "@/lib/formatNumber";
import type { TribeInterface } from "@/interfaces/TribeInterface";
import type { EventInterface } from "@/interfaces/EventInterface";
import type { BusinessInterface } from "@/interfaces/BusinessInterface";

export function TribeFlier({ tribe, index }: { tribe: TribeInterface; index: number }) {
  return (
    <Flier
      index={index}
      href={routes.TRIBE_DETAIL(tribe.slug)}
      image={tribe.image}
      fallbackImage={images.DEFAULT_TRIBE}
      badge={tribe.monetized ? `Paid · ${formatNairaWhole(tribe.membership_fee)}` : "Free to join"}
      tone={tribe.monetized ? "amber" : "green"}
      title={tribe.tribe_name}
      summary={tribe.description}
      lines={[
        { Icon: Users, text: `${(tribe.members ?? 0).toLocaleString()} members` },
        ...(tribe.category ? [{ Icon: Layers, text: tribe.category }] : []),
      ]}
      cta="View tribe"
    />
  );
}

export function EventFlier({ event, index }: { event: EventInterface; index: number }) {
  const price = Number(event.minimum_price ?? 0);

  return (
    <Flier
      index={index}
      href={routes.EVENT_DETAIL(event.id)}
      image={event.event_image}
      fallbackImage={images.EVENT_1}
      badge={price > 0 ? `From ${formatMinorNaira(price)}` : "Free"}
      tone={price > 0 ? "green" : "dark"}
      title={event.event_name}
      lines={[
        {
          Icon: CalendarDays,
          text: `${formatDate(event.start_date)}, ${formatTime(event.start_date)}`,
        },
        ...(event.location ? [{ Icon: MapPin, text: event.location }] : []),
      ]}
      cta="See event"
    />
  );
}

export function BusinessFlier({ business, index }: { business: BusinessInterface; index: number }) {
  const discount = business.best_discount ? Math.round(business.best_discount) : 0;
  const place = [business.city, business.country ? formatCountry(business.country) : ""]
    .filter(Boolean)
    .join(", ");

  return (
    <Flier
      index={index}
      href={routes.BUSINESS_DETAIL(business.id)}
      image={business.image}
      fallbackImage={images.BUSINESS_1}
      badge={discount > 0 ? `${discount}% off` : (business.categories?.[0] ?? "Business")}
      tone={discount > 0 ? "amber" : "green"}
      title={business.name}
      summary={business.description}
      lines={[
        ...(place ? [{ Icon: MapPin, text: place }] : []),
        ...(business.services?.length > 0
          ? [{ Icon: Wrench, text: business.services.slice(0, 2).join(", ") }]
          : []),
        {
          Icon: business.service_rate ? Wallet : Star,
          text: business.service_rate
            ? `${formatMinorNaira(business.service_rate)}/hr`
            : `Rated ${formatNumber(business.rating, 1)}`,
        },
      ]}
      cta="View business"
    />
  );
}
