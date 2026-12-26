"use client";
import React from "react";
import { Users } from "lucide-react";
import useDebounce from "@/hooks/useDebounce";
import { useReachEstimateQuery } from "@/features/campaigns/queries";

const people = new Intl.NumberFormat("en-NG");

/** Tells the advertiser roughly how many people a total spend over some days will reach. */
export function ReachEstimate({ amount, days }: { amount: number; days: number }) {
  // Wait for typing to settle so each keystroke is not a request.
  const { debouncedValue: settledAmount } = useDebounce(amount, 400);
  const { debouncedValue: settledDays } = useDebounce(days, 400);
  const { data } = useReachEstimateQuery(settledAmount, settledDays);

  if (!data || amount <= 0 || days < 1) return null;

  return (
    <div className="bg-light-green-50 text-body-s flex items-center gap-2 rounded-xl p-3">
      <Users className="text-light-green h-4 w-4 shrink-0" aria-hidden="true" />
      <p>
        This should reach about{" "}
        <span className="font-semibold">
          {people.format(data.low)} to {people.format(data.high)} people
        </span>
        . It is a guide, not a promise.
      </p>
    </div>
  );
}
