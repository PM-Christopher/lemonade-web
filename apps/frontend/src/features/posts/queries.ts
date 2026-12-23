import { useQuery } from "@tanstack/react-query";
import { postsApi } from "./api";

export const postKeys = {
  all: () => ["posts"] as const,
  detail: (id: string) => [...postKeys.all(), "detail", id] as const,
  bookmarks: () => [...postKeys.all(), "bookmarks"] as const,
  comments: (id: string) => [...postKeys.all(), "comments", id] as const,
};

export function usePostQuery(id: string, options?: { enabled?: boolean }) {
  return useQuery({
    queryKey: postKeys.detail(id),
    queryFn: () => postsApi.show(id),
    enabled: options?.enabled,
  });
}

// A post's comments, loaded when someone opens them.
export function usePostCommentsQuery(id: string, options?: { enabled?: boolean }) {
  return useQuery({
    queryKey: postKeys.comments(id),
    queryFn: () => postsApi.comments(id),
    enabled: options?.enabled,
  });
}

export function useBookmarksQuery(options?: { enabled?: boolean }) {
  return useQuery({
    queryKey: postKeys.bookmarks(),
    queryFn: postsApi.bookmarks,
    enabled: options?.enabled,
  });
}
