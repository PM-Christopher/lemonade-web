import { useMutation, useQueryClient } from "@tanstack/react-query";
import { postsApi } from "@/features/posts/api";
import { tribesApi, type CreateThreadPayload } from "@/features/tribes/api";
import { tribeKeys } from "@/features/tribes/queries";

export interface PostPlaces {
  everyone: boolean;
  tribes: { id: string | number; slug: string }[];
}

// The home feed's cache key, which lives in the dashboard feature.
const HOME_KEY = ["dashboard"] as const;

/** Posts the same thing to everyone and/or several tribes, one request each. */
export function useCreatePostInPlaces() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ places, data }: { places: PostPlaces; data: CreateThreadPayload }) => {
      // Polls belong to one tribe, so they are left out here.
      const post = {
        topic: data.topic,
        thoughts: data.thoughts,
        media: data.media,
        videos: data.videos,
        attachments: data.attachments,
        tags: data.tags,
      };
      const requests = [
        ...(places.everyone ? [postsApi.create(post)] : []),
        ...places.tribes.map((tribe) =>
          tribesApi.createThread(tribe.id, { ...post, polls: false }),
        ),
      ];
      const results = await Promise.allSettled(requests);
      const failed = results.filter((result) => result.status === "rejected").length;
      if (failed === results.length) throw new Error("Error sharing post");
      return { posted: results.length - failed, failed };
    },
    onSuccess: (_result, { places }) => {
      queryClient.invalidateQueries({ queryKey: HOME_KEY });
      places.tribes.forEach((tribe) => {
        queryClient.invalidateQueries({ queryKey: tribeKeys.threads(tribe.slug) });
        queryClient.invalidateQueries({ queryKey: tribeKeys.detail(tribe.slug) });
      });
    },
  });
}
