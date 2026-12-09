"use client";
import Link from "next/link";
import React, { useState } from "react";
import { Button } from "@lemonade/ui";
import TribeCardList from "@/components/tribe/TribeCardList";
import { FeaturedTribes } from "@/components/home/FeaturedTribes";
import { FeedSection } from "@/components/feed/FeedSection";
import { TribeSearch } from "@/components/tribe/TribeSearch";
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
const CreateTribeModal = dynamic(() => import("@/components/tribe/CreateTribeModal"), {
  ssr: false,
});

export default function TribeListClient() {
  const { setActive, getActive } = usePersistentMenuState();

  // The tab is remembered between visits.
  const persistedTribeType = getActive("tribe") ?? "discover";
  const [tribeType, setTribeType] = useState(persistedTribeType);
  const [seenTribeType, setSeenTribeType] = useState(persistedTribeType);
  if (persistedTribeType !== seenTribeType) {
    setSeenTribeType(persistedTribeType);
    setTribeType(persistedTribeType);
  }

  const isMobile = useMediaQuery({ query: "(max-width: 640px)" });

  const showFeed = tribeType === "feed";
  const { data: tribesData, isLoading: loading } = useTribesQuery(tribeType, {
    enabled: !showFeed,
  });
  const tribes = tribesData?.tribes ?? [];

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
            { key: "mine", label: "My Tribes" },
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

        {/* Search & Create Button */}
        <div className="flex items-center gap-3">
          {/* Create Button */}
          <Button
            className="auth-button flex items-center gap-2 rounded-xl px-4 py-2"
            onClick={activateModal}
          >
            <span className="text-base font-medium">{isMobile ? "+" : "+ Create Tribe"}</span>
          </Button>
        </div>
      </div>

      <div className="tablet:hidden mt-4 px-4">
        <TribeSearch />
      </div>

      {/* Content Section */}
      <div className="tablet:flex-row tablet:px-10 mt-4 flex flex-col justify-center gap-6 px-4">
        {/* Tribe List Section */}
        <section className="shadow-div-shadow-2 tablet:w-175 min-h-50 w-full rounded-xl bg-white p-6">
          {showFeed ? (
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
              <p className="text-lg font-medium text-gray-500">No tribes found</p>
            </div>
          )}
        </section>

        <section className="tablet:flex hidden h-fit w-105 flex-col gap-6 rounded-xl bg-white p-6">
          <TribeSearch />
          <FeaturedTribes />
        </section>
      </div>

      <CreateTribeModal modalFlag={modalFlag} activateModal={activateModal} />
    </MainLayout>
  );
}
