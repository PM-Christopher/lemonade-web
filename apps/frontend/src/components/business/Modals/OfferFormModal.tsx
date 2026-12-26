"use client";
import React, { useState } from "react";
import { Button, Dialog, DialogContentBare, DialogTitle, Label, MoneyInput } from "@lemonade/ui";
import { MediaTile } from "@/components/global/MediaTile";
import { useSaveOfferMutation } from "@/features/business/mutations";
import { sharedApi } from "@/features/shared";
import { useAppDispatch } from "@/redux/hook";
import { updateToastifyReducer } from "@/redux/toastifySlice";
import { errorMessage } from "@/lib/api-error";
import type { BusinessOffer } from "@/interfaces/BusinessInterface";

const MAX_MEDIA = 6;
const fieldClass = "bg-light_grey text-body-s w-full rounded-xl border-0 p-3 font-normal";
const toNaira = (kobo: number | null | undefined) => (kobo ? String(kobo / 100) : "");
const toNumber = (value: string) => Number(value.replace(/,/g, ""));

type OfferFormProps = {
  businessId: number | string;
  offer: BusinessOffer | null;
  onClose: () => void;
};

export default function OfferFormModal({ businessId, offer, onClose }: OfferFormProps) {
  const dispatch = useAppDispatch();
  const saveOffer = useSaveOfferMutation(businessId);
  const [title, setTitle] = useState(offer?.title ?? "");
  const [description, setDescription] = useState(offer?.description ?? "");
  const [duration, setDuration] = useState(offer?.duration ?? "");
  const [price, setPrice] = useState(toNaira(offer?.price));
  // An expired discount starts empty so it is not saved again by accident.
  const live = offer?.discount_percent != null ? offer : null;
  const [discount, setDiscount] = useState(toNaira(live?.discount_price));
  const [endsOn, setEndsOn] = useState(live?.discount_ends_at?.slice(0, 10) ?? "");
  const [media, setMedia] = useState<string[]>(offer?.media ?? []);
  const [uploading, setUploading] = useState(false);

  const toast = (message: string, type: "success" | "error") =>
    dispatch(updateToastifyReducer({ show: true, message, type }));

  const upload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files ?? []).slice(0, MAX_MEDIA - media.length);
    event.target.value = "";
    if (files.length === 0) return;

    const formData = new FormData();
    files.forEach((file) => formData.append("files[]", file));
    setUploading(true);
    try {
      const result = await sharedApi.uploadMultipleFiles(formData);
      setMedia((current) => [...current, ...result.images].slice(0, MAX_MEDIA));
    } catch (error) {
      toast(errorMessage(error, "We couldn't upload that file."), "error");
    } finally {
      setUploading(false);
    }
  };

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    saveOffer.mutate(
      {
        offerId: offer?.id,
        data: {
          title: title.trim(),
          description: description.trim() || null,
          duration: duration.trim() || null,
          price: toNumber(price),
          discount_price: discount ? toNumber(discount) : null,
          discount_ends_at: discount && endsOn ? `${endsOn} 23:59:59` : null,
          media,
        },
      },
      {
        onSuccess: () => {
          toast("Offer saved", "success");
          onClose();
        },
        onError: (error) => toast(errorMessage(error, "We couldn't save the offer."), "error"),
      },
    );
  };

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContentBare className="w-[95vw] max-w-lg gap-0 border-0 bg-white p-0">
        <form onSubmit={submit} className="flex max-h-[90vh] flex-col gap-4 overflow-y-auto p-6">
          <DialogTitle className="text-body-xl font-semibold">
            {offer ? "Edit offer" : "Add offer"}
          </DialogTitle>

          <div className="grid gap-2">
            <Label htmlFor="offer-title">Name</Label>
            <input
              id="offer-title"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              maxLength={80}
              required
              className={fieldClass}
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="offer-description">What the customer gets</Label>
            <textarea
              id="offer-description"
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              maxLength={500}
              className={`${fieldClass} h-24 resize-none`}
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="offer-duration">How long it takes (optional)</Label>
            <input
              id="offer-duration"
              value={duration}
              onChange={(event) => setDuration(event.target.value)}
              maxLength={60}
              placeholder="e.g. 2 hours, 3 days"
              className={fieldClass}
            />
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="grid gap-2">
              <Label htmlFor="offer-price">Price (₦)</Label>
              <MoneyInput
                id="offer-price"
                value={price}
                onValueChange={setPrice}
                className={fieldClass}
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="offer-discount">Discount price (optional)</Label>
              <MoneyInput
                id="offer-discount"
                value={discount}
                onValueChange={setDiscount}
                className={fieldClass}
              />
            </div>
          </div>
          {discount && (
            <div className="grid gap-2">
              <Label htmlFor="offer-ends">Discount ends (optional)</Label>
              <input
                id="offer-ends"
                type="date"
                value={endsOn}
                onChange={(event) => setEndsOn(event.target.value)}
                className={fieldClass}
              />
            </div>
          )}

          <div className="grid gap-2">
            <Label htmlFor="offer-media">Photos and videos (up to {MAX_MEDIA})</Label>
            <input
              id="offer-media"
              type="file"
              multiple
              accept="image/jpeg,image/png,video/mp4,video/webm,video/quicktime"
              onChange={upload}
              disabled={uploading || media.length >= MAX_MEDIA}
              className="text-body-s"
            />
            {uploading && <p className="text-text-grey text-meta">Uploading...</p>}
            {media.length > 0 && (
              <ul className="flex flex-wrap gap-2">
                {media.map((url, index) => (
                  <li key={url} className="relative h-24 w-24 overflow-hidden rounded-lg">
                    <MediaTile url={url} alt={`Upload ${index + 1}`} />
                    <button
                      type="button"
                      aria-label={`Remove upload ${index + 1}`}
                      onClick={() => setMedia((current) => current.filter((item) => item !== url))}
                      className="absolute top-1 right-1 flex h-6 w-6 items-center justify-center rounded-full bg-white font-bold text-red-500 shadow"
                    >
                      ×
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="flex justify-end gap-3">
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button
              type="submit"
              className="bg-gradient-green"
              disabled={!title.trim() || !price || uploading || saveOffer.isPending}
            >
              <span className="text-white">Save offer</span>
            </Button>
          </div>
        </form>
      </DialogContentBare>
    </Dialog>
  );
}
