"use client";
import React from "react";
import { ChevronRight, LayoutGrid } from "lucide-react";
import { categoryIcon } from "@/components/business/categoryIcon";

export type CategoryItem = { name: string; count?: number; icon?: string | null };

type CategoryNavProps = {
  categories: CategoryItem[];
  active: string;
  onSelect: (category: string) => void;
};

const ITEM =
  "text-meta laptop:text-body-s laptop:w-full laptop:flex-row laptop:gap-3 laptop:rounded-none laptop:border-b laptop:border-gray-100 laptop:px-3 laptop:py-3 laptop:text-left flex w-20 shrink-0 cursor-pointer flex-col items-center gap-1.5 rounded-xl px-1 py-2 text-center";

// Icons above short labels in a row on small screens, and a list with counts and arrows on large ones.
export default function CategoryNav({ categories, active, onSelect }: CategoryNavProps) {
  if (categories.length === 0) return null;

  const items: (CategoryItem & { value: string })[] = [
    { name: "All businesses", value: "" },
    ...categories.map((category) => ({ ...category, value: category.name })),
  ];

  return (
    <nav
      aria-label="Business categories"
      className="laptop:sticky laptop:top-[calc(var(--top-nav-h,4.5rem)+1rem)] laptop:w-72 laptop:shrink-0 laptop:overflow-hidden laptop:rounded-xl laptop:bg-white laptop:shadow-sm w-full"
    >
      <ul className="scrollbar-hide laptop:max-h-[75vh] laptop:flex-col laptop:overflow-y-auto laptop:overflow-x-hidden flex gap-1 overflow-x-auto">
        {items.map((item) => {
          const selected = active === item.value;
          const Icon = item.value === "" ? LayoutGrid : categoryIcon(item.name, item.icon);

          return (
            <li key={item.value || "all"} className="laptop:w-full shrink-0">
              <button
                type="button"
                aria-pressed={selected}
                onClick={() => onSelect(item.value)}
                className={`${ITEM} ${selected ? "bg-light-green-10 laptop:bg-light-green-10" : "hover:bg-light_grey"}`}
              >
                <span
                  className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${
                    selected ? "bg-gradient-green text-white" : "bg-light_grey text-light-green"
                  }`}
                >
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <span className="laptop:flex-1 min-w-0">
                  <span
                    className={`laptop:line-clamp-none line-clamp-2 block font-semibold ${
                      selected ? "text-light-green" : ""
                    }`}
                  >
                    {item.name}
                  </span>
                  {item.count !== undefined && (
                    <span className="laptop:block text-text-grey text-meta hidden">
                      {item.count.toLocaleString()} {item.count === 1 ? "business" : "businesses"}
                    </span>
                  )}
                </span>
                <ChevronRight
                  className="laptop:block text-text-grey hidden h-4 w-4 shrink-0"
                  aria-hidden="true"
                />
              </button>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
