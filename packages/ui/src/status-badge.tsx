import * as React from "react";

export type StatusTone = "success" | "warning" | "danger" | "info" | "neutral";

const SUCCESS = [
  "active",
  "approved",
  "successful",
  "success",
  "completed",
  "resolved",
  "sent",
  "paid",
  "verified",
  "delivered",
  "live",
  "accepted",
  "published",
  "held",
  "low risk",
];
const WARNING = [
  "pending",
  "draft",
  "processing",
  "in progress",
  "under review",
  "awaiting",
  "partial",
  "open",
  "medium risk",
];
const DANGER = [
  "rejected",
  "suspended",
  "deactivated",
  "deleted",
  "removed",
  "inactive",
  "failed",
  "abandoned",
  "reversed",
  "cancelled",
  "canceled",
  "declined",
  "restricted",
  "expired",
  "blocked",
  "high risk",
];
const INFO = ["scheduled", "upcoming"];

// Works out the colour of a status word, so every table reads the same way.
export function statusTone(status: string | null | undefined): StatusTone {
  const word = (status ?? "").toLowerCase().replace(/[-_]+/g, " ").trim();
  if (SUCCESS.includes(word)) return "success";
  if (WARNING.includes(word)) return "warning";
  if (DANGER.includes(word)) return "danger";
  if (INFO.includes(word)) return "info";
  return "neutral";
}

const TONES: Record<StatusTone, string> = {
  success: "bg-green-50 text-light-green-70",
  warning: "bg-orange-50 text-warning-bold",
  danger: "bg-red-50 text-red-1",
  info: "bg-blue-50 text-blue-700",
  neutral: "bg-gray-100 text-text-grey",
};

export interface StatusBadgeProps {
  status: string | null | undefined;
  // What to print, when it should differ from the status itself.
  label?: string;
  // Forces a colour instead of working it out from the status.
  tone?: StatusTone;
  className?: string;
}

// A small coloured pill for a status. Same shape and sizes everywhere.
export function StatusBadge({ status, label, tone, className = "" }: StatusBadgeProps) {
  const text = label ?? status?.replace(/_/g, " ");
  if (!text) return <span className="text-text-grey">N/A</span>;
  const colour = TONES[tone ?? statusTone(status)];

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium whitespace-nowrap capitalize ${colour} ${className}`}
    >
      {text}
    </span>
  );
}
