import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { campaignsApi } from "./api";

export const campaignKeys = {
  all: () => ["campaigns"] as const,
  mine: () => [...campaignKeys.all(), "mine"] as const,
  promoted: () => [...campaignKeys.all(), "promoted"] as const,
  posts: () => [...campaignKeys.all(), "posts"] as const,
};

export function useCampaignsQuery(options?: { enabled?: boolean }) {
  return useQuery({
    queryKey: campaignKeys.mine(),
    queryFn: campaignsApi.list,
    // Carries the refundable amount.
    staleTime: 0,
    enabled: options?.enabled,
  });
}

export function usePromotablePostsQuery(options?: { enabled?: boolean }) {
  return useQuery({
    queryKey: campaignKeys.posts(),
    queryFn: campaignsApi.posts,
    enabled: options?.enabled,
  });
}

export function usePromotedItemsQuery(options?: { enabled?: boolean }) {
  return useQuery({
    queryKey: campaignKeys.promoted(),
    queryFn: campaignsApi.promoted,
    staleTime: 5 * 60_000,
    enabled: options?.enabled,
  });
}

// Asks the server how many people a total spend reaches; the rule lives there.
export function useReachEstimateQuery(amount: number, days: number) {
  return useQuery({
    queryKey: [...campaignKeys.all(), "reach", amount, days] as const,
    queryFn: () => campaignsApi.reach(amount, days),
    enabled: amount > 0 && days >= 1,
    staleTime: 10 * 60_000,
  });
}

export function useCreateCampaignMutation() {
  return useMutation({ mutationFn: campaignsApi.create });
}

export function useStopCampaignMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => campaignsApi.stop(id),
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: campaignKeys.all() });
    },
  });
}
