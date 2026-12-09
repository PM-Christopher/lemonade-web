"use client";
import React, { useState } from "react";
import dayjs from "dayjs";
import { useDispatch } from "react-redux";
import { Button } from "@lemonade/ui";
import { useConfirmEventHeldMutation, usePayoutHoldQuery } from "@/features/events/payoutHold";
import { useCurrentAdminQuery } from "@/features/authentication/queries";
import { ADMIN_PERMISSIONS } from "@/features/authentication/permissions";
import { naira } from "@/views/transactions/transactionFormat";
import { errorMessage } from "@/lib/api-error";
import { updateToastifyReducer } from "@/redux/toastifySlice";
import type { AppDispatch } from "@/redux/store";

// Held ticket money for an ended event. Confirming releases it to the organiser.
export function PayoutHoldPanel({ eventId, enabled }: { eventId: string; enabled: boolean }) {
  const dispatch = useDispatch<AppDispatch>();
  const { data } = usePayoutHoldQuery(eventId, { enabled });
  const confirm = useConfirmEventHeldMutation(eventId);
  const { data: admin } = useCurrentAdminQuery();
  const [asking, setAsking] = useState(false);
  const canConfirm = admin?.permissions.includes(ADMIN_PERMISSIONS.walletWithdrawalsDecide);

  // Nothing to decide while the event is still running and nothing is held.
  if (!data || (!data.confirmed_at && data.held_minor === 0)) return null;

  const release = () =>
    confirm.mutate(undefined, {
      onSuccess: () =>
        dispatch(updateToastifyReducer({ show: true, message: "Money released", type: "success" })),
      onError: (error) =>
        dispatch(
          updateToastifyReducer({
            show: true,
            message: errorMessage(error, "Couldn't confirm the event."),
            type: "error",
          }),
        ),
      onSettled: () => setAsking(false),
    });

  return (
    <section aria-label="Held ticket money" className="mx-4 mt-4 rounded-xl bg-white p-4 md:mx-5">
      {data.confirmed_at ? (
        <p className="text-sm">
          Confirmed as held on {dayjs(data.confirmed_at).format("D MMM YYYY, h:mm A")}. Ticket money
          is released.
        </p>
      ) : (
        <div className="flex flex-col gap-2 text-sm">
          <p className="font-semibold">{naira(data.held)} of ticket money is held</p>
          <p className="text-gray-500">
            The organiser has not added identity details. {data.checked_in} of {data.attendees}{" "}
            ticket holders were checked in.
          </p>
          {!data.ended && <p className="text-gray-500">The event has not ended yet.</p>}
          {data.ended && canConfirm && !asking && (
            <Button
              className="border-step-color bg-gradient-green h-10 w-fit rounded-xl border px-6 font-semibold text-white"
              onClick={() => setAsking(true)}
            >
              Event happened, release money
            </Button>
          )}
          {asking && (
            <div className="flex flex-wrap items-center gap-2">
              <span>Have you checked that this event really took place?</span>
              <Button
                className="border-step-color bg-gradient-green h-10 rounded-xl border px-6 font-semibold text-white"
                disabled={confirm.isPending}
                onClick={release}
              >
                Yes, release
              </Button>
              <Button
                variant="outline"
                className="border-grey-20 h-10 rounded-xl border bg-white px-5 font-semibold"
                onClick={() => setAsking(false)}
              >
                Not yet
              </Button>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
