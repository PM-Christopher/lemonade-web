import React from "react";
import OrganizerEventCard from "@/components/events/OrganizerEventCard";
import { OrganizerEmpty } from "@/components/events/views/Organizer/OrganizerEmpty";
import { EventInterface } from "@/interfaces/EventInterface";
import { EventsSkeleton } from "@/components/Skeletons";

// Events sent for review. Each card carries a bar with where the review stands.
const Pending = ({ events, loading }: { events: EventInterface[]; loading: boolean }) => {
  return (
    <div className="laptop:w-195 laptop:grid-cols-3 mt-2.5 grid w-full grid-cols-2 gap-4 rounded-xl bg-white p-4">
      {loading ? (
        <EventsSkeleton count={3} />
      ) : events.length > 0 ? (
        events.map((event) => <OrganizerEventCard key={event.id} event={event} draft={false} />)
      ) : (
        <OrganizerEmpty message="Nothing is waiting for review. Events you publish show up here until they are approved." />
      )}
    </div>
  );
};

export default Pending;
