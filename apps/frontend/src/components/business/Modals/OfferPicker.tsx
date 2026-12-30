"use client";
import { textareaClass } from "@/lib/ui-classes";
import React, { useState } from "react";
import { Button } from "@lemonade/ui";
import { OfferPrice } from "@/components/business/OfferPrice";
import { useRequestOfferMutation } from "@/features/business/mutations";
import { useAppDispatch } from "@/redux/hook";
import { updateToastifyReducer } from "@/redux/toastifySlice";
import { errorMessage } from "@/lib/api-error";
import type { BusinessOffer } from "@/interfaces/BusinessInterface";

type OfferPickerProps = {
  businessId: number | string;
  offers: BusinessOffer[];
  initialOfferId?: string | null;
  onSent: () => void;
  onCustom: () => void;
};

export default function OfferPicker({
  businessId,
  offers,
  initialOfferId,
  onSent,
  onCustom,
}: OfferPickerProps) {
  const dispatch = useAppDispatch();
  const requestOffer = useRequestOfferMutation(businessId);
  const [selected, setSelected] = useState(initialOfferId ?? null);
  const [note, setNote] = useState("");

  const toast = (message: string, type: "success" | "error") =>
    dispatch(updateToastifyReducer({ show: true, message, type }));

  const send = () => {
    if (!selected) return;
    requestOffer.mutate(
      { offer_id: selected, additional_information: note.trim() },
      {
        onSuccess: () => {
          toast("Order placed", "success");
          onSent();
        },
        onError: (error) => toast(errorMessage(error, "We couldn't place your order."), "error"),
      },
    );
  };

  return (
    <div className="mt-6 flex flex-col gap-4">
      <fieldset className="flex flex-col gap-2">
        <legend className="text-text-grey text-label mb-2">Choose a fixed offer</legend>
        {offers.map((offer) => (
          <label
            key={offer.id}
            className={`flex cursor-pointer items-start gap-3 rounded-xl border p-3 ${
              selected === offer.id ? "border-light-green bg-light-green-50" : "border-mid-grey"
            }`}
          >
            <input
              type="radio"
              name="offer"
              checked={selected === offer.id}
              onChange={() => setSelected(offer.id)}
              className="mt-1"
            />
            <span className="min-w-0">
              <span className="text-body-s block font-semibold">{offer.title}</span>
              <OfferPrice offer={offer} />
              {offer.duration && (
                <span className="text-text-grey text-meta block">Takes {offer.duration}</span>
              )}
              {selected === offer.id && offer.description && (
                <span className="text-text-grey text-meta mt-1 block whitespace-pre-line">
                  {offer.description}
                </span>
              )}
            </span>
          </label>
        ))}
      </fieldset>

      <textarea
        aria-label="Add a note"
        placeholder="Add a note (optional)"
        value={note}
        onChange={(event) => setNote(event.target.value)}
        maxLength={200}
        className={`${textareaClass} h-20 resize-none`}
      />

      <p className="text-text-grey text-meta">
        The business confirms it is available first. You only pay after they accept.
      </p>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-text-grey text-body-s max-w-xs">
          If you have a different offer, go ahead and{" "}
          <button
            type="button"
            onClick={onCustom}
            className="text-light-green cursor-pointer font-semibold"
          >
            request an offer
          </button>
          .
        </p>
        <Button
          variant="brand"
          type="button"

          onClick={send}
          disabled={!selected || requestOffer.isPending}
        >
          <span className="text-white">Place order</span>
        </Button>
      </div>
    </div>
  );
}
