"use client";
import React from "react";

type SegmentedTabsProps<T extends string> = {
  items: readonly { key: T; label: string }[];
  active: T;
  onChange: (key: T) => void;
  ariaLabel?: string;
};

// The grey switch with a sliding white pill, for the two or three main views of a page.
export function SegmentedTabs<T extends string>({
  items,
  active,
  onChange,
  ariaLabel,
}: SegmentedTabsProps<T>) {
  const index = Math.max(
    0,
    items.findIndex((item) => item.key === active),
  );

  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      className="bg-mid-grey relative inline-grid rounded-xl p-[0.35em] text-sm sm:text-base"
      style={{ gridTemplateColumns: `repeat(${items.length}, minmax(0, 1fr))` }}
    >
      <span
        aria-hidden="true"
        className="absolute inset-y-[0.35em] left-[0.35em] rounded-[0.7em] bg-white transition-transform duration-300 ease-out"
        style={{
          width: `calc((100% - 0.7em) / ${items.length})`,
          transform: `translateX(${index * 100}%)`,
        }}
      />
      {items.map((item) => (
        <button
          key={item.key}
          type="button"
          role="tab"
          aria-selected={active === item.key}
          onClick={() => onChange(item.key)}
          className="relative z-10 flex cursor-pointer items-center justify-center rounded-[0.7em] px-[1em] py-[0.55em]"
        >
          <span
            className={`font-sans leading-none transition-colors duration-200 ${
              active === item.key ? "font-semibold text-gray-900" : "text-text-grey font-normal"
            }`}
          >
            {item.label}
          </span>
        </button>
      ))}
    </div>
  );
}
