import type { Bottleneck, Rating } from "@/features/performance/api";

export const formatMs = (ms: number | null | undefined): string => {
  if (ms === null || ms === undefined) return "N/A";
  return ms >= 1000 ? `${(ms / 1000).toFixed(2)} s` : `${Math.round(ms)} ms`;
};

export const formatBytes = (bytes: number): string => {
  if (bytes >= 1048576) return `${(bytes / 1048576).toFixed(1)} MB`;
  if (bytes >= 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${bytes} B`;
};

export const RATING_LABELS: Record<Rating, string> = {
  excellent: "Excellent",
  good: "Good",
  "needs-investigation": "Needs investigation",
  slow: "Slow",
  critical: "Critical",
};

export const RATING_STYLES: Record<Rating, string> = {
  excellent: "bg-green-100 text-green-800",
  good: "bg-lime-100 text-lime-800",
  "needs-investigation": "bg-yellow-100 text-yellow-800",
  slow: "bg-orange-100 text-orange-800",
  critical: "bg-red-100 text-red-800",
};

export const BOTTLENECK_LABELS: Record<Bottleneck, string> = {
  database: "Database",
  application: "Application code",
  "external-service": "Outside service",
  mixed: "Mixed",
  none: "N/A",
};

// A short window name for the filter bar.
export const WINDOWS = [
  { key: "24h", label: "Last 24 hours", hours: 24 },
  { key: "7d", label: "Last 7 days", hours: 24 * 7 },
  { key: "30d", label: "Last 30 days", hours: 24 * 30 },
] as const;
