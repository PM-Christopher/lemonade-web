import React from "react";

// A number with a label and a short hint. The value is already formatted text, such as "310 ms".
export function StatCard({
  title,
  value,
  hint,
}: {
  title: string;
  value: string | number;
  hint?: string;
}) {
  return (
    <div className="shadow-card-shadow flex flex-col gap-2 rounded-xl bg-white p-4">
      <p className="text-text-grey text-body-s">{title}</p>
      <p className="font-semiBold text-title-l leading-normal">{value}</p>
      {hint && <p className="text-text-grey text-meta">{hint}</p>}
    </div>
  );
}
