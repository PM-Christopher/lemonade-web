import React from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { FallbackImage } from "@/components/global/FallbackImage";

export interface FlierLine {
  Icon: React.ComponentType<{ className?: string; "aria-hidden"?: boolean }>;
  text: string;
}

/**
 * A poster-style card for a featured tribe, event or business. Every flier has the same size and
 * layout, so a row of mixed fliers lines up. The card eases in, one after another.
 */
export function Flier({
  href,
  image,
  fallbackImage,
  badge,
  tone = "green",
  title,
  summary,
  lines,
  cta,
  index = 0,
}: {
  href: string;
  image?: string | null;
  fallbackImage: string;
  badge: string;
  tone?: "green" | "amber" | "dark";
  title: string;
  summary?: string;
  lines: FlierLine[];
  cta: string;
  index?: number;
}) {
  const badgeTone = {
    green: "bg-light-green text-white",
    amber: "bg-amber-300 text-amber-950",
    dark: "bg-black/70 text-white",
  }[tone];

  return (
    <Link
      href={href}
      style={{ animationDelay: `${Math.min(index, 6) * 80}ms` }}
      className="flier group flex w-[78vw] max-w-72 shrink-0 flex-col overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm transition-shadow hover:shadow-md"
    >
      <span className="bg-light_grey relative block aspect-4/3 w-full overflow-hidden">
        <FallbackImage
          src={image}
          fallbackSrc={fallbackImage}
          alt=""
          width={288}
          height={216}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <span
          className={`text-meta absolute top-2 left-2 max-w-[80%] truncate rounded-full px-2.5 py-1 font-semibold ${badgeTone}`}
        >
          {badge}
        </span>
      </span>

      <span className="flex flex-1 flex-col gap-1.5 p-3">
        <span className="text-body-s line-clamp-1 font-sans font-semibold">{title}</span>
        <span className="text-meta text-text-grey line-clamp-2 min-h-8">{summary ?? ""}</span>
        <span className="flex flex-col gap-1">
          {lines.slice(0, 3).map(({ Icon, text }) => (
            <span key={text} className="text-meta flex min-w-0 items-center gap-1.5">
              <Icon className="text-light-green h-3.5 w-3.5 shrink-0" aria-hidden />
              <span className="truncate">{text}</span>
            </span>
          ))}
        </span>
        <span className="text-light-green text-body-s mt-auto flex items-center gap-1 pt-2 font-semibold">
          {cta}
          <ArrowRight
            className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1"
            aria-hidden
          />
        </span>
      </span>
    </Link>
  );
}
