"use client";
import React, { useState } from "react";
import { Button } from "@lemonade/ui";
import { MediaTile } from "@/components/global/MediaTile";
import ReportButton from "@/components/global/ReportButton";
import { OfferPrice } from "@/components/business/OfferPrice";
import OfferFormModal from "@/components/business/Modals/OfferFormModal";
import { useDeleteOfferMutation } from "@/features/business/mutations";
import { useAppDispatch } from "@/redux/hook";
import { updateToastifyReducer } from "@/redux/toastifySlice";
import { errorMessage } from "@/lib/api-error";
import type { BusinessOffer } from "@/interfaces/BusinessInterface";

type OfferListProps = {
  businessId: number | string;
  offers: BusinessOffer[];
  isOwner: boolean;
  // Left out when the viewer cannot book, for example with a job already open.
  onBook?: (offerId: string) => void;
};

export default function OfferList({ businessId, offers, isOwner, onBook }: OfferListProps) {
  const dispatch = useAppDispatch();
  const deleteOffer = useDeleteOfferMutation(businessId);
  // undefined is closed, null is a new offer.
  const [editing, setEditing] = useState<BusinessOffer | null | undefined>(undefined);

  if (!isOwner && offers.length === 0) return null;

  const remove = (offer: BusinessOffer) => {
    if (!window.confirm(`Remove "${offer.title}"?`)) return;
    deleteOffer.mutate(offer.id, {
      onError: (error) =>
        dispatch(
          updateToastifyReducer({
            show: true,
            message: errorMessage(error, "We couldn't remove the offer."),
            type: "error",
          }),
        ),
    });
  };

  return (
    <section aria-label="Offers">
      <div className="flex items-center justify-between gap-3">
        <p className="text-body-l font-semibold">Offers</p>
        {isOwner && (
          <button
            type="button"
            onClick={() => setEditing(null)}
            className="text-light-green text-body-s cursor-pointer font-semibold"
          >
            Add offer
          </button>
        )}
      </div>

      {offers.length === 0 ? (
        <p className="text-text-grey text-body-s mt-2">
          List what you sell with a price, so customers can book it in one step.
        </p>
      ) : (
        <ul className="mt-4 grid gap-3 sm:grid-cols-2">
          {offers.map((offer) => (
            <li
              key={offer.id}
              className="border-mid-grey flex flex-col overflow-hidden rounded-xl border"
            >
              {offer.media.length > 0 && (
                <div className="scrollbar-hide flex snap-x snap-mandatory overflow-x-auto">
                  {offer.media.map((url, index) => (
                    <div
                      key={url}
                      className="relative h-40 w-full shrink-0 snap-center bg-gray-100"
                    >
                      <MediaTile url={url} alt={`${offer.title} ${index + 1}`} />
                    </div>
                  ))}
                </div>
              )}
              <div className="flex flex-1 flex-col gap-2 p-3">
                <p className="text-body-s font-semibold">{offer.title}</p>
                {offer.description && (
                  <p className="text-text-grey text-meta whitespace-pre-line">
                    {offer.description}
                  </p>
                )}
                <OfferPrice offer={offer} />
                <div className="mt-auto flex items-center justify-end gap-4 pt-1">
                  {isOwner ? (
                    <>
                      <button
                        type="button"
                        onClick={() => setEditing(offer)}
                        className="text-light-green text-body-s cursor-pointer font-semibold"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => remove(offer)}
                        className="text-body-s cursor-pointer font-semibold text-red-600"
                      >
                        Remove
                      </button>
                    </>
                  ) : (
                    <>
                      <ReportButton
                        type="business-offers"
                        contentId={String(offer.id)}
                        noun="offer"
                      />
                      {onBook && (
                        <Button
                          className="bg-gradient-green h-auto px-5 py-2"
                          onClick={() => onBook(offer.id)}
                        >
                          <span className="text-body-s text-white">Book</span>
                        </Button>
                      )}
                    </>
                  )}
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}

      {editing !== undefined && (
        <OfferFormModal
          businessId={businessId}
          offer={editing}
          onClose={() => setEditing(undefined)}
        />
      )}
    </section>
  );
}
