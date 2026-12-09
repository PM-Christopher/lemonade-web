import { FallbackImage } from "@/components/global/FallbackImage";
import { images } from "@/lib/images";
import React from "react";
import CalendarIcon from "@/images/icons/calendar.svg";
import DotIcon from "@/images/icons/dot.svg";
import LocationIcon from "@/images/icons/location.svg";
import { EventInterface } from "@/interfaces/EventInterface";
import { formatDate, formatLongTime } from "@/lib/dateTimeFormatter";

type EventCardIF = {
  event: EventInterface;
  // Fills the width of its container, for narrow columns like the featured list.
  fluid?: boolean;
};
const EventCard: React.FC<EventCardIF> = ({ event, fluid = false }) => {
  return (
    <div
      className={`flex flex-col rounded-xl bg-white ${fluid ? "w-full" : "laptop:w-79 mb-4 w-41.25"}`}
    >
      <FallbackImage
        src={event?.event_image}
        fallbackSrc={images.DEFAULT_EVENT}
        alt="event_1"
        width={316}
        height={316}
        className={`rounded-t-xl ${fluid ? "aspect-square h-auto w-full" : "laptop:h-79 laptop:w-79 h-41.25 w-41.25"}`}
      />
      <div className="p-2">
        <p className="tracking-custom laptop:text-body-xl text-body-s my-2 font-sans leading-6.75 font-semibold">
          {event.event_name}
        </p>
        <div className="my-2 flex items-center gap-1">
          <CalendarIcon className="h-3 w-3" />
          <p className="text-text-grey laptop:text-body-s text-meta font-sans leading-4.25 font-normal">
            {formatDate(event?.start_date)}
          </p>
          <DotIcon className="h-0.75 w-0.75" />
          <p className="text-text-grey laptop:text-body-s text-meta font-sans leading-4.25 font-normal">
            {formatLongTime(event?.start_date)}
          </p>
        </div>
        <div className="my-2 flex items-center gap-1">
          <LocationIcon className="h-3 w-3" />
          <p className="text-text-grey laptop:text-body-s text-meta truncate font-sans leading-4.25 font-normal">
            {event?.location}
          </p>
        </div>
      </div>
    </div>
  );
};

export default EventCard;
