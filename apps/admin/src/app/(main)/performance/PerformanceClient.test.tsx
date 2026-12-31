import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import PerformanceClient from "./PerformanceClient";
import type { PerformanceSummary } from "@/features/performance/api";

const summary = vi.fn();
const hasPermission = vi.fn();

vi.mock("@/hooks/useNavigation", () => ({ useNavigation: () => ({ push: vi.fn() }) }));
vi.mock("react-redux", () => ({ useDispatch: () => vi.fn() }));
vi.mock("@/features/authentication/queries", () => ({
  useHasPermission: (permission: string) => hasPermission(permission),
}));
vi.mock("@/features/performance/queries", () => ({
  usePerformanceSummaryQuery: () => summary(),
  useTrendsQuery: () => ({ data: { points: [] } }),
  usePerformanceEndpointsQuery: () => ({ data: { endpoints: [], meta: { total: 0 } } }),
  useSlowQueriesQuery: () => ({ data: { threshold_ms: 100, queries: [] } }),
  useRecommendationsQuery: () => ({ data: { findings: [], notes: [] } }),
  useBenchmarksQuery: () => ({ data: { benchmarks: [] } }),
  useBenchmarkQuery: () => ({ data: undefined }),
}));
vi.mock("@/features/performance/mutations", () => ({
  useAnalyzeMutation: () => ({ mutate: vi.fn(), isPending: false }),
  useRunBenchmarkMutation: () => ({ mutate: vi.fn(), isPending: false }),
}));

const data: PerformanceSummary = {
  requests: 120,
  response_ms: { avg: 310, p50: 200, p95: 1100, p99: 2000, max: 2300 },
  avg_db_ms: 60,
  avg_app_ms: 250,
  avg_external_ms: 0,
  avg_queries: 22,
  slow_queries: 3,
  duplicate_queries: 113,
  requests_with_n_plus_one: 5,
  server_errors: 0,
  client_errors: 1,
  avg_memory_bytes: 744734,
  peak_memory_bytes: 5298392,
  avg_response_bytes: 44685,
  cache_hit_ratio: 0.85,
  ratings: { excellent: 20, good: 14, "needs-investigation": 3, slow: 1, critical: 1 },
  by_type: {},
  targets: { excellent: 200, good: 500, investigate: 1000, slow: 2000 },
  slow_query_ms: 100,
};

describe("PerformanceClient", () => {
  beforeEach(() => {
    summary.mockReset();
    summary.mockReturnValue({ data, isLoading: false });
    hasPermission.mockReset();
    hasPermission.mockReturnValue(false);
  });

  it("shows the headline numbers", () => {
    render(<PerformanceClient />);

    expect(screen.getByText("120")).toBeInTheDocument();
    expect(screen.getByText("310 ms")).toBeInTheDocument();
    expect(screen.getByText("85%")).toBeInTheDocument();
  });

  it("says so when nothing has been recorded", () => {
    summary.mockReturnValue({ data: { ...data, requests: 0 }, isLoading: false });
    render(<PerformanceClient />);

    expect(screen.getByText(/No requests recorded in this window yet/)).toBeInTheDocument();
  });

  it("hides the benchmark form from admins who can only view", () => {
    render(<PerformanceClient />);
    fireEvent.click(screen.getByRole("tab", { name: "Benchmarks" }));

    expect(screen.queryByText("Run a benchmark")).not.toBeInTheDocument();
    expect(screen.getByText("No benchmarks yet.")).toBeInTheDocument();
  });

  it("shows the benchmark form to admins who can run it", () => {
    hasPermission.mockReturnValue(true);
    render(<PerformanceClient />);
    fireEvent.click(screen.getByRole("tab", { name: "Benchmarks" }));

    expect(screen.getByText("Run a benchmark")).toBeInTheDocument();
  });
});
