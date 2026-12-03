"use client";
import React, { useEffect, useState } from "react";
import Link from "next/link";
import SearchIcon from "@/images/icons/search.svg";
import { FallbackImage } from "@/components/global/FallbackImage";
import { images } from "@/lib/images";
import { routes } from "@/lib/routes";
import useDebounce from "@/hooks/useDebounce";
import { PlaceFilter, type Place } from "@/components/global/PlaceFilter";
import { useTribeCategoriesQuery } from "@/features/tribes/queries";
import { useSearchTribeMutation } from "@/features/tribes/mutations";

const SELECT_CLASS = "bg-light_grey text-body-s h-10 min-w-0 flex-1 rounded-xl border-0 px-2";

/** Tribe search with suggestions as you type, filtered by interest and price. */
export function TribeSearch() {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [pricing, setPricing] = useState<"" | "free" | "paid">("");
  const [place, setPlace] = useState<Place>({});
  const { debouncedValue: term } = useDebounce(search.trim(), 300);
  const categories = useTribeCategoriesQuery().data?.categories ?? [];
  const { mutate, data, isPending } = useSearchTribeMutation();
  const isActive = Boolean(term || category || pricing || place.state || place.area);
  const results = isActive ? (data?.tribes ?? []) : [];

  useEffect(() => {
    if (!isActive) return;
    mutate({
      search: term,
      ...(category && { category }),
      ...(pricing && { pricing }),
      ...place,
    });
  }, [isActive, term, category, pricing, place, mutate]);

  return (
    <div className="flex flex-col gap-3">
      <div className="bg-light_grey flex items-center gap-3 rounded-xl p-2">
        <SearchIcon className="text-gray-500" />
        <input
          type="search"
          aria-label="Search tribe"
          placeholder="Search tribe"
          className="bg-light_grey w-full border-0 text-sm placeholder-gray-500 focus:outline-none"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />
      </div>
      <div className="flex gap-2">
        <select
          aria-label="Filter by interest"
          className={SELECT_CLASS}
          value={category}
          onChange={(event) => setCategory(event.target.value)}
        >
          <option value="">All interests</option>
          {categories.map((item) => (
            <option key={item.name} value={item.name}>
              {item.name}
            </option>
          ))}
        </select>
        <select
          aria-label="Filter by price"
          className={SELECT_CLASS}
          value={pricing}
          onChange={(event) => setPricing(event.target.value as typeof pricing)}
        >
          <option value="">Free and paid</option>
          <option value="free">Free</option>
          <option value="paid">Paid</option>
        </select>
      </div>
      <PlaceFilter value={place} onChange={setPlace} className={SELECT_CLASS} />

      {isActive && (
        <ul className="max-h-80 divide-y divide-gray-100 overflow-y-auto">
          {results.map((tribe) => (
            <li key={tribe.slug}>
              <Link
                href={routes.TRIBE_DETAIL(tribe.slug)}
                className="flex items-center gap-3 px-2 py-3 hover:bg-gray-50"
              >
                <FallbackImage
                  src={tribe.image}
                  fallbackSrc={images.DEFAULT_TRIBE}
                  alt=""
                  width={40}
                  height={40}
                  className="h-10 w-10 shrink-0 rounded-xl border border-gray-200 object-cover"
                />
                <span className="min-w-0 flex-1 truncate text-sm font-semibold">
                  {tribe.tribe_name}
                </span>
                <span className="text-meta text-light-green font-semibold">
                  {tribe.monetized ? "Paid" : "Free"}
                </span>
              </Link>
            </li>
          ))}
          {results.length === 0 && (
            <li className="text-text-grey text-body-s py-6 text-center">
              {isPending ? "Searching..." : "No tribes found"}
            </li>
          )}
        </ul>
      )}
    </div>
  );
}
