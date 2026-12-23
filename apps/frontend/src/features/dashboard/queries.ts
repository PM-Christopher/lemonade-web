import { useInfiniteQuery, useQuery } from "@tanstack/react-query";
import { dashboardApi } from "./api";

export const dashboardKeys = {
  all: () => ["dashboard"] as const,
  tribes: () => [...dashboardKeys.all(), "tribes"] as const,
  events: () => [...dashboardKeys.all(), "events"] as const,
  businesses: () => [...dashboardKeys.all(), "businesses"] as const,
  feed: (seed: number) => [...dashboardKeys.all(), "feed", seed] as const,
  network: () => [...dashboardKeys.all(), "network"] as const,
  featuredTribes: () => [...dashboardKeys.all(), "featuredTribes"] as const,
};

// Discovery lists stay fresh for five minutes.
export function useDashboardTribesQuery(options?: { enabled?: boolean }) {
  return useQuery({
    queryKey: dashboardKeys.tribes(),
    queryFn: dashboardApi.getTribes,
    staleTime: 5 * 60_000,
    enabled: options?.enabled,
  });
}

export function useDashboardEventsQuery(options?: { enabled?: boolean }) {
  return useQuery({
    queryKey: dashboardKeys.events(),
    queryFn: dashboardApi.getEvents,
    staleTime: 5 * 60_000,
    enabled: options?.enabled,
  });
}

export function useDashboardBusinessesQuery(options?: { enabled?: boolean }) {
  return useQuery({
    queryKey: dashboardKeys.businesses(),
    queryFn: dashboardApi.getBusinesses,
    staleTime: 5 * 60_000,
    enabled: options?.enabled,
  });
}

// Refreshes every minute so new posts show up without reloading.
export function useHomeFeedQuery(seed: number, options?: { enabled?: boolean }) {
  return useInfiniteQuery({
    queryKey: dashboardKeys.feed(seed),
    queryFn: ({ pageParam }) => dashboardApi.getFeed({ seed, page: pageParam }),
    initialPageParam: 1,
    getNextPageParam: (last) => (last.has_more ? last.page + 1 : undefined),
    staleTime: 60_000,
    refetchInterval: 60_000,
    enabled: options?.enabled,
  });
}

export function useFeaturedTribesQuery(options?: { enabled?: boolean }) {
  return useQuery({
    queryKey: dashboardKeys.featuredTribes(),
    queryFn: dashboardApi.getFeaturedTribes,
    staleTime: 5 * 60_000,
    enabled: options?.enabled,
  });
}

// Upcoming events and businesses from people the reader follows and the people who follow them.
export function useNetworkQuery(options?: { enabled?: boolean }) {
  return useQuery({
    queryKey: dashboardKeys.network(),
    queryFn: dashboardApi.getNetwork,
    staleTime: 5 * 60_000,
    enabled: options?.enabled,
  });
}
