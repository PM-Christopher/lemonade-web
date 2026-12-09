"use client";
import React, { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";

const SLIDE_MS = 4000;
const GAP = 12;

/**
 * A titled row that slides on its own and never ends: the cards repeat once the last one is passed.
 * It pauses while in use and does not repeat when everything already fits on screen.
 */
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
  const first = useRef<HTMLDivElement>(null);
  const copy = useRef<HTMLDivElement>(null);
  const [paused, setPaused] = useState(false);
  const [loops, setLoops] = useState(false);

  // Repeat the cards only when they are wider than the row.
  useEffect(() => {
    const measure = () => {
      const node = row.current;
      const cards = first.current;
      if (node && cards) setLoops(cards.offsetWidth > node.clientWidth);
    };
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [children]);

  // Once the first set has scrolled past, jump back by one set. The repeat looks the same, so nothing shows.
  const wrap = useCallback(() => {
    const node = row.current;
    if (!node || !copy.current || !first.current) return;
    const period = copy.current.offsetLeft - first.current.offsetLeft;
    if (period > 0 && node.scrollLeft >= period) node.scrollLeft -= period;
  }, []);

  useEffect(() => {
    if (!loops || paused || window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setInterval(() => {
      const node = row.current;
      const card = first.current?.firstElementChild;
      if (!node || !card) return;
      wrap();
      node.scrollTo({ left: node.scrollLeft + card.clientWidth + GAP, behavior: "smooth" });
    }, SLIDE_MS);
    return () => window.clearInterval(timer);
  }, [loops, paused, wrap]);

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
      <div
        ref={row}
        onScroll={loops ? wrap : undefined}
        className="scrollbar-hide -mx-4 mt-3 flex gap-3 overflow-x-auto px-4 pb-1"
      >
        <div ref={first} className="flex shrink-0 gap-3">
          {children}
        </div>
        {loops && (
          <div ref={copy} aria-hidden="true" inert className="flex shrink-0 gap-3">
            {children}
          </div>
        )}
      </div>
    </section>
  );
}
