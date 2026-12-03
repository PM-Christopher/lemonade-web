import React from "react";
import { formatMinorNaira } from "@/lib/formatNumber";
import type { BusinessOffer } from "@/interfaces/BusinessInterface";

export function OfferPrice({ offer }: { offer: BusinessOffer }) {
  return (
    <p className="text-body-s flex flex-wrap items-center gap-2">
      <span className="font-semibold">{formatMinorNaira(offer.current_price)}</span>
      {offer.discount_percent !== null && (
        <>
          <s className="text-text-grey">{formatMinorNaira(offer.price)}</s>
          <span className="text-meta rounded-full bg-red-50 px-2 py-0.5 font-semibold text-red-600">
            {offer.discount_percent}% off
          </span>
        </>
      )}
    </p>
  );
}
