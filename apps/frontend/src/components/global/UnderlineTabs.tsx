"use client";
import React from "react";

type UnderlineTabsProps<T extends string> = {
  items: readonly { key: T; label: string }[];
  active: T;
  onChange: (key: T) => void;
  // Leaves out the border and background, for bars that sit inside another card or bar.
  bare?: boolean;
  // Gives every tab the same share of the width.
  fill?: boolean;
  ariaLabel?: string;
};

// Page tabs with the centered green underline, same as the event tabs.
export function UnderlineTabs<T extends string>({
  items,
  active,
  onChange,
  bare = false,
  fill = false,
  ariaLabel,
}: UnderlineTabsProps<T>) {
  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      className={`hide-scrollbar flex gap-2 overflow-x-auto sm:gap-6 ${
        bare ? "max-w-full" : "border-b bg-white px-2"
      }`}
    >
      {items.map((item) => {
        const isActive = active === item.key;

        return (
          <button
            key={item.key}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onChange(item.key)}
            className={`group flex cursor-pointer flex-col items-center px-3 py-2 sm:px-4 ${
              fill ? "flex-1" : "shrink-0"
            }`}
          >
            <span
              className={`font-sans text-sm leading-5.25 transition-colors duration-200 ${
                isActive ? "text-black-light font-semibold" : "text-text-grey font-normal"
              }`}
            >
              {item.label}
            </span>
            <span
              className={`bg-step-color h-0.5 rounded-full transition-all duration-300 ease-out ${
                isActive
                  ? "w-full opacity-100"
                  : "w-0 opacity-0 group-hover:w-full group-hover:opacity-60"
              }`}
            />
          </button>
        );
      })}
    </div>
  );
}
