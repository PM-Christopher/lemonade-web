import React from "react";
import type { Rating } from "@/features/performance/api";
import { RATING_LABELS, RATING_STYLES } from "./format";

export function RatingBadge({ rating }: { rating: Rating }) {
  return (
    <span
      className={`rounded-full px-2 py-0.5 text-xs font-medium whitespace-nowrap ${RATING_STYLES[rating]}`}
    >
      {RATING_LABELS[rating]}
    </span>
  );
}
