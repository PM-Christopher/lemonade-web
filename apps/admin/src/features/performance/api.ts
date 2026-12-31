// Endpoints for the API performance screens over the BFF transport (browserApi).
import { browserApi } from "@/lib/browser-api";
import { adminPerformanceRoutes, buildPath } from "@lemonade/api-types/generated";

export type Rating = "excellent" | "good" | "needs-investigation" | "slow" | "critical";
export type Bottleneck = "database" | "application" | "external-service" | "mixed" | "none";
export type EndpointType = "user" | "admin";

export interface PerformanceFilters {
  from?: string;
  to?: string;
  type?: EndpointType;
  endpoint?: string;
  method?: string;
}

export interface PerformanceSummary {
  requests: number;
  response_ms: {
    avg: number;
    p50: number | null;
    p95: number | null;
    p99: number | null;
    max: number;
  };
  avg_db_ms: number;
  avg_app_ms: number;
  avg_external_ms: number;
  avg_queries: number;
  slow_queries: number;
  duplicate_queries: number;
  requests_with_n_plus_one: number;
  server_errors: number;
  client_errors: number;
  avg_memory_bytes: number;
  peak_memory_bytes: number;
  avg_response_bytes: number;
  cache_hit_ratio: number | null;
  ratings: Record<Rating, number>;
  by_type: Partial<Record<EndpointType, { requests: number; avg_ms: number; avg_queries: number }>>;
  targets: { excellent: number; good: number; investigate: number; slow: number };
  slow_query_ms: number;
}

export interface EndpointRow {
  endpoint: string;
  method: string;
  type: EndpointType;
  requests: number;
  avg_ms: number;
  p50_ms: number | null;
  p95_ms: number | null;
  max_ms: number;
  avg_db_ms: number;
  avg_app_ms: number;
  avg_external_ms: number;
  avg_queries: number;
  slow_queries: number;
  duplicate_queries: number;
  requests_with_n_plus_one: number;
  server_errors: number;
  avg_response_bytes: number;
  rating: Rating;
  bottleneck: Bottleneck;
  impact_ms: number;
}

export interface EndpointsResponse {
  endpoints: EndpointRow[];
  meta: { page: number; per_page: number; total: number };
}

export interface SlowQuery {
  fingerprint: string;
  sql: string;
  table: string | null;
  occurrences: number;
  requests: number;
  max_per_request: number;
  duplicates: number;
  total_ms: number;
  avg_ms: number;
  max_ms: number;
  endpoints: string[];
}

export interface TrendPoint {
  bucket: string;
  requests: number;
  avg_ms: number;
  max_ms: number;
  avg_db_ms: number;
  avg_queries: number;
  slow_queries: number;
  server_errors: number;
}

export interface Finding {
  type: string;
  endpoint: string;
  layer: string;
  problem: string;
  recommendation: string;
  estimated_savings_ms: number;
  confidence: "high" | "medium" | "low";
  impact: "high" | "medium" | "low";
  impact_share: number;
  evidence?: Record<string, unknown>;
}

export interface Recommendations {
  requests_analyzed: number;
  findings: Finding[];
  notes: string[];
}

export type BenchmarkStatus = "pending" | "running" | "done" | "failed";

export interface BenchmarkTarget {
  method: string;
  uri: string;
  error?: string;
  status?: number;
  runs?: number;
  response_ms?: { median: number; p95: number; min: number; max: number };
  db_ms?: number;
  query_count?: number;
  duplicate_queries?: number;
  memory_bytes?: number;
  rating?: Rating;
  bottleneck?: Bottleneck;
  explain?: Array<{
    sql: string;
    table: string | null;
    rows_examined: number;
    possible_full_scan: boolean;
  }>;
}

export interface BenchmarkSummary {
  id: string;
  label: string;
  status: BenchmarkStatus;
  context: "admin" | "user";
  error: string | null;
  created_at: string;
}

export interface BenchmarkDetail extends BenchmarkSummary {
  results: { targets: BenchmarkTarget[] } | null;
  comparison?: BenchmarkComparison;
}

export interface Pair {
  before: number;
  after: number;
  improvement_pct: number | null;
}

export interface BenchmarkComparison {
  before: { id: string; label: string; at: string };
  after: { id: string; label: string; at: string };
  comparable: boolean;
  warnings: string[];
  totals: {
    endpoints: number;
    improved: number;
    regressed: number;
    failed: number;
    no_meaningful_change: number;
    not_comparable: number;
    median_response_improvement_pct: number | null;
  };
  endpoints: Array<{
    endpoint: string;
    verdict: "improved" | "regressed" | "failed" | "no-meaningful-change" | "not-comparable";
    response_ms_median?: Pair;
    query_count?: Pair;
    db_ms?: Pair;
  }>;
  report: string[];
}

export interface BenchmarkPayload {
  label: string;
  context: "admin" | "user";
  user_id?: string;
  targets: string[];
  runs?: number;
}

export const performanceApi = {
  summary: (filters: PerformanceFilters) =>
    browserApi.get<PerformanceSummary>(adminPerformanceRoutes.SUMMARY, { params: filters }),
  endpoints: (filters: PerformanceFilters & { page?: number; per_page?: number; sort?: string }) =>
    browserApi.get<EndpointsResponse>(adminPerformanceRoutes.ENDPOINTS, { params: filters }),
  slowEndpoints: (filters: PerformanceFilters) =>
    browserApi.get<{ endpoints: EndpointRow[] }>(adminPerformanceRoutes.SLOW_ENDPOINTS, {
      params: filters,
    }),
  slowQueries: (filters: PerformanceFilters) =>
    browserApi.get<{ threshold_ms: number; queries: SlowQuery[] }>(
      adminPerformanceRoutes.SLOW_QUERIES,
      { params: filters },
    ),
  trends: (filters: PerformanceFilters & { interval: "hour" | "day" }) =>
    browserApi.get<{ points: TrendPoint[] }>(adminPerformanceRoutes.TRENDS, { params: filters }),
  recommendations: (filters: PerformanceFilters) =>
    browserApi.get<Recommendations>(adminPerformanceRoutes.RECOMMENDATIONS, { params: filters }),
  analyze: (filters: PerformanceFilters) =>
    browserApi.post<{ report_id: string }>(adminPerformanceRoutes.ANALYZE, filters),
  benchmarks: () =>
    browserApi.get<{ benchmarks: BenchmarkSummary[] }>(adminPerformanceRoutes.BENCHMARKS),
  benchmark: (id: string, compareTo?: string) =>
    browserApi.get<BenchmarkDetail>(buildPath(adminPerformanceRoutes.BENCHMARK, { id }), {
      params: compareTo ? { compare_to: compareTo } : undefined,
    }),
  runBenchmark: (payload: BenchmarkPayload) =>
    browserApi.post<BenchmarkSummary>(adminPerformanceRoutes.RUN_BENCHMARK, payload),
};
