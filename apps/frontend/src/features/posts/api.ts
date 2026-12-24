// Endpoints for posts: public posts, comments, likes, tips and share links.
import { browserApi } from "@/lib/browser-api";
import { buildPath, userPostsRoutes } from "@lemonade/api-types/generated";
import type { CreatePublicPostRequest } from "@lemonade/api-types/generated";
import type { FeedThread, ThreadComment } from "@/interfaces/TribeInterface";

export type TipMethod = "wallet" | "card";

export interface TipPayload {
  amount: number;
  method: TipMethod;
  redirect_url?: string;
}

export interface TipResult {
  status: "paid" | "pending";
  tip_id: string;
  authorization_url?: string;
  reference?: string;
}

export interface PostPreview {
  id: string;
  slug: string;
  topic: string;
  excerpt: string;
  image: string | null;
  author: { username: string | null; avatar: string | null };
  tribe: { name: string; slug: string } | null;
  created_at: string | null;
}

export const postsApi = {
  create: (data: CreatePublicPostRequest) =>
    browserApi.post<{ thread: FeedThread }>(userPostsRoutes.CREATE, data),

  show: (id: string) =>
    browserApi.get<{ thread: FeedThread }>(buildPath(userPostsRoutes.SHOW, { id })),

  like: (id: string) =>
    browserApi.post<{ liked: boolean; likes: number }>(buildPath(userPostsRoutes.LIKE, { id }), {}),

  comments: (id: string) =>
    browserApi.get<{ comments: ThreadComment[] }>(buildPath(userPostsRoutes.COMMENTS, { id })),

  comment: (id: string, body: string, parentId?: string) =>
    browserApi.post<{ comment: ThreadComment }>(buildPath(userPostsRoutes.COMMENT, { id }), {
      body,
      ...(parentId ? { parent_id: parentId } : {}),
    }),

  likeComment: (id: string, commentId: string) =>
    browserApi.post<{ liked: boolean; likes: number }>(
      buildPath(userPostsRoutes.COMMENT_LIKE, { id, commentId }),
      {},
    ),

  bookmark: (id: string) =>
    browserApi.post<{ bookmarked: boolean }>(buildPath(userPostsRoutes.BOOKMARK, { id }), {}),

  bookmarks: () => browserApi.get<{ threads: FeedThread[] }>(userPostsRoutes.BOOKMARKS),

  tip: (id: string, data: TipPayload) =>
    browserApi.post<TipResult>(buildPath(userPostsRoutes.TIP, { id }), data),
};
