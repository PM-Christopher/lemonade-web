import { FallbackImage } from "@/components/global/FallbackImage";
import { images } from "@/lib/images";
import { routes } from "@/lib/routes";
import { formatNairaWhole } from "@/lib/formatNumber";
import { useNavigation } from "@/hooks/useNavigation";
import React from "react";
import Image from "next/image";
import { TribeInterface } from "@/interfaces/TribeInterface";

type TribeIF = {
  tribe: TribeInterface;
};

const TribeCard: React.FC<TribeIF> = ({ tribe }) => {
  const { push } = useNavigation();
  return (
    <div
      className={`bg-light-yellow flex w-full flex-col rounded-2xl p-4 shadow-none ${
        tribe?.monetized ? "ring-1 ring-amber-300" : ""
      }`}
    >
      <div className="flex flex-shrink-0 items-start justify-between">
        <FallbackImage
          src={tribe?.image}
          fallbackSrc={images.DEFAULT_TRIBE}
          alt="forum_icon"
          width={48}
          height={48}
          className="h-12 w-12 rounded-lg object-cover"
        />
        <span
          className={`text-meta rounded-full px-2.5 py-1 font-semibold ${
            tribe?.monetized ? "bg-amber-200 text-amber-900" : "bg-light-green-10 text-light-green"
          }`}
        >
          {tribe?.monetized ? `Paid · ${formatNairaWhole(tribe?.membership_fee)}` : "Free to join"}
        </span>
      </div>

      <div className="mt-2 flex justify-between">
        <div className="min-w-0 flex-1">
          <p className="text-text-grey text-meta truncate font-sans font-semibold">
            {tribe?.tribe_name}
          </p>
          <p className="text-body-s mt-1 max-w-82.25 truncate font-sans font-semibold text-ellipsis">
            {tribe?.description}
          </p>
        </div>
      </div>

      <div className="mt-3 flex justify-between">
        <div className="flex gap-2">
          <div className="flex items-center justify-between gap-1">
            <Image src={images.HEART} alt="like" width={16} height={16} className="h-4 w-4" />
            <p className="font-semi-normal text-light-black text-body-s font-sans">
              {tribe?.likes}
            </p>
          </div>
          <div className="flex items-center justify-between gap-1">
            <Image src={images.CHAT} alt="comment" width={16} height={16} className="h-4 w-4" />
            <p className="font-semi-normal text-light-black text-body-s font-sans">
              {tribe?.comments}
            </p>
          </div>
        </div>

        <div
          className="flex cursor-pointer items-center justify-between gap-1 transition-opacity hover:opacity-80"
          onClick={() => push(routes.TRIBE_DETAIL(tribe?.slug))}
        >
          <p className="font-semi-normal text-light-green text-body-s font-sans">View</p>
          <Image
            src={images.ARROW_LEFT}
            alt="arrow left"
            width={12.5}
            height={12.5}
            className="h-3 w-3"
          />
        </div>
      </div>
    </div>
  );
};

export default TribeCard;
