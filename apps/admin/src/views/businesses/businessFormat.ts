import type { StatusTone } from "@lemonade/ui";
import type { BusinessStatus, ServiceJobRow } from "@/features/businesses/api";

const BUSINESS_STATUS_LABELS: Record<BusinessStatus, string> = {
  ACTIVE: "Approved",
  PENDING: "Pending",
  REJECTED: "Rejected",
  SUSPENDED: "Restricted",
  INACTIVE: "Inactive",
};

export const businessStatusLabel = (status: BusinessStatus) => BUSINESS_STATUS_LABELS[status];

export const businessStatusTone = (status: BusinessStatus): StatusTone =>
  status === "ACTIVE" ? "success" : status === "PENDING" ? "warning" : "danger";

export const serviceStatusTone = (status: ServiceJobRow["status"]): StatusTone =>
  status === "Completed" ? "success" : status === "In-progress" ? "warning" : "danger";

// The first service plus a "+N" count for the rest.
export const firstWithCount = (items: ReadonlyArray<string> | null | undefined) => {
  const list = items ?? [];
  return { first: list[0] ?? "N/A", more: Math.max(list.length - 1, 0) };
};
