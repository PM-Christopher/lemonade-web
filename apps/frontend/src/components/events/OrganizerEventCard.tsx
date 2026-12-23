"use client";
import { FallbackImage } from "@/components/global/FallbackImage";
import { images } from "@/lib/images";
import { routes } from "@/lib/routes";
import { useNavigation } from "@/hooks/useNavigation";
import React, { useRef, useState } from "react";
import CalendarIcon from "@/images/icons/calendar.svg";
import DotIcon from "@/images/icons/divider.svg";
import More from "@/images/icons/moreIcon.svg";
import { EventInterface } from "@/interfaces/EventInterface";
import { formatLongDate, formatTime } from "@/lib/dateTimeFormatter";
import PencilIcon from "@/images/icons/pencilIcon.svg";
import TrashIcon from "@/images/icons/trashIcon.svg";

import GoLive from "@/images/icons/goLive.svg";
import { Share2 as ShareIcon } from "lucide-react";
import { useAppDispatch } from "@/redux/hook";
import { useDeleteEventMutation, usePublishEventMutation } from "@/features/events/mutations";
import { Button, Dialog, DialogContent, DialogDescription, DialogTitle } from "@lemonade/ui";
import { errorMessage } from "@/lib/api-error";
import { updateToastifyReducer } from "@/redux/toastifySlice";
import { apiMessage } from "@/lib/api-message";
import { useShareEvent } from "@/components/events/ShareEventButton";

type OrganizerEventInterface = {
  draft: boolean;
  event: EventInterface;
};

// Where an event sent for review stands. Live and draft events have no bar.
function reviewBarFor(event: EventInterface) {
  switch (event.status) {
    case "PENDING":
      return {
        label: "Awaiting approval",
        note: "We are reviewing this event. It goes live once approved.",
        className: "bg-warning text-warning-bold",
      };
    case "REJECTED":
      return {
        label: "Not approved",
        note: event.rejection_reason ?? undefined,
        className: "bg-red-50 text-red-600",
      };
    case "SUSPENDED":
      return {
        label: "Suspended",
        note: event.rejection_reason ?? undefined,
        className: "bg-red-50 text-red-600",
      };
    default:
      return null;
  }
}

interface ModalPosition {
  top: number;
  left: number;
}

