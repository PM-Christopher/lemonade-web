"use client";
import React from "react";
import { Share2 } from "lucide-react";
import { useAppDispatch } from "@/redux/hook";
import { updateToastifyReducer } from "@/redux/toastifySlice";
import { appUrl } from "@/lib/app-url";
import { routes } from "@/lib/routes";

/** Shares the public link to an event, with the phone's share sheet where there is one. */
export function useShareEvent(eventId: string | number, name?: string) {
  const dispatch = useAppDispatch();

  return async () => {
    const url = appUrl(routes.EVENT_DETAIL(eventId));
    try {
      if (navigator.share) {
        await navigator.share({ title: name || "Event on Lemonade", url });
        return;
      }
      await navigator.clipboard.writeText(url);
      dispatch(
        updateToastifyReducer({ show: true, message: "Event link copied", type: "success" }),
      );
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") return;
      dispatch(
        updateToastifyReducer({ show: true, message: "Could not copy the link", type: "error" }),
      );
    }
  };
}

export function ShareEventButton({
  eventId,
  name,
  className = "",
}: {
  eventId: string | number;
  name?: string;
  className?: string;
}) {
  const share = useShareEvent(eventId, name);

  return (
    <button
      type="button"
      aria-label="Share event"
      onClick={share}
      className={`text-text-grey flex cursor-pointer items-center gap-2 rounded-xl p-2 ${className}`}
    >
      <Share2 className="h-5 w-5" />
      <span className="text-body-s font-semibold">Share</span>
    </button>
  );
}
