"use client";
import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";

const SLIDE_MS = 4000;

/** A titled row that slides on its own, wraps back to the start and pauses while in use. */
export function AutoRail({
  title,
  href,
  children,
}: {
  title: string;
  href: string;
  children: React.ReactNode;
}) {
  const row = useRef<HTMLDivElement>(null);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused || window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setInterval(() => {
      const node = row.current;
      const step = node?.firstElementChild?.clientWidth;
      if (!node || !step) return;
      const atEnd = node.scrollLeft + node.clientWidth >= node.scrollWidth - 4;
      node.scrollTo({ left: atEnd ? 0 : node.scrollLeft + step + 12, behavior: "smooth" });
    }, SLIDE_MS);
    return () => window.clearInterval(timer);
  }, [paused]);

  return (
    <section
      aria-label={title}
      className="rounded-3xl bg-white p-4 shadow-sm ring-1 ring-black/5"
      onPointerEnter={() => setPaused(true)}
      onPointerLeave={() => setPaused(false)}
      onTouchStart={() => setPaused(true)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <div className="flex items-center justify-between gap-4">
        <h2 className="text-title-r font-sans font-semibold">{title}</h2>
        <Link
          href={href}
          className="bg-light-green-10 text-light-green text-body-s rounded-full px-3 py-1 font-semibold"
        >
          See more
        </Link>
      </div>
      <div ref={row} className="scrollbar-hide -mx-4 mt-3 flex gap-3 overflow-x-auto px-4 pb-1">
        {children}
      </div>
    </section>
  );
}