const OrganizerEventCard: React.FC<OrganizerEventInterface> = ({ draft, event }) => {
  const [isModalVisible, setModalVisible] = useState(false);
  const [modalPosition, setModalPosition] = useState<ModalPosition | null>(null);
  const moreIconRef = useRef<HTMLDivElement | null>(null);
  const { push } = useNavigation();
  const dispatch = useAppDispatch();
  const publishEventMutation = usePublishEventMutation();
  const deleteEventMutation = useDeleteEventMutation();
  const [isDeleting, setIsDeleting] = useState(false);
  const loading = publishEventMutation.isPending;
  const reviewBar = reviewBarFor(event);
  const shareEvent = useShareEvent(event.id, event.event_name);

  const handleMoreIconClick = () => {
    if (moreIconRef.current) {
      const rect = moreIconRef.current.getBoundingClientRect();
      const position: ModalPosition = {
        top: rect.bottom + window.scrollY - 40,
        left: rect.right + window.scrollX - 150, // Adjust modal position relative to the button
      };
      setModalPosition(position);
    }
    setModalVisible(!isModalVisible); // Toggle modal visibility
  };

  const publishDraftEvent = (id: number) => {
    publishEventMutation.mutate(id, {
      onSuccess: () => {
        setModalVisible(!isModalVisible);
        dispatch(
          updateToastifyReducer({
            show: true,
            message: apiMessage("Event published"),
            type: "success",
          }),
        );
      },
    });
  };

  const deleteEvent = () => {
    deleteEventMutation.mutate(event.id, {
      onSuccess: () => {
        setIsDeleting(false);
        dispatch(
          updateToastifyReducer({
            show: true,
            message: apiMessage("Event deleted"),
            type: "success",
          }),
        );
      },
      onError: (error) => {
        setIsDeleting(false);
        dispatch(
          updateToastifyReducer({
            show: true,
            message: errorMessage(error, "We couldn't delete this event."),
            type: "error",
          }),
        );
      },
    });
  };

  return (
    <div className="border-grey-20 mb-4 rounded-xl border bg-white p-1">
      <div className="flex flex-col">
        <div className="relative">
          <FallbackImage
            src={event?.event_image}
            fallbackSrc={images.DEFAULT_EVENT}
            alt="event_1"
            className="laptop:h-57.5 laptop:w-57.5 h-37.5 w-full rounded-lg"
            width={230}
            height={230}
          />
          {draft && (
            <div className="bg-warning absolute top-0 right-0 rounded-tl-none rounded-tr-lg rounded-br-lg rounded-bl-lg p-1 px-2">
              <p className="text-warning-bold text-label text-center font-sans font-semibold">
                Draft
              </p>
            </div>
          )}
        </div>
        {reviewBar && (
          <div
            role="status"
            className={`mt-2 rounded-lg px-2 py-1.5 text-center ${reviewBar.className}`}
          >
            <p className="text-label font-sans font-semibold">{reviewBar.label}</p>
            {reviewBar.note && <p className="text-meta mt-0.5 font-sans">{reviewBar.note}</p>}
          </div>
        )}
        <div className="mt-2 flex justify-between px-2">
          <div className="">
            <p className="tracking-custom laptop:text-body-xl text-body-s max-w-37.5 truncate font-sans leading-6.75 font-semibold">
              {event?.event_name}
            </p>
            <div className="my-2 flex items-center gap-1">
              <CalendarIcon className="h-3 w-3" />
              <p className="text-text-grey laptop:text-body-s text-meta font-sans leading-4.25 font-normal">
                {formatLongDate(event?.start_date, "mid")}
              </p>
              <DotIcon className="w-0.75" />
              <p className="text-text-grey laptop:text-body-s text-meta font-sans leading-4.25 font-normal">
                {formatTime(event?.start_date)}
              </p>
            </div>
          </div>
          <div ref={moreIconRef}>
            <More className="cursor-pointer" onClick={handleMoreIconClick} />
          </div>
          {isModalVisible && modalPosition && (
            <div
              className="absolute z-10 flex flex-col rounded-xl border border-gray-100 bg-white shadow-lg"
              style={{
                top: modalPosition.top,
                left: modalPosition.left,
                minWidth: "190px",
              }}
            >
              {/* Menu Item */}
              <button
                onClick={() => push(routes.EVENT_EDIT(event.id))}
                className="flex w-full items-center gap-2 rounded-t-xl px-4 py-3 text-left text-gray-700 transition-colors hover:bg-gray-50"
              >
                <PencilIcon className="h-4 w-4 text-gray-500" />
                <span className="text-sm font-medium">Edit event</span>
              </button>

              <button
                onClick={() => {
                  setModalVisible(false);
                  shareEvent();
                }}
                className="flex w-full items-center gap-2 px-4 py-3 text-left text-gray-700 transition-colors hover:bg-gray-50"
              >
                <ShareIcon className="h-4 w-4 text-gray-500" />
                <span className="text-sm font-medium">Share event</span>
              </button>

              {/* Go Live - only if draft */}
              {draft && (
                <button
                  onClick={() => publishDraftEvent(event.id)}
                  disabled={loading} // disable while loading
                  className={`flex w-full items-center gap-2 px-4 py-3 text-left transition-colors ${
                    loading
                      ? "cursor-not-allowed bg-green-50 text-green-400"
                      : "text-green-600 hover:bg-green-50"
                  }`}
                >
                  {loading ? (
                    <svg
                      className="h-4 w-4 animate-spin text-green-600"
                      xmlns="http://www.w3.org/2000/svg"
                      fill="none"
                      viewBox="0 0 24 24"
                    >
                      <circle
                        className="opacity-25"
                        cx="12"
                        cy="12"
                        r="10"
                        stroke="currentColor"
                        strokeWidth="4"
                      ></circle>
                      <path
                        className="opacity-75"
                        fill="currentColor"
                        d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"
                      ></path>
                    </svg>
                  ) : (
                    <GoLive className="h-4 w-4 text-green-600" />
                  )}
                  <span className="text-sm font-medium">
                    {loading ? "Going Live..." : "Go Live"}
                  </span>
                </button>
              )}

              {/* Delete */}
              <button
                onClick={() => {
                  setModalVisible(false);
                  setIsDeleting(true);
                }}
                className="flex w-full items-center gap-2 rounded-b-xl px-4 py-3 text-left text-red-600 transition-colors hover:bg-red-50"
              >
                <TrashIcon className="h-4 w-4 text-red-600" />
                <span className="text-sm font-medium">Delete event</span>
              </button>
            </div>
          )}
        </div>
      </div>
      <Dialog open={isDeleting} onOpenChange={setIsDeleting}>
        <DialogContent className="max-w-sm border-0">
          <DialogTitle>Delete event</DialogTitle>
          <DialogDescription>Are you sure you want to delete this event?</DialogDescription>
          <div className="flex gap-3">
            <Button
              variant="outline"
              className="h-12 flex-1 rounded-xl border-0 text-red-600"
              disabled={deleteEventMutation.isPending}
              onClick={deleteEvent}
            >
              Yes, delete
            </Button>
            <Button
              className="bg-gradient-green h-12 flex-1 rounded-xl"
              onClick={() => setIsDeleting(false)}
            >
              No, don&apos;t delete
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default OrganizerEventCard;
