"use client";
import React, { useState } from "react";
import { Dialog, DialogContentBare, DialogTitle } from "@lemonade/ui";
import CloseIcon from "@/images/icons/close.svg";
import { PlaceFilter, type Place } from "@/components/global/PlaceFilter";
import { useTribeCategoriesQuery } from "@/features/tribes/queries";
import { primaryButtonClass } from "@/lib/ui-classes";

export interface TribeFilters {
  category: string;
  pricing: "" | "free" | "paid";
  place: Place;
}

export const NO_TRIBE_FILTERS: TribeFilters = { category: "", pricing: "", place: {} };

export const hasTribeFilters = (filters: TribeFilters) =>
  Boolean(filters.category || filters.pricing || filters.place.state || filters.place.area);

const SELECT_CLASS = "bg-light_grey text-body-s h-10 w-full min-w-0 rounded-xl border-0 px-2";

function Chip({
  label,
  selected,
  onClick,
}: {
  label: string;
  selected: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onClick}
      className={`text-body-s w-fit cursor-pointer rounded-xl px-4 py-3 font-normal ${
        selected ? "bg-gradient-green-2 text-black" : "bg-light_grey text-text-grey"
      }`}
    >
      {label}
    </button>
  );
}

/** Interest, price and place filters for tribes, in the same style as the event filter. */
export default function TribeFilterModal({
  isOpen,
  toggle,
  value,
  onApply,
}: {
  isOpen: boolean;
  toggle: () => void;
  value: TribeFilters;
  onApply: (filters: TribeFilters) => void;
}) {
  const [draft, setDraft] = useState<TribeFilters>(value);
  const categories = useTribeCategoriesQuery().data?.categories ?? [];

  const apply = () => {
    onApply(draft);
    toggle();
  };

  const reset = () => {
    setDraft(NO_TRIBE_FILTERS);
    onApply(NO_TRIBE_FILTERS);
    toggle();
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && toggle()}>
      <DialogContentBare
        onOpenAutoFocus={(event) => event.preventDefault()}
        className="h-dvh w-full max-w-none content-start gap-0 overflow-y-auto border-0 bg-white p-0 shadow-none sm:h-auto sm:max-h-[90dvh] sm:max-w-120 sm:rounded-xl"
      >
        <div className="flex min-h-dvh flex-col gap-5 p-4 sm:min-h-0 sm:p-6">
          <div className="flex items-center justify-between gap-3">
            <DialogTitle className="text-body-l font-semibold tracking-normal">
              Filter tribes
            </DialogTitle>
            <button type="button" aria-label="Close" onClick={toggle} className="cursor-pointer">
              <CloseIcon />
            </button>
          </div>

          <div className="flex flex-col gap-2">
            <p className="text-body-s font-semibold">Interest</p>
            <select
              aria-label="Filter by interest"
              className={SELECT_CLASS}
              value={draft.category}
              onChange={(event) => setDraft({ ...draft, category: event.target.value })}
            >
              <option value="">All interests</option>
              {categories.map((item) => (
                <option key={item.name} value={item.name}>
                  {item.name}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-col gap-2">
            <p className="text-body-s font-semibold">Price</p>
            <div className="flex flex-wrap gap-2">
              {(
                [
                  ["", "Free and paid"],
                  ["free", "Free"],
                  ["paid", "Paid"],
                ] as const
              ).map(([key, label]) => (
                <Chip
                  key={key}
                  label={label}
                  selected={draft.pricing === key}
                  onClick={() => setDraft({ ...draft, pricing: key })}
                />
              ))}
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <p className="text-body-s font-semibold">Place</p>
            <PlaceFilter
              value={draft.place}
              onChange={(place) => setDraft({ ...draft, place })}
              className={SELECT_CLASS}
            />
          </div>

          <div className="mt-auto flex gap-3 pt-2">
            <button
              type="button"
              onClick={reset}
              className="text-body-s border-light-grey-50 h-10 flex-1 cursor-pointer rounded-xl border font-semibold"
            >
              Clear
            </button>
            <button type="button" onClick={apply} className={`${primaryButtonClass} flex-1`}>
              Show tribes
            </button>
          </div>
        </div>
      </DialogContentBare>
    </Dialog>
  );
}
