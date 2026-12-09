"use client";
import React from "react";
import { formatStringUCFirst } from "@/lib/helper";

type CategoryNavProps = {
  categories: string[];
  active: string;
  onSelect: (category: string) => void;
};

// A scrolling row on small screens, and a side list that stays in view while scrolling on large ones.
export default function CategoryNav({ categories, active, onSelect }: CategoryNavProps) {
  if (categories.length === 0) return null;

  return (
    <nav
      aria-label="Business categories"
      className="laptop:sticky laptop:top-[calc(var(--top-nav-h,4.5rem)+1rem)] laptop:w-60 laptop:shrink-0 laptop:rounded-xl laptop:bg-white laptop:p-3 laptop:shadow-sm w-full"
    >
      <p className="laptop:block text-body-l mb-2 hidden px-2 font-semibold">Categories</p>
      <ul className="scrollbar-hide laptop:max-h-[70vh] laptop:flex-col laptop:overflow-y-auto flex gap-2 overflow-x-auto">
        {["", ...categories].map((category) => {
          const selected = active === category;
          return (
            <li key={category || "all"} className="shrink-0">
              <button
                type="button"
                aria-pressed={selected}
                onClick={() => onSelect(category)}
                className={`text-body-s laptop:w-full laptop:rounded-lg laptop:text-left cursor-pointer rounded-full px-3 py-2 whitespace-nowrap ${
                  selected
                    ? "bg-light-green-50 text-light-green font-semibold"
                    : "laptop:bg-transparent text-text-grey hover:bg-light_grey bg-white"
                }`}
              >
                {category ? formatStringUCFirst(category) : "All categories"}
              </button>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
