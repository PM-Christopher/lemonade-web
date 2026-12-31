"use client";

import { useEffect } from "react";

// Fetches the pages that are left, one after another, for screens that need the whole list.
export function useLoadRemainingPages(
  all: boolean | undefined,
  query: { hasNextPage: boolean; isFetchingNextPage: boolean; fetchNextPage: () => unknown },
) {
  const { hasNextPage, isFetchingNextPage, fetchNextPage } = query;
  useEffect(() => {
    if (all && hasNextPage && !isFetchingNextPage) void fetchNextPage();
  }, [all, hasNextPage, isFetchingNextPage, fetchNextPage]);
}
