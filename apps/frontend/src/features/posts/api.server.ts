// Server-side reads for posts, for pages that render before the browser loads.
import "server-only";
import { backendApi } from "@/lib/server-api";
import { buildPath, userPostsRoutes } from "@lemonade/api-types/generated";
import type { PostPreview } from "./api";

export const postsServerApi = {
  preview: (id: string) =>
    backendApi.get<{ post: PostPreview }>(buildPath(userPostsRoutes.PREVIEW, { id })),
};
