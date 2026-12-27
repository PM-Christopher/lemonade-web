"use client";
import React from "react";

export type PillTabItem<T extends string> = {
  key: T;
  label: string;
  // A small number beside the label, such as unread messages.
  count?: number;
  // Draws the count in red.
  alert?: boolean;
};

type PillTabsProps<T extends string> = {
  items: readonly PillTabItem<T>[];
  active: T;
  onChange: (key: T) => void;
  // Leaves out the white strip around the bar, for pages that place it themselves.
  bare?: boolean;
  ariaLabel?: string;
  // Gives each tab an id, and points it at a matching `${idPrefix}-panel-${key}` panel.
  idPrefix?: string;
};

// Grey pill tabs with a white active tab. Every tabbed admin page uses this one design.
export function PillTabs<T extends string>({
  items,
  active,
  onChange,
  bare = false,
  ariaLabel,
  idPrefix,
}: PillTabsProps<T>) {
  const bar = (
    <div
      role="tablist"
      aria-label={ariaLabel}
      className="bg-mid-grey flex w-fit max-w-full items-center gap-2 overflow-x-auto rounded-xl p-1"
    >
      {items.map((item) => (
        <button
          key={item.key}
          type="button"
          role="tab"
          id={idPrefix ? `${idPrefix}-tab-${item.key}` : undefined}
          aria-selected={active === item.key}
          aria-controls={idPrefix ? `${idPrefix}-panel-${item.key}` : undefined}
          onClick={() => onChange(item.key)}
          className={`text-body-s flex shrink-0 cursor-pointer items-center gap-1 rounded-lg px-3 py-1 whitespace-nowrap ${
            active === item.key ? "bg-white font-semibold" : "text-text-grey"
          }`}
        >
          {item.label}
          {item.count ? (
            <span
              className={`rounded-full px-1.5 text-xs ${item.alert ? "bg-red-1 text-white" : "bg-white text-black"}`}
            >
              {item.count}
            </span>
          ) : null}
        </button>
      ))}
    </div>
  );

  return bare ? bar : <div className="max-w-full rounded-t-xl bg-white px-3 py-2">{bar}</div>;
}
