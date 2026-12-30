"use client";
import React from "react";
import { Bell, BellRing } from "lucide-react";
import { Button } from "@lemonade/ui";
import { useEventRemindersQuery } from "@/features/events/queries";
import { useToggleReminderMutation } from "@/features/events/mutations";
import { useAppDispatch } from "@/redux/hook";
import { updateToastifyReducer } from "@/redux/toastifySlice";

/** Asks for a reminder before an event starts, or takes the request back. */
export function NotifyMeButton({ eventId }: { eventId: number | string }) {
  const dispatch = useAppDispatch();
  const { data } = useEventRemindersQuery();
  const toggle = useToggleReminderMutation();
  const reminding = Boolean(data?.event_ids.includes(String(eventId)));

  const onClick = () =>
    toggle.mutate(eventId, {
      onSuccess: (result) =>
        dispatch(
          updateToastifyReducer({
            show: true,
            message: result.reminding ? "We will remind you before it starts" : "Reminder removed",
            type: "success",
          }),
        ),
      onError: () =>
        dispatch(
          updateToastifyReducer({
            show: true,
            message: "Could not update the reminder",
            type: "error",
          }),
        ),
    });

  return (
    <Button
      type="button"
      variant="outline"
      size="xl"
      aria-pressed={reminding}
      disabled={toggle.isPending}
      onClick={onClick}
    >
      {reminding ? <BellRing /> : <Bell />}
      {reminding ? "Reminder on" : "Notify me"}
    </Button>
  );
}
