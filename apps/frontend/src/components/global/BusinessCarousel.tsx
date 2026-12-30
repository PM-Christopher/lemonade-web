import React from "react";
import Link from "next/link";
import { BusinessInterface } from "@/interfaces/BusinessInterface";
import FeaturedBusiness from "@/components/business/FeaturedBusiness";
import { routes } from "@/lib/routes";

interface FeaturedBusinessesProps {
  businesses: BusinessInterface[];
}

// Featured businesses; one card at a time to swipe through on phones, and a row on large screens.
const BusinessCarousel: React.FC<FeaturedBusinessesProps> = ({ businesses }) => {
  return (
    <div className="w-full">
      <div className="hide-scrollbar laptop:grid laptop:grid-cols-4 laptop:overflow-visible mt-3 flex snap-x snap-mandatory gap-3 overflow-x-auto scroll-smooth">
        {businesses?.map((business: BusinessInterface) => (
          <Link
            href={routes.BUSINESS_LINK(business)}
            key={business.id}
            className="tablet:w-[45%] laptop:w-auto block w-[88%] min-w-0 shrink-0 snap-start"
          >
            <FeaturedBusiness business={business} />
          </Link>
        ))}
      </div>
    </div>
  );
};

export default BusinessCarousel;
