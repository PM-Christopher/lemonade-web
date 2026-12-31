import React from "react";
import type { PerformanceFilters } from "@/features/performance/api";
import { useSlowQueriesQuery } from "@/features/performance/queries";
import { formatMs } from "@/components/performance/format";

export function QueriesPanel({ filters }: { filters: PerformanceFilters }) {
  const { data, isLoading } = useSlowQueriesQuery(filters);
  const queries = data?.queries ?? [];

  if (isLoading) return <p className="text-text-grey text-body-s">Loading...</p>;
  if (queries.length === 0) {
    return (
      <p className="text-text-grey text-body-s rounded-xl bg-white p-8 text-center">
        No slow or repeated queries in this window.
      </p>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      <p className="text-text-grey text-body-s">
        Query shapes ranked by total time. Values are replaced with ?, so nothing personal is
        stored. Slow means over {data?.threshold_ms} ms.
      </p>
      {queries.map((q) => (
        <div key={q.fingerprint} className="shadow-card-shadow rounded-xl bg-white p-4">
          <code className="bg-light-grey block rounded-lg p-3 text-xs break-all whitespace-pre-wrap">
            {q.sql}
          </code>
          <dl className="text-body-s mt-3 grid grid-cols-2 gap-3 md:grid-cols-5">
            <div>
              <dt className="text-text-grey text-meta">Total time</dt>
              <dd className="font-medium">{formatMs(q.total_ms)}</dd>
            </div>
            <div>
              <dt className="text-text-grey text-meta">Average</dt>
              <dd className="font-medium">{formatMs(q.avg_ms)}</dd>
            </div>
            <div>
              <dt className="text-text-grey text-meta">Slowest</dt>
              <dd className="font-medium">{formatMs(q.max_ms)}</dd>
            </div>
            <div>
              <dt className="text-text-grey text-meta">Times run</dt>
              <dd className="font-medium">
                {q.occurrences} in {q.requests} requests
              </dd>
            </div>
            <div>
              <dt className="text-text-grey text-meta">Most in one request</dt>
              <dd className="font-medium">{q.max_per_request}</dd>
            </div>
          </dl>
          {q.endpoints.length > 0 && (
            <p className="text-text-grey text-meta mt-2 break-all">
              Seen on: {q.endpoints.join(", ")}
            </p>
          )}
        </div>
      ))}
    </div>
  );
}
