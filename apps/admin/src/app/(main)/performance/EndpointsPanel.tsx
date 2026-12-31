import React, { useState } from "react";
import PaginationComp from "@/components/global/Pagination";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@lemonade/ui";
import type { PerformanceFilters } from "@/features/performance/api";
import { usePerformanceEndpointsQuery } from "@/features/performance/queries";
import { RatingBadge } from "@/components/performance/RatingBadge";
import { BOTTLENECK_LABELS, formatBytes, formatMs } from "@/components/performance/format";

const PER_PAGE = 10;
const HEADERS = [
  "ENDPOINT",
  "REQUESTS",
  "AVERAGE",
  "SLOWEST 5%",
  "DATABASE",
  "QUERIES",
  "REPEATED",
  "SIZE",
  "SLOWED BY",
  "RATING",
];
const SORTS = [
  { key: "impact", label: "Biggest total cost" },
  { key: "p95", label: "Slowest 5%" },
  { key: "avg_ms", label: "Slowest average" },
  { key: "queries", label: "Most queries" },
  { key: "requests", label: "Most requests" },
] as const;

export function EndpointsPanel({ filters }: { filters: PerformanceFilters }) {
  const [page, setPage] = useState(1);
  const [sort, setSort] = useState<string>("impact");
  const { data, isLoading, isFetching } = usePerformanceEndpointsQuery({
    ...filters,
    page,
    per_page: PER_PAGE,
    sort,
  });
  const rows = data?.endpoints ?? [];
  const total = data?.meta.total ?? 0;

  return (
    <div className="flex flex-col gap-3">
      <div className="w-52">
        <Select
          value={sort}
          onValueChange={(value) => {
            setSort(value);
            setPage(1);
          }}
        >
          <SelectTrigger aria-label="Sort endpoints" className="h-10 w-full rounded-xl">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {SORTS.map((s) => (
              <SelectItem key={s.key} value={s.key}>
                {s.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <div className="border-grey-20 overflow-x-auto rounded-xl border bg-white">
        <table className="min-w-full table-auto border-collapse">
          <thead>
            <tr className="bg-mid-grey">
              {HEADERS.map((h) => (
                <th
                  key={h}
                  className="font-semiBold text-text-grey text-meta p-4 text-left leading-normal whitespace-nowrap"
                >
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className={isFetching && !isLoading ? "opacity-60" : ""}>
            {rows.length > 0 ? (
              rows.map((r) => (
                <tr key={`${r.method} ${r.endpoint}`} className="border-grey-20 border-b">
                  <td className="min-w-64 p-4 text-sm">
                    <p className="font-medium [overflow-wrap:anywhere]">{r.endpoint}</p>
                    <p className="text-text-grey text-meta">
                      {r.method} · {r.type}
                    </p>
                  </td>
                  <td className="p-4 text-sm">{r.requests}</td>
                  <td className="p-4 text-sm whitespace-nowrap">{formatMs(r.avg_ms)}</td>
                  <td className="p-4 text-sm whitespace-nowrap">{formatMs(r.p95_ms)}</td>
                  <td className="p-4 text-sm whitespace-nowrap">{formatMs(r.avg_db_ms)}</td>
                  <td className="p-4 text-sm">{r.avg_queries}</td>
                  <td className="p-4 text-sm">{r.duplicate_queries}</td>
                  <td className="p-4 text-sm whitespace-nowrap">
                    {formatBytes(r.avg_response_bytes)}
                  </td>
                  <td className="p-4 text-sm whitespace-nowrap">
                    {BOTTLENECK_LABELS[r.bottleneck]}
                  </td>
                  <td className="p-4">
                    <RatingBadge rating={r.rating} />
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={HEADERS.length} className="p-10 text-center text-sm text-gray-500">
                  {isLoading ? "Loading..." : "No requests recorded in this window."}
                </td>
              </tr>
            )}
          </tbody>
        </table>
        <PaginationComp
          currentPage={page}
          totalPages={Math.max(1, Math.ceil(total / PER_PAGE))}
          onPageChange={setPage}
          perPage={PER_PAGE}
        />
      </div>
    </div>
  );
}
