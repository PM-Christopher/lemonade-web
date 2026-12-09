"use client";
import React from "react";

type PillTabsProps<T extends string> = {
  items: readonly { key: T; label: string }[];
  active: T;
  onChange: (key: T) => void;
};

// Grey pill tabs with a white active tab, same as the payments review page.
export function PillTabs<T extends string>({ items, active, onChange }: PillTabsProps<T>) {
  return (
    <div className="px-3 pt-2">
      <div role="tablist" className="bg-mid-grey flex w-fit items-center gap-2 rounded-xl p-1">
        {items.map((item) => (
          <button
            key={item.key}
            type="button"
            role="tab"
            aria-selected={active === item.key}
            onClick={() => onChange(item.key)}
            className={`text-body-s cursor-pointer rounded-lg px-3 py-1 whitespace-nowrap ${
              active === item.key ? "bg-white font-semibold" : "text-text-grey"
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>
    </div>
  );
}
