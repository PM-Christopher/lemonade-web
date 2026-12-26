// Endpoints for promotions the user pays for.
import { browserApi } from "@/lib/browser-api";
import { buildPath, userCampaignsRoutes } from "@lemonade/api-types/generated";

export type CampaignTarget = "event" | "tribe" | "business" | "post";

export interface Campaign {
  id: string;
  target_type: CampaignTarget;
  target_id: string;
  title: string | null;
  status: "active" | "stopped" | "completed";
  days: number;
  daily_budget: string;
  amount: string;
  refundable_minor: number;
  refundable: string;
  refunded: string;
  ends_at: string | null;
}

export interface CampaignsResponse {
  campaigns: Campaign[];
  min_daily_budget_minor: number;
  max_days: number;
}

export interface PromotedItem {
  campaign_id: string;
  type: CampaignTarget;
  id: string;
  title: string;
  image: string | null;
  slug: string | null;
}

/** People a budget is likely to reach. */
export interface ReachEstimate {
  low: number;
  high: number;
}

export interface PromotablePost {
  id: string;
  title: string;
}

export interface CreateCampaignPayload {
  target_type: CampaignTarget;
  target_id: string;
  daily_budget: number;
  days: number;
  redirect_url: string;
}

export const campaignsApi = {
  list: () => browserApi.get<CampaignsResponse>(userCampaignsRoutes.LIST),
  posts: () => browserApi.get<{ posts: PromotablePost[] }>(userCampaignsRoutes.POSTS),
  promoted: () => browserApi.get<{ items: PromotedItem[] }>(userCampaignsRoutes.PROMOTED),
  reach: (amount: number, days: number) =>
    browserApi.get<ReachEstimate>(userCampaignsRoutes.REACH, { params: { amount, days } }),
  create: (payload: CreateCampaignPayload) =>
    browserApi.post<{ authorization_url: string; reference: string }>(
      userCampaignsRoutes.CREATE,
      payload,
    ),
  stop: (id: string) =>
    browserApi.patch<{ campaign: Campaign }>(buildPath(userCampaignsRoutes.STOP, { id }), {}),
};
