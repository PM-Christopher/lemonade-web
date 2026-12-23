"use client";
import Link from "next/link";
import React, { useEffect, useState } from "react";
import { Button } from "@lemonade/ui";
import TribeCardList from "@/components/tribe/TribeCardList";
import { FeedCard } from "@/components/feed/FeedCard";
import { useBookmarksQuery } from "@/features/posts/queries";
import { FeedSection } from "@/components/feed/FeedSection";
import { TribeSidePanel } from "@/components/tribe/TribeSidePanel";
import {
  NO_TRIBE_FILTERS,
  hasTribeFilters,
  type TribeFilters,
} from "@/components/tribe/TribeFilterModal";
import SearchIcon from "@/images/icons/search.svg";
import FilterIcon from "@/images/icons/fIlter.svg";
import useDebounce from "@/hooks/useDebounce";
import { useSearchTribeMutation } from "@/features/tribes/mutations";
import { TribeInterface } from "@/interfaces/TribeInterface";
import MainLayout from "@/components/layouts/MainLayout";
import { useMediaQuery } from "react-responsive";
import { useTribesQuery } from "@/features/tribes/queries";
import { TribeListSkeleton } from "@/components/Skeletons";
import { usePersistentMenuState } from "@/context/MenuStateProvider";
import dynamic from "next/dynamic";
import { routes } from "@/lib/routes";

// Off the initial bundle — only needed once "Create tribe" is clicked
// (docs/ARCHITECTURE.md Phase 6, "lazy-load heavy leaf UI").
const TribeFilterModal = dynamic(() => import("@/components/tribe/TribeFilterModal"), {
  ssr: false,
});

const CreateTribeModal = dynamic(() => import("@/components/tribe/CreateTribeModal"), {
  ssr: false,
});

