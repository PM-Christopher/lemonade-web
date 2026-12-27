// Endpoints for the connect domain over the BFF transport (browserApi).
import { browserApi } from "@/lib/browser-api";
import { userConnectRoutes, userMessagesRoutes, buildPath } from "@lemonade/api-types/generated";
import { sharedApi } from "@/features/shared";
import type { ChatInterface, MessageInterface } from "@/interfaces/ChatInterface";

export interface ChatDetailResponse {
  chat: ChatInterface;
  messages: MessageInterface[];
  blocked: { by_me: boolean; by_them: boolean };
}

export interface ChatHistoryResponse {
  chats: ChatInterface[];
}

// Shape sent over the wire by both the send-chat REST response and the
// Pusher "message.sent" push (OutgoingChatMessageResource on the backend) —
// sender/receiver are raw user ids here, unlike MessageInterface's
// viewer-relative booleans (ChatMessageResource, used by getChat/history).
export interface OutgoingChatMessage {
  id: string;
  message: string;
  sender: string;
  receiver: string;
  media: string[] | null;
  created_at: string;
  edited_at?: string | null;
}

export interface EditChatResponse {
  edited_message: { id: string; message: string; edited_at: string | null };
}

export interface SendChatResponse {
  message: string;
  new_message: OutgoingChatMessage;
}

export interface ChatInvite {
  id: string;
  fullname: string;
  invitee: {
    lemon_id_short: string;
    lemon_id_full: string;
    username: string;
    industry: string | null;
    bio: string | null;
  };
  message: string | null;
  // Whole km from the viewer, computed by the backend; null when unknown.
  distance_km: number | null;
}

export interface InvitesResponse {
  invites: ChatInvite[];
}

export interface InviteResponseResult {
  message: string;
}

export interface FoundUser {
  id: string;
  fullname: string;
  username: string;
  industry: string | null;
  lemon_id: string;
  short_lemon_id: string;
  long_lemon_id: string;
  bio: string | null;
  socials: Array<{ name: string; value: string }>;
  profile_image: string | null;
  // Whole km from the viewer, computed by the backend; null when unknown.
  distance_km: number | null;
  hasConnected: boolean;
}

export interface SendInvitePayload {
  invitee_id: string;
  message?: string;
}

export interface SendInviteResponse {
  invite_sent: ChatInvite;
}

export interface ConnectionInfo {
  user: {
    fullname: string;
    username: string;
    industry: string | null;
    lemon_id_short: string;
    lemon_id_full: string;
    longitude: number | null;
    latitude: number | null;
    // Confirmed live: the backend returns these as raw DB values
    // (0/1, not real booleans; location is a raw column too, not a
    // formatted string) — not narrowed further since nothing in the
    // frontend reads `location`, and `visibility` is only ever used
    // truthily.
    visibility: boolean | number;
    location: unknown;
  };
  visible_users: unknown[];
}

export interface UpdateVisibilityResponse {
  user_connect_info: unknown;
}

export interface ProfileLink {
  id: string;
  name: string;
  image: string | null;
}

export interface GalleryItem {
  id: string;
  url: string;
  caption: string | null;
  // When the photo was added.
  created_at: string;
  comments_count: number;
}

export interface GalleryComment {
  id: string;
  body: string;
  created_at: string;
  can_delete: boolean;
  user: { id: string; fullname: string; username: string; profile_image: string | null };
}

export interface GalleryCommentsResponse {
  comments: GalleryComment[];
  // Only the owner, their followers and their connections can write.
  can_comment: boolean;
}

export interface FollowPerson {
  id: string;
  username: string;
  fullname: string;
  avatar: string | null;
  industry: string | null;
  lemon_id: string;
  // The signed-in user follows them.
  is_following: boolean;
  // They follow the signed-in user.
  follows_you: boolean;
  since: string | null;
}

export type FollowListType = "followers" | "following";

export interface FollowListPage {
  type: FollowListType;
  people: FollowPerson[];
  page: number;
  per_page: number;
  total: number;
  has_more: boolean;
}

export interface ConnectProfile {
  id: string;
  username: string;
  fullname: string;
  avatar: string | null;
  bio: string | null;
  industry: string | null;
  lemon_id: string;
  is_me: boolean;
  connection: "connected" | "pending" | "none";
  is_following: boolean;
  followers_count: number;
  following_count: number;
  gallery: GalleryItem[];
  tribes: ProfileLink[];
  businesses: ProfileLink[];
  events: Array<ProfileLink & { start_date: string }>;
}

export interface Story {
  id: string;
  media_url: string;
  caption: string | null;
  created_at: string;
}

export interface StoryPerson {
  user_id: string;
  username: string;
  avatar: string | null;
  is_me: boolean;
  stories: Story[];
}

export interface MapPerson {
  id: string;
  username: string;
  avatar: string | null;
  industry: string | null;
  lemon_id: string;
  latitude: number;
  longitude: number;
  connection: "connected" | "pending" | "none";
}

export interface ConnectMap {
  on_map: boolean;
  center: { latitude: number; longitude: number } | null;
  users: MapPerson[];
}

export interface MediaPostPayload {
  url: string;
  caption: string | null;
}

export interface ReportContentPayload {
  type: "stories" | "gallery-items" | "business-offers" | "broadcasts";
  content_id: string;
  reason: string;
}

