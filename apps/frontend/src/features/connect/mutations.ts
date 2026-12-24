import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  connectApi,
  type MediaPostPayload,
  type SendInvitePayload,
  type ReportContentPayload,
} from "./api";
import { connectKeys, patchChatMessage } from "./queries";

export function useSendChatMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      receiverId,
      message,
      media,
    }: {
      receiverId: string | null;
      message: string | null;
      media: string[];
    }) => connectApi.sendChat(receiverId, message, media),
    onSuccess: (_data, { receiverId }) => {
      // The message list itself is updated locally by the caller (it
      // already has the new message from the response) — this just
      // refreshes the sidebar's "latest message" preview.
      if (receiverId) queryClient.invalidateQueries({ queryKey: connectKeys.chats() });
    },
  });
}

export function useInviteResponseMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, option }: { id: string; option: "accepted" | "rejected" }) =>
      connectApi.inviteResponse(id, option),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: connectKeys.invites() });
      // An accepted invite adds a chat to the list.
      queryClient.invalidateQueries({ queryKey: connectKeys.chats() });
    },
  });
}

export function useSendInviteMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: SendInvitePayload) => connectApi.sendInvite(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: connectKeys.invites() });
    },
  });
}

export function useUpdateVisibilityMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (visible: boolean) => connectApi.updateVisibility(visible),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: connectKeys.connection() });
    },
  });
}

// Block, unblock, end and delete (clear) a chat. All refresh the open chat and the chat list.
function useChatContactMutation(action: (receiverId: string) => Promise<{ message: string }>) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: action,
    onSuccess: (_data, receiverId) => {
      queryClient.invalidateQueries({ queryKey: connectKeys.chat(receiverId) });
      queryClient.invalidateQueries({ queryKey: connectKeys.chats() });
    },
  });
}

export const useBlockUserMutation = () => useChatContactMutation(connectApi.blockUser);
export const useUnblockUserMutation = () => useChatContactMutation(connectApi.unblockUser);
export const useEndChatMutation = () => useChatContactMutation(connectApi.endChat);
export const useClearChatMutation = () => useChatContactMutation(connectApi.clearChat);

export function useEditChatMessageMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, message }: { id: string; message: string; otherPartyId: string }) =>
      connectApi.editChat(id, message),
    onSuccess: ({ edited_message }, { otherPartyId }) => {
      patchChatMessage(queryClient, otherPartyId, edited_message.id, {
        message: edited_message.message,
        edited_at: edited_message.edited_at,
      });
      // The sidebar preview may show this message.
      queryClient.invalidateQueries({ queryKey: connectKeys.chats() });
    },
  });
}

export function useFollowMutation(userId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (follow: boolean) => connectApi.setFollow(userId, follow),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: connectKeys.profile(userId) });
      queryClient.invalidateQueries({ queryKey: connectKeys.stories() });
    },
  });
}

// Follow or unfollow someone from a list, so it works for any row.
export function useSetFollowMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ userId, follow }: { userId: string; follow: boolean }) =>
      connectApi.setFollow(userId, follow),
    onSuccess: (_result, { userId }) => {
      queryClient.invalidateQueries({ queryKey: connectKeys.followList() });
      queryClient.invalidateQueries({ queryKey: connectKeys.profile(userId) });
      queryClient.invalidateQueries({ queryKey: connectKeys.stories() });
    },
  });
}

export function useGalleryMutations(userId: string) {
  const queryClient = useQueryClient();
  const refresh = () => queryClient.invalidateQueries({ queryKey: connectKeys.profile(userId) });

  return {
    add: useMutation({
      mutationFn: (data: MediaPostPayload) => connectApi.addGalleryItem(data),
      onSuccess: refresh,
    }),
    remove: useMutation({
      mutationFn: (id: string) => connectApi.deleteGalleryItem(id),
      onSuccess: refresh,
    }),
  };
}

export function useGalleryCommentMutations(userId: string, itemId: string) {
  const queryClient = useQueryClient();
  const refresh = () => {
    queryClient.invalidateQueries({ queryKey: connectKeys.galleryComments(itemId) });
    // The comment count on the tile lives on the profile.
    queryClient.invalidateQueries({ queryKey: connectKeys.profile(userId) });
  };

  return {
    add: useMutation({
      mutationFn: (body: string) => connectApi.addGalleryComment(itemId, body),
      onSuccess: refresh,
    }),
    remove: useMutation({
      mutationFn: (commentId: string) => connectApi.deleteGalleryComment(commentId),
      onSuccess: refresh,
    }),
  };
}

export function useStoryMutations() {
  const queryClient = useQueryClient();
  const refresh = () => queryClient.invalidateQueries({ queryKey: connectKeys.stories() });

  return {
    add: useMutation({
      mutationFn: (data: MediaPostPayload) => connectApi.addStory(data),
      onSuccess: refresh,
    }),
    remove: useMutation({
      mutationFn: (id: string) => connectApi.deleteStory(id),
      onSuccess: refresh,
    }),
  };
}

export function useReportContentMutation() {
  return useMutation({
    mutationFn: (data: ReportContentPayload) => connectApi.reportContent(data),
  });
}

export function useBroadcastMutation() {
  return useMutation({ mutationFn: (message: string) => connectApi.sendBroadcast(message) });
}

export function useUpdateMapMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: { on_map: boolean; latitude?: number; longitude?: number }) =>
      connectApi.updateMap(data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: connectKeys.map() }),
  });
}