export default function TribeListClient() {
  const { setActive, getActive } = usePersistentMenuState();

  // The tab is remembered between visits.
  // "mine" was one tab before it split into Created and Joined.
  const saved = getActive("tribe");
  const persistedTribeType = !saved || saved === "mine" ? "discover" : saved;
  const [tribeType, setTribeType] = useState(persistedTribeType);
  const [seenTribeType, setSeenTribeType] = useState(persistedTribeType);
  if (persistedTribeType !== seenTribeType) {
    setSeenTribeType(persistedTribeType);
    setTribeType(persistedTribeType);
  }

  const isMobile = useMediaQuery({ query: "(max-width: 640px)" });

  const showFeed = tribeType === "feed";
  const showSaved = tribeType === "saved";
  const savedQuery = useBookmarksQuery({ enabled: showSaved });
  const isMine = tribeType === "created" || tribeType === "joined";
  const { data: tribesData, isLoading: loading } = useTribesQuery(isMine ? "mine" : tribeType, {
    enabled: !showFeed && !showSaved,
  });
  const allTribes = tribesData?.tribes ?? [];
  // Created are the ones the reader owns, Joined are everything else they belong to.
  const tribes = isMine
    ? allTribes.filter((tribe) => (tribeType === "created" ? tribe.owner : !tribe.owner))
    : allTribes;

  const [searchTerm, setSearchTerm] = useState("");
  const [filters, setFilters] = useState<TribeFilters>(NO_TRIBE_FILTERS);
  const [filterOpen, setFilterOpen] = useState(false);
  const { debouncedValue: term } = useDebounce(searchTerm.trim(), 350);
  const searchMutation = useSearchTribeMutation();
  const { mutate: runSearch, reset: resetSearch } = searchMutation;
  const searching = Boolean(term) || hasTribeFilters(filters);
  const searchLoading = searchTerm.trim() !== term || searchMutation.isPending;

  // Search runs once typing pauses, and again whenever a filter changes.
  useEffect(() => {
    if (!term && !hasTribeFilters(filters)) {
      resetSearch();
      return;
    }
    runSearch({
      search: term,
      ...(filters.category && { category: filters.category }),
      ...(filters.pricing && { pricing: filters.pricing }),
      ...filters.place,
    });
  }, [term, filters, runSearch, resetSearch]);

  const [modalFlag, setModalFlag] = useState(false);

  const activateModal = () => {
    setModalFlag(!modalFlag);
  };

  const changeTribeType = (type: string) => {
    setTribeType(type);
  };

  return (
    <MainLayout>
      <div className="tablet:flex-row flex flex-col items-center justify-between gap-4 border-y border-gray-200 bg-white px-6 py-3">
        <div className="hide-scrollbar flex max-w-full gap-2 overflow-x-auto sm:gap-6">
          {[
            { key: "feed", label: "Feed" },
            { key: "discover", label: "Discover" },
            { key: "tln", label: "TLN Tribes" },
            { key: "created", label: "Created" },
            { key: "joined", label: "Joined" },
            { key: "saved", label: "Saved" },
          ].map((tab) => {
            const isActive = tribeType === tab.key;

            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => {
                  changeTribeType(tab.key);
                  setActive("tribe", tab.key);
                }}
                className="group flex shrink-0 flex-col items-center px-3 py-2 sm:px-4"
              >
                <span
                  className={[
                    "font-sans text-sm leading-5.25 transition-colors duration-200",
                    isActive ? "text-black-light font-semibold" : "text-text-grey font-normal",
                  ].join(" ")}
                >
                  {tab.label}
                </span>

                {/* centered underline */}
                <span
                  className={[
                    "bg-step-color h-0.5 rounded-full transition-all duration-300 ease-out",
                    isActive
                      ? "w-full opacity-100"
                      : "w-0 opacity-0 group-hover:w-full group-hover:opacity-60",
                  ].join(" ")}
                />
              </button>
            );
          })}
        </div>

        {/* Search, filter and create */}
        <div className="flex w-full items-center gap-3 sm:w-auto">
          <div className="bg-light_grey tablet:w-58.75 tablet:flex-none flex h-10 min-w-0 flex-1 items-center gap-3 rounded-xl px-3">
            <SearchIcon className="shrink-0" />
            <input
              id="search"
              type="text"
              aria-label="Search tribes"
              className="text-body-s min-w-0 flex-1 rounded-xl border-0 bg-transparent focus:border-transparent focus:ring-0 focus:outline-none"
              placeholder="Search tribes..."
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
            />
          </div>
          <button
            type="button"
            aria-label="Filter tribes"
            className="relative flex shrink-0 cursor-pointer"
            onClick={() => setFilterOpen(true)}
          >
            <FilterIcon className="h-4.5 w-4.75" />
            {hasTribeFilters(filters) && (
              <span className="bg-light-green absolute -top-1 -right-1 h-2 w-2 rounded-full" />
            )}
          </button>
          {/* Create Button */}
          <Button
            className="auth-button flex items-center gap-2 rounded-xl px-4 py-2"
            onClick={activateModal}
          >
            <span className="text-base font-medium">{isMobile ? "+" : "+ Create Tribe"}</span>
          </Button>
        </div>
      </div>

      {/* Content Section */}
      <div className="tablet:flex-row tablet:px-10 mt-4 flex flex-col justify-center gap-6 px-4">
        {/* Tribe List Section */}
        <section className="shadow-div-shadow-2 tablet:w-175 min-h-50 w-full rounded-xl bg-white p-6">
          {searching ? (
            searchLoading ? (
              <TribeListSkeleton count={4} />
            ) : (searchMutation.data?.tribes ?? []).length > 0 ? (
              <div className="hide-scrollbar max-h-[80vh] space-y-4 overflow-y-auto">
                {(searchMutation.data?.tribes ?? []).map((tribe: TribeInterface) => (
                  <Link href={routes.TRIBE_DETAIL(tribe.slug)} key={tribe.slug}>
                    <TribeCardList tribe={tribe} />
                  </Link>
                ))}
              </div>
            ) : (
              <div className="flex h-full items-center justify-center">
                <p className="text-lg font-medium text-gray-500">No tribes match your search</p>
              </div>
            )
          ) : showSaved ? (
            savedQuery.isLoading ? (
              <TribeListSkeleton count={4} />
            ) : (savedQuery.data?.threads ?? []).length > 0 ? (
              <div className="flex flex-col gap-4">
                {(savedQuery.data?.threads ?? []).map((thread) => (
                  <FeedCard key={thread.id} thread={thread} />
                ))}
              </div>
            ) : (
              <div className="flex h-full items-center justify-center">
                <p className="text-lg font-medium text-gray-500">Posts you bookmark show up here</p>
              </div>
            )
          ) : showFeed ? (
            <FeedSection layout="list" showHeading={false} suggested />
          ) : loading ? (
            <TribeListSkeleton count={4} />
          ) : tribes?.length > 0 ? (
            <div className="hide-scrollbar max-h-[80vh] space-y-4 overflow-y-auto">
              {tribes.map((tribe: TribeInterface, index: number) => (
                <Link href={routes.TRIBE_DETAIL(tribe.slug)} key={index}>
                  <TribeCardList tribe={tribe} />
                </Link>
              ))}
            </div>
          ) : (
            <div className="flex h-full items-center justify-center">
              <p className="text-lg font-medium text-gray-500">
                {tribeType === "created"
                  ? "You have not created a tribe yet"
                  : tribeType === "joined"
                    ? "You have not joined a tribe yet"
                    : "No tribes found"}
              </p>
            </div>
          )}
        </section>

        <section className="tablet:flex hidden h-fit w-105 flex-col gap-6 rounded-xl bg-white p-6">
          <TribeSidePanel />
        </section>
      </div>

      {filterOpen && (
        <TribeFilterModal
          isOpen={filterOpen}
          toggle={() => setFilterOpen(false)}
          value={filters}
          onApply={setFilters}
        />
      )}
      <CreateTribeModal modalFlag={modalFlag} activateModal={activateModal} />
    </MainLayout>
  );
}
