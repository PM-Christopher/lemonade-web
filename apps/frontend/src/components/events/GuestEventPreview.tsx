import Link from "next/link";
import { CalendarDays, MapPin, Ticket, User } from "lucide-react";
import { BrandLogo } from "@/components/global/BrandLogo";
import { FallbackImage } from "@/components/global/FallbackImage";
import type { PublicEvent } from "@/features/events/api";
import type { TicketInterface } from "@/interfaces/EventInterface";
import { formatLongDate, formatTime } from "@/lib/dateTimeFormatter";
import { images } from "@/lib/images";
import { routes } from "@/lib/routes";

/** A shared event for visitors who are not signed in. Buying tickets takes a quick sign up or login first. */
export function GuestEventPreview({
  event,
  tickets,
}: {
  event: PublicEvent;
  tickets: TicketInterface[];
}) {
  // After signing in, they land straight on the ticket page.
  const next = encodeURIComponent(routes.EVENT_BUY_TICKET(event.id));
  const signupHref = `${routes.SIGNUP}?next=${next}`;
  const loginHref = `${routes.LOGIN}?next=${next}`;

  return (
    <main className="bg-light_grey min-h-screen pb-10">
      <header className="flex items-center justify-between bg-white p-2 px-6">
        <BrandLogo width={96} height={42} className="h-10 w-auto object-contain" />
        <Link href={loginHref} className="text-body-s text-light-green font-semibold">
          Log in
        </Link>
      </header>

      <article className="mx-auto mt-6 flex w-full max-w-2xl flex-col gap-4 rounded-2xl bg-white p-6">
        <FallbackImage
          src={event.event_image}
          fallbackSrc={images.DEFAULT_EVENT}
          alt={event.event_name}
          width={640}
          height={360}
          className="h-auto max-h-90 w-full rounded-xl object-cover"
        />
        <h1 className="text-title-r font-sans font-semibold">{event.event_name}</h1>

        <ul className="text-text-grey text-body-s flex flex-col gap-2">
          <li className="flex items-center gap-2">
            <CalendarDays className="h-4 w-4 shrink-0" aria-hidden="true" />
            {formatLongDate(event.start_date, "mid")}, {formatTime(event.start_date)}
          </li>
          {event.location && (
            <li className="flex items-center gap-2">
              <MapPin className="h-4 w-4 shrink-0" aria-hidden="true" />
              {event.location}
            </li>
          )}
          {event.organizer && (
            <li className="flex items-center gap-2">
              <User className="h-4 w-4 shrink-0" aria-hidden="true" />
              By {event.organizer}
            </li>
          )}
        </ul>

        {event.event_description && (
          <p className="text-body-l whitespace-pre-line">{event.event_description}</p>
        )}

        <section aria-label="Tickets" className="flex flex-col gap-2">
          <p className="text-body-l font-semibold">Tickets</p>
          {tickets.map((ticket) => (
            <div
              key={ticket.id}
              className="bg-light_grey flex items-center justify-between gap-3 rounded-xl p-3"
            >
              <span className="flex items-center gap-2">
                <Ticket className="text-light-green h-4 w-4" aria-hidden="true" />
                <span className="text-body-s font-semibold">{ticket.name}</span>
              </span>
              <span className="text-body-s font-semibold">
                {ticket.price === 0 ? "Free" : ticket.price_display}
              </span>
            </div>
          ))}
        </section>

        <Link
          href={signupHref}
          className="bg-gradient-green flex h-12 w-full items-center justify-center rounded-xl font-sans font-semibold text-white"
        >
          Sign up to get tickets
        </Link>
        <Link href={loginHref} className="text-body-s text-light-green text-center font-semibold">
          Already have an account? Log in
        </Link>
      </article>
    </main>
  );
}