export const connectApi = {
  reportContent: (data: ReportContentPayload) =>
    browserApi.post<{ reported: boolean }>(userConnectRoutes.REPORT, data),

  getProfile: (userId: string) =>
    browserApi.get<{ profile: ConnectProfile }>(buildPath(userConnectRoutes.PROFILE, { userId })),

  getFollowList: (type: FollowListType, page: number) =>
    browserApi.get<FollowListPage>(userConnectRoutes.FOLLOWERS, {
      params: { type, page, per_page: 20 },
    }),

  setFollow: (userId: string, follow: boolean) =>
    follow
      ? browserApi.post<{ is_following: boolean }>(buildPath(userConnectRoutes.FOLLOW, { userId }))
      : browserApi.delete<{ is_following: boolean }>(
          buildPath(userConnectRoutes.UNFOLLOW, { userId }),
        ),

  addGalleryItem: (data: MediaPostPayload) =>
    browserApi.post<{ item: GalleryItem }>(userConnectRoutes.GALLERY_ADD, data),

  deleteGalleryItem: (id: string) =>
    browserApi.delete<{ deleted: boolean }>(buildPath(userConnectRoutes.GALLERY_DELETE, { id })),

  getGalleryComments: (itemId: string) =>
    browserApi.get<GalleryCommentsResponse>(
      buildPath(userConnectRoutes.GALLERY_COMMENTS, { id: itemId }),
    ),

  addGalleryComment: (itemId: string, body: string) =>
    browserApi.post<{ comment: GalleryComment }>(
      buildPath(userConnectRoutes.GALLERY_COMMENTS_ADD, { id: itemId }),
      { body },
    ),

  deleteGalleryComment: (commentId: string) =>
    browserApi.delete<{ deleted: boolean }>(
      buildPath(userConnectRoutes.GALLERY_COMMENTS_DELETE, { id: commentId }),
    ),

  getStories: (scope?: "tribes") =>
    browserApi.get<{ people: StoryPerson[] }>(userConnectRoutes.STORIES_LIST, {
      params: scope ? { scope } : undefined,
    }),

  addStory: (data: MediaPostPayload) =>
    browserApi.post<{ story: Story }>(userConnectRoutes.STORIES_CREATE, data),

  deleteStory: (id: string) =>
    browserApi.delete<{ deleted: boolean }>(buildPath(userConnectRoutes.STORIES_DELETE, { id })),

  sendBroadcast: (message: string) =>
    browserApi.post<{ recipients: number; followers: number; limit: number | null }>(
      userConnectRoutes.BROADCAST,
      { message },
    ),

  getMap: () => browserApi.get<ConnectMap>(userConnectRoutes.MAP_SHOW),

  updateMap: (data: { on_map: boolean; latitude?: number; longitude?: number }) =>
    browserApi.patch<{ on_map: boolean }>(userConnectRoutes.MAP_UPDATE, data),

  getChat: (receiverId: string) =>
    browserApi.get<ChatDetailResponse>(userMessagesRoutes.CHAT, {
      params: { receiver_id: receiverId },
    }),

  sendChat: (receiverId: string | null, message: string | null, media: string[]) =>
    browserApi.post<SendChatResponse>(
      userMessagesRoutes.SEND,
      { message, media },
      { params: { receiver_id: receiverId } },
    ),

  sendTyping: (receiverId: string) =>
    browserApi.post<{ message: string }>(userMessagesRoutes.TYPING, { receiver_id: receiverId }),

  editChat: (id: string, message: string) =>
    browserApi.patch<EditChatResponse>(buildPath(userMessagesRoutes.EDIT, { id }), { message }),

  blockUser: (receiverId: string) =>
    browserApi.post<{ message: string }>(userMessagesRoutes.BLOCK, { receiver_id: receiverId }),

  unblockUser: (receiverId: string) =>
    browserApi.post<{ message: string }>(userMessagesRoutes.UNBLOCK, { receiver_id: receiverId }),

  endChat: (receiverId: string) =>
    browserApi.post<{ message: string }>(userMessagesRoutes.END, { receiver_id: receiverId }),

  clearChat: (receiverId: string) =>
    browserApi.post<{ message: string }>(userMessagesRoutes.CLEAR, { receiver_id: receiverId }),

  inviteResponse: (id: string, option: "accepted" | "rejected") =>
    browserApi.post<InviteResponseResult>(buildPath(userConnectRoutes.INVITES_RESPOND, { id }), {
      option,
    }),

  findUser: (search: string) =>
    browserApi.get<FoundUser[]>(userConnectRoutes.FIND_USER, { params: { search } }),

  sendInvite: (data: SendInvitePayload) =>
    browserApi.post<SendInviteResponse>(userConnectRoutes.INVITES_SEND, data),

  getInvites: () => browserApi.get<InvitesResponse>(userConnectRoutes.INVITES_LIST),

  getConnection: () => browserApi.get<ConnectionInfo>(userConnectRoutes.INDEX),

  getMessages: () => browserApi.get<ChatHistoryResponse>(userMessagesRoutes.HISTORY),

  updateVisibility: (visible: boolean) =>
    browserApi.patch<UpdateVisibilityResponse>(userConnectRoutes.UPDATE_VISIBILITY, {
      visibility: visible,
    }),

  // Delegates to the one real implementation in features/shared/api.ts —
  // this domain doesn't own the upload endpoint, it just needs it too.
  uploadMultiple: (formData: FormData) => sharedApi.uploadMultipleFiles(formData),
};

/** What a signed-out visitor sees of a profile. */
export interface ProfilePreview {
  id: string;
  username: string | null;
  fullname: string | null;
  avatar: string | null;
  bio: string;
  followers_count: number;
}
