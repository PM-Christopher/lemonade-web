"use client";
import React, { useMemo, useState } from "react";
import dayjs from "dayjs";
import { PillTabs, type PillTabItem } from "@/components/global/PillTabs";
import { StatCard } from "@/components/performance/StatCard";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@lemonade/ui";
import { ADMIN_PERMISSIONS } from "@/features/authentication/permissions";
import { useHasPermission } from "@/features/authentication/queries";
import type { EndpointType, PerformanceFilters } from "@/features/performance/api";
import { usePerformanceSummaryQuery, useTrendsQuery } from "@/features/performance/queries";
import { TrendChart } from "@/components/performance/TrendChart";
import {
  RATING_LABELS,
  RATING_STYLES,
  WINDOWS,
  formatBytes,
  formatMs,
} from "@/components/performance/format";
import { EndpointsPanel } from "./EndpointsPanel";
import { QueriesPanel } from "./QueriesPanel";
import { RecommendationsPanel } from "./RecommendationsPanel";
import { BenchmarksPanel } from "./BenchmarksPanel";

type Tab = "overview" | "endpoints" | "queries" | "recommendations" | "benchmarks";

const TABS: readonly PillTabItem<Tab>[] = [
  { key: "overview", label: "Overview" },
  { key: "endpoints", label: "Endpoints" },
  { key: "queries", label: "Slow queries" },
  { key: "recommendations", label: "Recommendations" },
  { key: "benchmarks", label: "Benchmarks" },
];

const ANY = "any";

