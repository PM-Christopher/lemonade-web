// Promoting an event happens on the Promotions page, where the event is already picked.
import { redirect } from "next/navigation";
import { routes } from "@/lib/routes";

export default async function PromoteEventPage(props: { params: Promise<{ id: string }> }) {
  const { id } = await props.params;
  redirect(`${routes.SETTINGS_PROMOTIONS}?event=${encodeURIComponent(id)}`);
}
