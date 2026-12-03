"use client";
import React from "react";
import dayjs from "dayjs";
import { useFeatureTribeMutation } from "@/features/tribes/mutations";

const DURATIONS = [7, 30];

/** Puts a tribe in the featured circles on the homepage, or takes it out. */
export default function FeatureTribeControl({
  id,
  featuredUntil,
}: {
  id: string;
  featuredUntil?: string | null;
}) {
  const feature = useFeatureTribeMutation(id);

  return (
    <section aria-label="Featured placement" className="w-full rounded-lg bg-white p-4">
      <p className="text-body-l font-medium">Featured placement</p>
      <p className="text-text-grey text-meta">
        {featuredUntil
          ? `Featured until ${dayjs(featuredUntil).format("DD MMM, YYYY")}`
          : "Not featured"}
      </p>
      <div className="mt-3 flex flex-wrap gap-2">
        {DURATIONS.map((days) => (
          <button
            key={days}
            type="button"
            disabled={feature.isPending}
            onClick={() => feature.mutate(days)}
            className="bg-gradient-green text-body-s rounded-full px-4 py-2 font-medium text-white disabled:opacity-50"
          >
            Feature {days} days
          </button>
        ))}
        {featuredUntil && (
          <button
            type="button"
            disabled={feature.isPending}
            onClick={() => feature.mutate(0)}
            className="text-body-s rounded-full border border-gray-300 px-4 py-2 font-medium disabled:opacity-50"
          >
            Remove
          </button>
        )}
      </div>
      {feature.isError && (
        <p role="alert" className="text-meta mt-2 text-red-600">
          Could not update the placement. Check you have permission and try again.
        </p>
      )}
    </section>
  );
}
