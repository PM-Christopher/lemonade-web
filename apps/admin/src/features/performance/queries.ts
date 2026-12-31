import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { performanceApi, type BenchmarkSummary, type PerformanceFilters } from "./api";

export const performanceKeys = {
  all: () => ["performance"] as const,
  summary: (f: PerformanceFilters) => [...performanceKeys.all(), "summary", f] as const,
  endpoints: (f: object) => [...performanceKeys.all(), "endpoints", f] as const,
  slowEndpoints: (f: PerformanceFilters) =>
    [...performanceKeys.all(), "slow-endpoints", f] as const,
  slowQueries: (f: PerformanceFilters) => [...performanceKeys.all(), "slow-queries", f] as const,
  trends: (f: object) => [...performanceKeys.all(), "trends", f] as const,
  recommendations: (f: PerformanceFilters) => [...performanceKeys.all(), "recs", f] as const,
  benchmarks: () => [...performanceKeys.all(), "benchmarks"] as const,
  benchmark: (id: string | null, compareTo?: string) =>
    [...performanceKeys.all(), "benchmark", id, compareTo ?? null] as const,
};

// These are heavy reads over many rows, so they stay fresh for a minute.
const STALE = 60_000;

export const usePerformanceSummaryQuery = (f: PerformanceFilters) =>
  useQuery({
    queryKey: performanceKeys.summary(f),
    queryFn: () => performanceApi.summary(f),
    staleTime: STALE,
  });

export const usePerformanceEndpointsQuery = (
  f: PerformanceFilters & { page: number; per_page: number; sort: string },
) =>
  useQuery({
    queryKey: performanceKeys.endpoints(f),
    queryFn: () => performanceApi.endpoints(f),
    staleTime: STALE,
    placeholderData: keepPreviousData,
  });

export const useSlowEndpointsQuery = (f: PerformanceFilters, enabled: boolean) =>
  useQuery({
    queryKey: performanceKeys.slowEndpoints(f),
    queryFn: () => performanceApi.slowEndpoints(f),
    staleTime: STALE,
    enabled,
  });

export const useSlowQueriesQuery = (f: PerformanceFilters) =>
  useQuery({
    queryKey: performanceKeys.slowQueries(f),
    queryFn: () => performanceApi.slowQueries(f),
    staleTime: STALE,
  });

export const useTrendsQuery = (f: PerformanceFilters & { interval: "hour" | "day" }) =>
  useQuery({
    queryKey: performanceKeys.trends(f),
    queryFn: () => performanceApi.trends(f),
    staleTime: STALE,
    placeholderData: keepPreviousData,
  });

export const useRecommendationsQuery = (f: PerformanceFilters) =>
  useQuery({
    queryKey: performanceKeys.recommendations(f),
    queryFn: () => performanceApi.recommendations(f),
    staleTime: STALE,
  });

// Polls while any benchmark is still waiting or running.
export const useBenchmarksQuery = () =>
  useQuery({
    queryKey: performanceKeys.benchmarks(),
    queryFn: performanceApi.benchmarks,
    refetchInterval: (query) =>
      query.state.data?.benchmarks.some(
        (b: BenchmarkSummary) => b.status === "pending" || b.status === "running",
      )
        ? 3000
        : false,
  });

export const useBenchmarkQuery = (id: string | null, compareTo?: string) =>
  useQuery({
    queryKey: performanceKeys.benchmark(id, compareTo),
    queryFn: () => performanceApi.benchmark(id as string, compareTo),
    enabled: Boolean(id),
    staleTime: 15_000,
  });
