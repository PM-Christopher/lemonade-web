import { FallbackImage } from "@/components/global/FallbackImage";
import { images } from "@/lib/images";
import React from "react";
import { BusinessInterface } from "@/interfaces/BusinessInterface";
import Image from "next/image";
import { formatCountry } from "@lemonade/domain";
import medal from "@/images/icons/medal.png";
import { formatMinorNaira, formatNumber } from "@/lib/formatNumber";

interface BusinessIF {
  business: BusinessInterface;
}

const FeaturedBusiness: React.FC<BusinessIF> = ({ business }) => {
  return (
    <div className="flex h-full w-full flex-col overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm transition hover:shadow-md">
      <div className="relative w-full">
        {/* Use fill to take full card width */}
        <div className="relative h-32.5 w-full bg-gray-100 sm:h-35">
          <FallbackImage
            src={business?.image}
            fallbackSrc={images.BUSINESS_1}
            alt="Main Image"
            fill
            className="object-cover"
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
          />
        </div>

        {/* Overlay avatar */}
        <div className="absolute -bottom-7 left-4">
          <div className="border-step-color h-14 w-14 overflow-hidden rounded-xl border bg-white shadow">
            <FallbackImage
              src={business?.image}
              fallbackSrc={images.BUSINESS_EMPTY}
              alt="Overlay Image"
              width={56}
              height={56}
              className="h-full w-full object-cover"
            />
          </div>
        </div>
      </div>

      <div className="flex flex-1 flex-col p-4 pt-10">
        <div className="flex items-center justify-between gap-2">
          <div className="min-w-0 flex-1">
            <p className="text-light-black text-body-s truncate font-sans font-semibold">
              {business.name}
            </p>
            <p className="text-light-black text-meta truncate font-sans leading-normal font-normal">
              {business.city}, {formatCountry(business.country)}
            </p>
          </div>
          <div className="bg-mid-grey flex shrink-0 items-center gap-1 rounded-xl p-2">
            <Image src={medal} alt="medal" width={16} height={16} />
            <p className="font-semi-normal text-primary-black text-body-s font-sans">
              {formatNumber(business.rating, 1)}
            </p>
          </div>
        </div>

        <div className="mt-auto flex items-center justify-between gap-2 pt-3">
          <div className="flex min-w-0 flex-1 items-center gap-2">
            {!!business.services?.[0] && (
              <div className="bg-grey-20 min-w-0 rounded-full p-2 px-3">
                <p className="font-semi-normal text-text-grey text-body-s truncate font-sans">
                  {business.services[0]}
                </p>
              </div>
            )}

            {business.services?.length > 1 && (
              <div className="bg-grey-20 shrink-0 rounded-full p-2 px-3">
                <p className="font-semi-normal text-text-grey text-body-s font-sans">
                  +{business.services.length - 1}
                </p>
              </div>
            )}
          </div>

          <p className="text-body-l shrink-0 font-sans font-semibold whitespace-nowrap">
            {formatMinorNaira(business.service_rate)}/hr
          </p>
        </div>
      </div>
    </div>
  );
};

export default FeaturedBusiness;
