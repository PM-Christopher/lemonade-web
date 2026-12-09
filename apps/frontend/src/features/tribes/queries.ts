import { useInfiniteQuery, useQuery } from "@tanstack/react-query";
import { tribesApi } from "./api";

export const tribeKeys = {
  all: () => ["tribes"] as const,
  lists: () => [...tribeKeys.all(), "list"] as const,
  list: (tribeType: string) => [...tribeKeys.lists(), tribeType] as const,
  detail: (id: string) => [...tribeKeys.all(), "detail", id] as const,
  feed: (tribe?: string) => [...tribeKeys.all(), "feed", tribe ?? "all"] as const,
  threads: (id: string) => [...tribeKeys.all(), "threads", id] as const,
  comments: (threadId: string) => [...tribeKeys.all(), "comments", threadId] as const,
  pinnedThreads: (id: string) => [...tribeKeys.all(), "pinnedThreads", id] as const,
  joinRequests: (id: string) => [...tribeKeys.all(), "joinRequests", id] as const,
  categories: () => [...tribeKeys.all(), "categories"] as const,
  reportCategories: () => [...tribeKeys.all(), "report-categories"] as const,
};

// Your own tribes go stale sooner than the public lists.
export function useTribesQuery(tribeType: string, options?: { enabled?: boolean }) {
  return useQuery({
    queryKey: tribeKeys.list(tribeType),
    queryFn: () => tribesApi.getTribes(tribeType),
    staleTime: tribeType === "mine" ? 60_000 : 5 * 60_000,
    enabled: options?.enabled,
  });
}

export function useTribeQuery(id: string | undefined, options?: { enabled?: boolean }) {
  return useQuery({
    queryKey: tribeKeys.detail(id ?? ""),
    queryFn: () => tribesApi.getTribe(id as string),
    staleTime: 60_000,
    enabled: Boolean(id) && options?.enabled !== false,
  });
}

// Pages load as the reader scrolls. "suggested" mixes in posts from tribes not joined yet.
export function useFeedQuery(
  tribe: string | undefined,
  options?: { enabled?: boolean; suggested?: boolean },
) {
  const suggested = options?.suggested ? (1 as const) : undefined;

  return useInfiniteQuery({
    queryKey: [...tribeKeys.feed(tribe), Boolean(suggested)],
    queryFn: ({ pageParam }) => tribesApi.getFeed({ tribe, page: pageParam, suggested }),
    initialPageParam: 1,
    getNextPageParam: (last) => (last.has_more ? last.page + 1 : undefined),
    staleTime: 60_000,
    // Refreshes every minute so new posts show up without reloading.
    refetchInterval: 60_000,
    enabled: options?.enabled,
  });
}

// A post's comments, fetched only once they are opened.
export function useThreadCommentsQuery(
  tribeId: number | string | undefined,
  threadId: string,
  options?: { enabled?: boolean },
) {
  return useQuery({
    queryKey: tribeKeys.comments(threadId),
    queryFn: () => tribesApi.getComments(tribeId as number | string, threadId),
    enabled: Boolean(options?.enabled) && tribeId !== undefined,
  });
}

export function useThreadsQuery(id: string | undefined, options?: { enabled?: boolean }) {
  return useQuery({
    queryKey: tribeKeys.threads(id ?? ""),
    queryFn: () => tribesApi.getThreads(id as string),
    staleTime: 60_000,
    enabled: Boolean(id) && options?.enabled !== false,
  });
}

export function usePinnedThreadsQuery(id: string | undefined, options?: { enabled?: boolean }) {
  return useQuery({
    queryKey: tribeKeys.pinnedThreads(id ?? ""),
    queryFn: () => tribesApi.getPinThreads(id as string),
    staleTime: 60_000,
    enabled: Boolean(id) && options?.enabled !== false,
  });
}

// Reference data — CLAUDE.md's 1h bucket.
export function useTribeCategoriesQuery() {
  return useQuery({
    queryKey: tribeKeys.categories(),
    queryFn: tribesApi.getTribeCategories,
    staleTime: 60 * 60_000,
  });
}

// The reasons people can pick when reporting a thread — reference data, 1h bucket.
export function useReportCategoriesQuery(options?: { enabled?: boolean }) {
  return useQuery({
    queryKey: tribeKeys.reportCategories(),
    queryFn: tribesApi.getReportCategories,
    staleTime: 60 * 60_000,
    enabled: options?.enabled,
  });
}

// People waiting for the owner of a private tribe.
export function useJoinRequestsQuery(slug: string) {
  return useQuery({
    queryKey: tribeKeys.joinRequests(slug),
    queryFn: () => tribesApi.getJoinRequests(slug),
    staleTime: 30_000,
  });
}
