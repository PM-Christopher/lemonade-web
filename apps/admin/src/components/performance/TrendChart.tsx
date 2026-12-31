import React from "react";
import type { TrendPoint } from "@/features/performance/api";
import { formatMs } from "./format";

const W = 640;
const H = 180;
const PAD = { top: 12, right: 12, bottom: 24, left: 48 };

// A plain SVG line of the average response time, with the slowest request as a lighter line.
export function TrendChart({ points }: { points: TrendPoint[] }) {
  if (points.length === 0) {
    return (
      <p className="text-text-grey text-body-s py-10 text-center">
        No requests in this window yet.
      </p>
    );
  }

  const max = Math.max(...points.map((p) => p.max_ms), 1);
  const x = (i: number) =>
    PAD.left +
    (points.length === 1
      ? (W - PAD.left - PAD.right) / 2
      : (i / (points.length - 1)) * (W - PAD.left - PAD.right));
  const y = (v: number) => PAD.top + (1 - v / max) * (H - PAD.top - PAD.bottom);
  const line = (key: "avg_ms" | "max_ms") => points.map((p, i) => `${x(i)},${y(p[key])}`).join(" ");
  const ticks = [0, 0.5, 1].map((t) => t * max);

  return (
    <figure>
      <svg
        viewBox={`0 0 ${W} ${H}`}
        role="img"
        aria-label="Response time over time"
        className="w-full"
      >
        {ticks.map((t) => (
          <g key={t}>
            <line x1={PAD.left} x2={W - PAD.right} y1={y(t)} y2={y(t)} stroke="#e5e7eb" />
            <text x={PAD.left - 6} y={y(t) + 4} textAnchor="end" fontSize="10" fill="#6b7280">
              {formatMs(t)}
            </text>
          </g>
        ))}
        <polyline points={line("max_ms")} fill="none" stroke="#bbf7d0" strokeWidth="2" />
        <polyline points={line("avg_ms")} fill="none" stroke="#16a34a" strokeWidth="2.5" />
        {points.map((p, i) => (
          <circle key={p.bucket} cx={x(i)} cy={y(p.avg_ms)} r="3" fill="#16a34a">
            <title>{`${p.bucket}: avg ${formatMs(p.avg_ms)}, slowest ${formatMs(p.max_ms)}, ${p.requests} requests`}</title>
          </circle>
        ))}
        <text x={PAD.left} y={H - 6} fontSize="10" fill="#6b7280">
          {points[0].bucket}
        </text>
        <text x={W - PAD.right} y={H - 6} fontSize="10" fill="#6b7280" textAnchor="end">
          {points[points.length - 1].bucket}
        </text>
      </svg>
      <figcaption className="text-text-grey text-meta mt-1 flex gap-4">
        <span>
          <span className="mr-1 inline-block h-2 w-2 rounded-full bg-green-600" />
          Average
        </span>
        <span>
          <span className="mr-1 inline-block h-2 w-2 rounded-full bg-green-200" />
          Slowest request
        </span>
      </figcaption>
    </figure>
  );
}
