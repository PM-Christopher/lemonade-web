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
