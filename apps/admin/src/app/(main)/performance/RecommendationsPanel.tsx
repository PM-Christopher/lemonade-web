import React from "react";
import { useDispatch } from "react-redux";
import { updateToastifyReducer } from "@/redux/toastifySlice";
import { SubmitButton } from "@/components/global/SubmitButton";
import type { Finding, PerformanceFilters } from "@/features/performance/api";
import { useRecommendationsQuery } from "@/features/performance/queries";
import { useAnalyzeMutation } from "@/features/performance/mutations";
import { formatMs } from "@/components/performance/format";

const IMPACT_STYLES: Record<Finding["impact"], string> = {
  high: "bg-red-100 text-red-800",
  medium: "bg-yellow-100 text-yellow-800",
  low: "bg-gray-100 text-gray-700",
};

export function RecommendationsPanel({
  filters,
  canRun,
}: {
  filters: PerformanceFilters;
  canRun: boolean;
}) {
  const { data, isLoading } = useRecommendationsQuery(filters);
  const analyze = useAnalyzeMutation();
  const dispatch = useDispatch();
  const findings = data?.findings ?? [];

  const saveReport = () =>
    analyze.mutate(filters, {
      onSuccess: () =>
        dispatch(updateToastifyReducer({ show: true, message: "Analysis saved", type: "success" })),
      onError: () =>
        dispatch(
          updateToastifyReducer({
            show: true,
            message: "Could not save the analysis",
            type: "error",
          }),
        ),
    });

  if (isLoading) return <p className="text-text-grey text-body-s">Loading...</p>;

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-text-grey text-body-s">
          Ranked by the time they could save. These are suggestions from the recorded requests.
          Nothing is changed for you.
        </p>
        {canRun && (
          <form
            onSubmit={(event) => {
              event.preventDefault();
              saveReport();
            }}
          >
            <SubmitButton
              loading={analyze.isPending}
              title="Save this analysis"
              classes="flex h-10 items-center justify-center rounded-xl px-4"
            />
          </form>
        )}
      </div>
      {data?.notes.map((note) => (
        <p key={note} className="text-body-s rounded-lg bg-yellow-50 p-3 text-yellow-900">
          {note}
        </p>
      ))}
      {findings.length === 0 ? (
        <p className="text-text-grey text-body-s rounded-xl bg-white p-8 text-center">
          Nothing to fix in this window.
        </p>
      ) : (
        findings.map((f, i) => (
          <div
            key={`${f.type}-${f.endpoint}-${i}`}
            className="shadow-card-shadow rounded-xl bg-white p-4"
          >
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`rounded-full px-2 py-0.5 text-xs font-medium ${IMPACT_STYLES[f.impact]}`}
              >
                {f.impact} impact
              </span>
              <span className="bg-mid-grey rounded-full px-2 py-0.5 text-xs">
                {f.type.replace(/-/g, " ")}
              </span>
              <span className="bg-mid-grey rounded-full px-2 py-0.5 text-xs">{f.layer}</span>
              <span className="text-text-grey text-meta">
                About {formatMs(f.estimated_savings_ms)} saved · {f.confidence} confidence
              </span>
            </div>
            <p className="text-body-s mt-2 font-medium break-all">{f.endpoint}</p>
            <p className="text-body-s mt-1">{f.problem}</p>
            <p className="text-body-s text-text-grey mt-1">Fix: {f.recommendation}</p>
          </div>
        ))
      )}
    </div>
  );
}
