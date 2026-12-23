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

// Comments are cached under both the post and the tribe key, so a change refreshes both.
function refreshComments(queryClient: ReturnType<typeof useQueryClient>, id: string) {
  queryClient.invalidateQueries({ queryKey: postKeys.comments(id) });
  queryClient.invalidateQueries({ queryKey: ["tribes", "comments", id] });
}

export function useCommentOnPostMutation(id: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ body, parentId }: { body: string; parentId?: string }) =>
      postsApi.comment(id, body, parentId),
    onSuccess: () => refreshComments(queryClient, id),
  });
}

export function useLikeCommentMutation(id: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (commentId: string) => postsApi.likeComment(id, commentId),
    onSuccess: () => refreshComments(queryClient, id),
  });
}

export function useBookmarkPostMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => postsApi.bookmark(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: postKeys.bookmarks() }),
  });
}

export function useTipPostMutation(id: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: TipPayload) => postsApi.tip(id, data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: postKeys.detail(id) }),
  });
}
