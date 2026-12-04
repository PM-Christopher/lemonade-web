"use client";
import React, { Fragment, useEffect, useRef } from "react";
import { FeedCard } from "@/components/feed/FeedCard";
import { useHomeFeedQuery } from "@/features/dashboard/queries";

/** How many posts sit between two sliding rows. */
const POSTS_BETWEEN = 4;

// One shuffle per visit, so coming back to the page keeps the same order.
const SEED = Math.floor(Math.random() * 1_000_000);

/** A vertical feed that loads as you scroll, with the sliding rows looping between posts. */
export function HomeFeed({
  rails,
  enabled,
  viewerUsername,
}: {
  rails: React.ReactNode[];
  enabled: boolean;
  viewerUsername?: string;
}) {
  const { data, isLoading, isError, hasNextPage, fetchNextPage, isFetchingNextPage, refetch } =
    useHomeFeedQuery(SEED, { enabled });
  const threads = data?.pages.flatMap((page) => page.threads) ?? [];

  const end = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const node = end.current;
    if (!node || !hasNextPage) return;
    const observer = new IntersectionObserver((entries) => {
      if (entries[0]?.isIntersecting && !isFetchingNextPage) void fetchNextPage();
    });
    observer.observe(node);
    return () => observer.disconnect();
  }, [hasNextPage, isFetchingNextPage, fetchNextPage]);

  // A short feed still shows every row, after the posts it has.
  const shown = Math.floor((threads.length + 1) / POSTS_BETWEEN);
  const leftover = hasNextPage ? [] : rails.slice(Math.min(shown, rails.length));

  return (
    <div className="flex flex-col gap-4">
      {isLoading && (
        <p className="text-body-s text-text-grey py-10 text-center">Loading your feed...</p>
      )}

      {isError && (
        <div className="rounded-3xl bg-white p-6 text-center">
          <p className="text-body-s text-text-grey">We could not load the feed.</p>
          <button
            type="button"
            className="text-light-green text-body-s mt-2 font-semibold"
            onClick={() => refetch()}
          >
            Try again
          </button>
        </div>
      )}

      {!isLoading && !isError && threads.length === 0 && (
        <p className="text-body-s text-text-grey rounded-3xl bg-white p-6 text-center">
          No posts yet. Check back soon.
        </p>
      )}

      {threads.map((thread, index) => {
        const slot = Math.floor((index + 2) / POSTS_BETWEEN) - 1;
        const showRail = rails.length > 0 && (index + 2) % POSTS_BETWEEN === 0;

        return (
          <Fragment key={thread.id}>
            <FeedCard thread={thread} viewerUsername={viewerUsername} />
            {showRail && rails[slot % rails.length]}
          </Fragment>
        );
      })}

      {leftover.map((rail, index) => (
        <Fragment key={`rail-${index}`}>{rail}</Fragment>
      ))}

      {hasNextPage && (
        <div ref={end} className="text-meta text-text-grey py-3 text-center">
          {isFetchingNextPage ? "Loading..." : ""}
        </div>
      )}
    </div>
  );
}
