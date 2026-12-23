// Guest view of an event. Middleware rewrites /event/{id} here when nobody is signed in.
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ApiError } from "@lemonade/api-client";
import { GuestEventPreview } from "@/components/events/GuestEventPreview";
import { eventsServerApi } from "@/features/events/api.server";

type PageProps = { params: Promise<{ id: string }> };

async function loadEvent(id: string) {
  try {
    return await eventsServerApi.getPublicEvent(id);
  } catch (error) {
    if (error instanceof ApiError && error.kind === "notFound") return null;
    throw error;
  }
}

export async function generateMetadata(props: PageProps): Promise<Metadata> {
  const data = await loadEvent((await props.params).id);
  if (!data) return { title: "Event" };
  const { event } = data;
  const description = (event.event_description ?? "").slice(0, 160);

  return {
    title: event.event_name,
    description,
    openGraph: {
      title: event.event_name,
      description,
      ...(event.event_image ? { images: [event.event_image] } : {}),
    },
  };
}

export default async function GuestEventPage(props: PageProps) {
  const data = await loadEvent((await props.params).id);
  if (!data) notFound();

  return <GuestEventPreview event={data.event} tickets={data.tickets} />;
}
