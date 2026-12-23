"use client";
import React, { useMemo } from "react";
import { FallbackImage } from "@/components/global/FallbackImage";
import { TicketQuoteBreakdown } from "@/components/events/TicketQuoteBreakdown";
import { useEventTicketDataQuery, useTicketQuoteQuery } from "@/features/events/queries";
import type { TicketDetails } from "@/interfaces/EventInterface";
import { formatLongDate, formatTime } from "@/lib/dateTimeFormatter";
import { images } from "@/lib/images";

/** The event and the server-priced total, beside the form, so the buyer sees what they pay. */
export function OrderSummaryPanel({
  eventId,
  tickets,
}: {
  eventId: number;
  tickets: TicketDetails[];
}) {
  const { data } = useEventTicketDataQuery(eventId);
  const selection = useMemo(
    () =>
      tickets
        .filter((t) => t.quantity > 0)
        .map((t) => ({ id: String(t.id), quantity: t.quantity })),
    [tickets],
  );
  const quote = useTicketQuoteQuery(eventId, selection);
  const event = data?.event;

  return (
    <aside
      aria-label="Ticket summary"
      className="laptop:sticky laptop:top-24 laptop:w-96 h-fit w-full rounded-xl bg-white p-4"
    >
      <p className="text-title-r font-sans font-semibold">Ticket summary</p>
      {event && (
        <div className="mt-3 flex items-center gap-3">
          <FallbackImage
            src={event.event_image}
            fallbackSrc={images.DEFAULT_EVENT}
            alt=""
            width={56}
            height={56}
            className="h-14 w-14 shrink-0 rounded-lg object-cover"
          />
          <div className="min-w-0">
            <p className="text-body-s truncate font-semibold">{event.event_name}</p>
            <p className="text-meta text-text-grey">
              {formatLongDate(event.start_date, "mid")}, {formatTime(event.start_date)}
            </p>
          </div>
        </div>
      )}
      <TicketQuoteBreakdown
        quote={quote.data}
        hasSelection={selection.length > 0}
        isPending={quote.isFetching}
        error={quote.error}
      />
    </aside>
  );
}
