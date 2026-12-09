"use client";
import React from "react";

type PillTabsProps<T extends string> = {
  items: readonly { key: T; label: string }[];
  active: T;
  onChange: (key: T) => void;
};

// Grey pill tabs with a white active tab, same as the tribe and transaction pages.
export function PillTabs<T extends string>({ items, active, onChange }: PillTabsProps<T>) {
  return (
    <div className="w-fit max-w-full overflow-x-auto px-3 pt-2">
      <div role="tablist" className="bg-mid-grey flex items-center gap-6 rounded-xl p-1">
        {items.map((item) => (
          <button
            key={item.key}
            type="button"
            role="tab"
            aria-selected={active === item.key}
            onClick={() => onChange(item.key)}
            className={`shrink-0 cursor-pointer p-1 px-2 ${active === item.key ? "rounded-lg bg-white" : ""}`}
          >
            <span
              className={`font-sans leading-6 whitespace-nowrap ${
                active === item.key
                  ? "text-body-l font-semibold"
                  : "font-semi-normal text-text-grey text-body-l"
              }`}
            >
              {item.label}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}
