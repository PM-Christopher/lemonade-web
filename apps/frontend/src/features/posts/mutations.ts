import { useMutation, useQueryClient } from "@tanstack/react-query";
import { postsApi, type TipPayload } from "./api";
import { postKeys } from "./queries";

// The home feed's cache key, which lives in the dashboard feature.
const HOME_KEY = ["dashboard"] as const;

export function useCreatePublicPostMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: postsApi.create,
    // The new post shows up in the home feed on its next load.
    onSuccess: () => queryClient.invalidateQueries({ queryKey: HOME_KEY }),
  });
}

export function useLikePostMutation() {
  return useMutation({ mutationFn: (id: string) => postsApi.like(id) });
}

export function useCommentOnPostMutation(id: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (body: string) => postsApi.comment(id, body),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: postKeys.comments(id) }),
  });
}

export function useTipPostMutation(id: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: TipPayload) => postsApi.tip(id, data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: postKeys.detail(id) }),
  });
}