// How fast the API is, which endpoints and queries cost the most, and what to fix first.
function PerformanceClient() {
  const [tab, setTab] = useState<Tab>("overview");
  const [windowKey, setWindowKey] = useState<string>("7d");
  const [type, setType] = useState<string>(ANY);
  const canRun = useHasPermission(ADMIN_PERMISSIONS.performanceRun);

  const filters: PerformanceFilters = useMemo(() => {
    const hours = WINDOWS.find((w) => w.key === windowKey)?.hours ?? 168;
    return {
      from: dayjs().subtract(hours, "hour").format("YYYY-MM-DD HH:mm:ss"),
      type: type === ANY ? undefined : (type as EndpointType),
    };
    // Re-evaluated when the window or type changes, so the query key stays stable between renders.
  }, [windowKey, type]);

  return (
    <section className="mt-6 flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3 px-5">
        <div>
          <p className="font-semiBold text-body-l">API performance</p>
          <p className="text-text-grey text-body-s">
            Response times and queries for every request the API handles.
          </p>
        </div>
        {tab !== "benchmarks" && (
          <div className="flex flex-wrap items-center gap-3">
            <div className="w-44 shrink-0">
              <Select value={windowKey} onValueChange={setWindowKey}>
                <SelectTrigger aria-label="Time window" className="h-10 w-full rounded-xl">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {WINDOWS.map((w) => (
                    <SelectItem key={w.key} value={w.key}>
                      {w.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="w-48 shrink-0">
              <Select value={type} onValueChange={setType}>
                <SelectTrigger aria-label="Endpoint type" className="h-10 w-full rounded-xl">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={ANY}>User and admin</SelectItem>
                  <SelectItem value="user">User endpoints</SelectItem>
                  <SelectItem value="admin">Admin endpoints</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        )}
      </div>
      <div className="px-5">
        <PillTabs items={TABS} active={tab} onChange={setTab} ariaLabel="Performance sections" />
      </div>
      <div className="px-5 pb-8">
        {tab === "overview" && <OverviewPanel filters={filters} windowKey={windowKey} />}
        {tab === "endpoints" && <EndpointsPanel filters={filters} />}
        {tab === "queries" && <QueriesPanel filters={filters} />}
        {tab === "recommendations" && <RecommendationsPanel filters={filters} canRun={canRun} />}
        {tab === "benchmarks" && <BenchmarksPanel canRun={canRun} />}
      </div>
    </section>
  );
}

function OverviewPanel({ filters, windowKey }: { filters: PerformanceFilters; windowKey: string }) {
  const { data: summary, isLoading } = usePerformanceSummaryQuery(filters);
  const { data: trends } = useTrendsQuery({
    ...filters,
    interval: windowKey === "24h" ? "hour" : "day",
  });

  if (isLoading) return <p className="text-text-grey text-body-s">Loading...</p>;
  if (!summary || summary.requests === 0) {
    return (
      <p className="text-text-grey text-body-s rounded-xl bg-white p-8 text-center">
        No requests recorded in this window yet. Records appear as people use the app.
      </p>
    );
  }

  const ratingTotal = Object.values(summary.ratings).reduce((a, b) => a + b, 0) || 1;

  return (
    <div className="flex flex-col gap-5">
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard title="Requests" value={summary.requests} />
        <StatCard
          title="Average response"
          value={formatMs(summary.response_ms.avg)}
          hint={`Median ${formatMs(summary.response_ms.p50)}`}
        />
        <StatCard
          title="Slowest 5% take over"
          value={formatMs(summary.response_ms.p95)}
          hint={`Slowest ${formatMs(summary.response_ms.max)}`}
        />
        <StatCard title="Average queries" value={summary.avg_queries} hint="Per request" />
        <StatCard
          title="Database time"
          value={formatMs(summary.avg_db_ms)}
          hint="Average per request"
        />
        <StatCard
          title="Application time"
          value={formatMs(summary.avg_app_ms)}
          hint="Code, outside the database"
        />
        <StatCard
          title="Repeated queries"
          value={summary.duplicate_queries}
          hint={`${summary.requests_with_n_plus_one} requests with an N+1 pattern`}
        />
        <StatCard title={`Queries over ${summary.slow_query_ms} ms`} value={summary.slow_queries} />
        <StatCard
          title="Server errors"
          value={summary.server_errors}
          hint={`${summary.client_errors} client errors`}
        />
        <StatCard title="Average response size" value={formatBytes(summary.avg_response_bytes)} />
        <StatCard
          title="Average memory"
          value={formatBytes(summary.avg_memory_bytes)}
          hint={`Peak ${formatBytes(summary.peak_memory_bytes)}`}
        />
        <StatCard
          title="Cache hits"
          value={
            summary.cache_hit_ratio === null
              ? "N/A"
              : `${Math.round(summary.cache_hit_ratio * 100)}%`
          }
        />
      </div>

      <div className="shadow-card-shadow rounded-xl bg-white p-4">
        <p className="font-semiBold text-body-s mb-1">Response time</p>
        <TrendChart points={trends?.points ?? []} />
      </div>

      <div className="shadow-card-shadow rounded-xl bg-white p-4">
        <p className="font-semiBold text-body-s mb-1">How requests rate</p>
        <p className="text-text-grey text-meta mb-3">
          Under {summary.targets.excellent} ms is excellent, under {summary.targets.good} ms good,
          under {summary.targets.investigate} ms needs a look, under {summary.targets.slow} ms slow,
          and anything above is critical.
        </p>
        <div
          className="flex h-3 overflow-hidden rounded-full bg-gray-100"
          role="img"
          aria-label="Share of requests by rating"
        >
          {(Object.keys(summary.ratings) as Array<keyof typeof summary.ratings>).map((key) => (
            <div
              key={key}
              className={RATING_STYLES[key].split(" ")[0]}
              style={{ width: `${(summary.ratings[key] / ratingTotal) * 100}%` }}
            />
          ))}
        </div>
        <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-1">
          {(Object.keys(summary.ratings) as Array<keyof typeof summary.ratings>).map((key) => (
            <li key={key} className="text-body-s flex items-center gap-2">
              <span
                className={`inline-block h-2.5 w-2.5 rounded-full ${RATING_STYLES[key].split(" ")[0]}`}
              />
              {RATING_LABELS[key]}: {summary.ratings[key]}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

export default PerformanceClient;
