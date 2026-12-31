// Endpoints for the dashboard domain over the BFF transport (browserApi).
import { browserApi } from "@/lib/browser-api";
import { userDashboardRoutes } from "@lemonade/api-types/generated";
import type { FeedThread, TribeInterface } from "@/interfaces/TribeInterface";
import type { EventInterface } from "@/interfaces/EventInterface";
import type { BusinessInterface } from "@/interfaces/BusinessInterface";
import { DASHBOARD_EVENTS_LIMIT } from "./pageSize";

export interface DashboardTribesResponse {
  tribes: TribeInterface[];
}

export interface DashboardEventsResponse {
  events: EventInterface[];
}

export interface DashboardBusinessesResponse {
  businesses: BusinessInterface[];
}

export interface NetworkListingsResponse {
  events: EventInterface[];
  businesses: BusinessInterface[];
}

export interface HomeFeedResponse {
  threads: FeedThread[];
  page: number;
  has_more: boolean;
}

export interface FeaturedTribe {
  id: string;
  slug: string;
  name: string;
  image: string | null;
  monetized: boolean;
}

export const dashboardApi = {
  getFeed: (params: { seed: number; page: number }) =>
    browserApi.get<HomeFeedResponse>(userDashboardRoutes.FEED, { params }),
  getNetwork: () => browserApi.get<NetworkListingsResponse>(userDashboardRoutes.NETWORK),
  getFeaturedTribes: () =>
    browserApi.get<{ tribes: FeaturedTribe[] }>(userDashboardRoutes.FEATURED_TRIBES),
  getTribes: () => browserApi.get<DashboardTribesResponse>(userDashboardRoutes.TRIBES),
  getEvents: () =>
    browserApi.get<DashboardEventsResponse>(userDashboardRoutes.EVENTS, {
      params: { page: 1, per_page: DASHBOARD_EVENTS_LIMIT },
    }),
  getBusinesses: () => browserApi.get<DashboardBusinessesResponse>(userDashboardRoutes.BUSINESSES),
};
