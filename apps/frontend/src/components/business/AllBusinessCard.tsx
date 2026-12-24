"use client";
import { StatusBadge, type StatusTone } from "@lemonade/ui";
import { FallbackImage } from "@/components/global/FallbackImage";
import { images } from "@/lib/images";
import React from "react";
import Image from "next/image";
import medal from "@/images/icons/medal.png";
import { BusinessInterface } from "@/interfaces/BusinessInterface";
import { formatCountry } from "@lemonade/domain";
import { formatMinorNaira } from "@/lib/formatNumber";
import { formatDecimal, formatStringUCFirst } from "@/lib/helper";
import { isVideo } from "@/components/global/MediaTile";

type BusinessCardIF = {
  business: BusinessInterface;
};

// Where an owner's listing stands, for anything not live yet.
const STATUS_BADGE: Record<string, { label: string; tone: StatusTone }> = {
  PENDING: { label: "Awaiting approval", tone: "warning" },
  REJECTED: { label: "Not approved", tone: "danger" },
  SUSPENDED: { label: "Suspended", tone: "danger" },
};

// A vendor at a glance: their work first, then who they are, where and from how much.
const AllBusinessCard: React.FC<BusinessCardIF> = ({ business }) => {
  const cover = business.gallery?.find((url) => !isVideo(url)) ?? business.image;

  return (
    <div className="border-mid-grey flex h-full flex-col overflow-hidden rounded-xl border bg-white transition-shadow hover:shadow-md">
      <div className="relative h-40 w-full bg-gray-100">
        <FallbackImage
          src={cover}
          fallbackSrc={images.BUSINESS_EMPTY}
          alt=""
          fill
          sizes="(min-width: 640px) 320px, 100vw"
          className="object-cover"
        />
        {business.owner && business.status && STATUS_BADGE[business.status] && (
          <StatusBadge
            status={business.status}
            label={STATUS_BADGE[business.status].label}
            tone={STATUS_BADGE[business.status].tone}
            className="absolute top-2 right-2"
          />
        )}
        {!!business.best_discount && (
          <span className="text-meta absolute top-2 left-2 rounded-full bg-red-600 px-2 py-0.5 font-semibold text-white">
            Up to {business.best_discount}% off
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col gap-2 p-3">
        <div className="flex items-start justify-between gap-2">
          <div className="flex min-w-0 items-center gap-2">
            <FallbackImage
              src={business.image}
              fallbackSrc={images.BUSINESS_EMPTY}
              alt=""
              className="border-step-color h-10 w-10 shrink-0 rounded-full border object-cover"
              width={40}
              height={40}
            />
            <div className="min-w-0">
              <p className="text-body-s truncate font-semibold">{business.name}</p>
              <p className="text-text-grey text-meta truncate leading-normal">
                {business.city}, {formatCountry(business.country)}
              </p>
            </div>
          </div>
          <div className="bg-mid-grey flex h-fit shrink-0 items-center gap-1 rounded-xl px-2 py-1">
            <Image src={medal} alt="medal" width={14} />
            <p className="text-primary-black text-meta font-semibold">
              {formatDecimal(business.rating ?? 0, 1)}
            </p>
          </div>
        </div>
        {business.categories?.length > 0 && (
          <p className="text-text-grey text-meta truncate">
            {business.categories.map((category) => formatStringUCFirst(category)).join(" · ")}
          </p>
        )}
      </div>

      {/* Bottom section: services and hourly rate; left out when the business has neither. */}
      {(business.services?.length > 0 || business.service_rate > 0) && (
        <div className="bg-mid-grey mt-auto flex items-center justify-between gap-2 p-3">
          {business.services?.length > 0 && (
            <div className="flex min-w-0 flex-wrap items-center gap-2">
              <div className="bg-grey-20 max-w-full rounded-xl px-2 py-0.5">
                <p className="font-semi-normal text-text-grey truncate text-sm">
                  {business.services[0]}
                </p>
              </div>
              {business.services.length > 1 && (
                <div className="bg-grey-20 shrink-0 rounded-xl px-2 py-0.5">
                  <p className="font-semi-normal text-text-grey text-sm">
                    +{business.services.length - 1}
                  </p>
                </div>
              )}
            </div>
          )}
          {business.service_rate > 0 && (
            <p className="ml-auto shrink-0 text-sm font-semibold whitespace-nowrap">
              {formatMinorNaira(business.service_rate)}/hr
            </p>
          )}
        </div>
      )}
    </div>
  );
};

export default AllBusinessCard;
