// Endpoints for the tribes domain over the BFF transport (browserApi).
import { browserApi } from "@/lib/browser-api";
import {
  userTribesRoutes,
  userThreadsRoutes,
  sharedUtilitiesRoutes,
  buildPath,
} from "@lemonade/api-types/generated";
import type {
  DecideTribeJoinRequestRequest,
  SearchTribesRequest,
} from "@lemonade/api-types/generated";
import { sharedApi } from "@/features/shared";
import type {
  TribeInterface,
  Thread,
  ThreadComment,
  FeedThread,
} from "@/interfaces/TribeInterface";

export interface TribesListResponse {
  tribes: TribeInterface[];
}

/** What a signed-out visitor may see of an open tribe. */
export interface PublicTribeResponse {
  tribe: {
    tribe_name: string;
    slug: string;
    category: string;
    description: string;
    image: string | null;
    monetized: boolean;
    membership_fee: string;
    members: number;
    threads: number;
    created_by: string;
    created_at: string;
  };
}

export interface TribeDetailResponse {
  tribe: TribeInterface;
  threads: Thread[];
}

// Monetized tribes route through Paystack (authorization_url/reference);
// free tribes join immediately (message/tribe) — one endpoint, two response
// shapes, mirroring ProcessTribeJoin's actual branch.
export interface JoinTribeResponse {
  message?: string;
  // Set when the owner has to approve first.
  requested?: boolean;
  tribe?: TribeInterface;
  authorization_url?: string;
  reference?: string;
}

export interface CreateThreadPayload {
  topic?: string;
  thoughts: string;
  media?: string[];
  videos?: string[];
  attachments?: { url: string; name: string; type: "audio" | "document" }[];
  tags?: string[];
  polls?: boolean;
  thread_polls?: {
    title: string;
    options: string[];
    start_at: string;
    end_at: string;
  } | null;
}

export interface CreateThreadResponse {
  thread: Thread;
}

export interface LikeThreadResponse {
  thread: Thread;
}

export interface SubmitVotePayload {
  option_id: number;
}

export interface SubmitVoteResponse {
  message: string;
  thread: Thread;
}

export type { FeedThread };

export interface FeedTribe {
  id: string;
  slug: string;
  name: string;
  image: string | null;
}

export interface FeedResponse {
  threads: FeedThread[];
  joined_tribes: FeedTribe[];
  page: number;
  per_page: number;
  total: number;
  has_more: boolean;
}

export interface ThreadsResponse {
  threads: Thread[];
}

export interface ViewProfileResponse {
  user: unknown;
}

// ThreadController::pinThread puts the *thread object* under the data key
// 'message' (`data: ['message' => $response['thread']]`) and uses the
// pinned/unpinned wording as the envelope's top-level `message` instead —
// which browserApi's unwrap() discards, keeping only `data`. So the
// response the frontend actually sees carries the thread but no signal of
// which way the toggle went; mutations.ts's usePinThreadMutation works
// around this by having the caller pass in the thread's pinned state from
// before the call and flipping it, rather than trying to read it back here.
// Confirmed live via a real pin/unpin round-trip against the dev backend.
export interface PinThreadResponse {
  message: Thread;
}

export interface ReportThreadPayload {
  report: string;
}

export interface DeleteThreadResponse {
  thread_id: string;
}

export interface EditThreadPayload {
  topic?: string;
  thoughts?: string;
}

export interface EditThreadResponse {
  thread_id: string;
  topic: string;
  thoughts: string;
  edited_at: string;
}

export interface EditCommentResponse {
  comment_id: string;
  body: string;
  edited_at: string;
}

// A free tribe is deleted at once; a paid one waits for an admin.
export interface DeleteTribeResponse {
  deleted: boolean;
  status: "deleted" | "pending_approval";
  message: string;
}

export interface SearchTribeResponse {
  tribes: TribeInterface[];
}

export interface JoinRequestsResponse {
  requests: {
    id: string;
    user: { id: string; fullname: string; username: string | null; avatar: string | null };
    created_at: string;
  }[];
}

export interface AddTribeMemberPayload {
  usernames: string[];
}

export interface AddTribeMemberResponse {
  members: unknown[];
  tribe: TribeInterface;
}

export interface PostCommentPayload {
  body: string;
}

export interface PostCommentResponse {
  comment: ThreadComment;
}

export interface CreateTribePayload {
  tribe_name: string;
  category: string;
  description: string;
  image: string;
  private: boolean;
  monetized: boolean;
  membership_fee?: number;
  members?: string[];
}

export interface CreateTribeResponse {
  tribe: TribeInterface;
}

export interface TribeCategoriesResponse {
  categories: { name: string }[];
}

export interface ReportCategoriesResponse {
  categories: { id: string; name: string; description: string | null }[];
}

export const tribesApi = {
  getTribes: (tribeType: string) =>
    browserApi.get<TribesListResponse>(`${userTribesRoutes.LIST}?type=${tribeType}`),

  getTribe: (id: string) =>
    browserApi.get<TribeDetailResponse>(buildPath(userTribesRoutes.SHOW, { id })),

  changeTribeType: (slug: string) =>
    browserApi.patch<{ tribe: TribeInterface }>(
      buildPath(userTribesRoutes.CHANGE_TYPE, { id: slug }),
      {},
    ),

  joinTribe: (id: string, data: { redirect_url?: string | null }) =>
    browserApi.post<JoinTribeResponse>(buildPath(userTribesRoutes.JOIN, { id }), data),

  createThread: (id: number | string, data: CreateThreadPayload) =>
    browserApi.post<CreateThreadResponse>(
      buildPath(userTribesRoutes.THREADS_CREATE, { forum: id }),
      data,
    ),

  likeThread: (tribeId: number | string, id: number | string) =>
    browserApi.post<LikeThreadResponse>(
      buildPath(userThreadsRoutes.POST_LIKE, { tribe_id: tribeId, id }),
      {},
    ),

  submitVote: (
    tribeId: number | string,
    threadId: string | string,
    pollId: number | string,
    data: SubmitVotePayload,
  ) =>
    browserApi.post<SubmitVoteResponse>(
      buildPath(userThreadsRoutes.POLL_ACTION, {
        tribe_id: tribeId,
        thread_id: threadId,
        poll_id: pollId,
      }),
      data,
    ),

  getFeed: (params: { tribe?: string; page: number; suggested?: 1 }) =>
    browserApi.get<FeedResponse>(userTribesRoutes.FEED, { params }),

  getThreads: (id: string) =>
    browserApi.get<ThreadsResponse>(buildPath(userTribesRoutes.THREADS_LIST, { forum: id })),

  filterThreads: (id: number | string, data: { filter: string }) =>
    browserApi.post<ThreadsResponse>(buildPath(userTribesRoutes.THREADS_SORT, { forum: id }), data),

  viewProfile: (id: number | string) =>
    browserApi.get<ViewProfileResponse>(buildPath(userThreadsRoutes.VIEW_PROFILE, { id })),

  pinThread: (id: number | string) =>
    browserApi.post<PinThreadResponse>(buildPath(userThreadsRoutes.PIN, { id }), {}),

  getPinThreads: (id: string) =>
    browserApi.get<ThreadsResponse>(buildPath(userThreadsRoutes.PINNED, { id })),

  reportThread: (id: number | string, data: ReportThreadPayload) =>
    browserApi.post<{ report: unknown }>(buildPath(userThreadsRoutes.REPORT, { id }), data),

  deleteThread: (id: number | string) =>
    browserApi.delete<DeleteThreadResponse>(buildPath(userThreadsRoutes.DELETE, { id })),

  editThread: (id: string, data: EditThreadPayload) =>
    browserApi.patch<EditThreadResponse>(buildPath(userThreadsRoutes.EDIT, { id }), data),

  editComment: (id: string, body: string) =>
    browserApi.patch<EditCommentResponse>(buildPath(userThreadsRoutes.COMMENTS_EDIT, { id }), {
      body,
    }),

  deleteComment: (id: string) =>
    browserApi.delete<{ comment_id: string }>(buildPath(userThreadsRoutes.COMMENTS_DELETE, { id })),

  deleteTribe: (id: string, reason?: string) =>
    browserApi.delete<DeleteTribeResponse>(buildPath(userTribesRoutes.DELETE, { id }), {
      data: reason ? { reason } : undefined,
    }),

  searchTribe: (data: SearchTribesRequest) =>
    browserApi.post<SearchTribeResponse>(userTribesRoutes.SEARCH, data),

  getJoinRequests: (slug: string) =>
    browserApi.get<JoinRequestsResponse>(
      buildPath(userTribesRoutes.JOIN_REQUESTS_LIST, { id: slug }),
    ),

  decideJoinRequest: (id: string, data: DecideTribeJoinRequestRequest) =>
    browserApi.patch<{ status: string }>(
      buildPath(userTribesRoutes.JOIN_REQUESTS_DECIDE, { request_id: id }),
      data,
    ),

  addTribeMember: (id: string, data: AddTribeMemberPayload) =>
    browserApi.post<AddTribeMemberResponse>(buildPath(userTribesRoutes.ADD_MEMBER, { id }), data),

  removeTribeMember: (slug: string, userId: string) =>
    browserApi.delete<{ message?: string }>(
      buildPath(userTribesRoutes.REMOVE_MEMBER, { id: slug }),
      { params: { user_id: userId } },
    ),

  setMemberRole: (slug: string, userId: string, role: "admin" | "member") =>
    browserApi.patch<{ role: string }>(buildPath(userTribesRoutes.MEMBERS_ROLE, { id: slug }), {
      user_id: userId,
      role,
    }),

  // A post's comments, loaded only when someone opens them.
  getComments: (tribeId: number | string, threadId: string) =>
    browserApi.get<{ comments: ThreadComment[] }>(
      buildPath(userThreadsRoutes.COMMENTS, { tribe_id: tribeId, id: threadId }),
    ),

  postComment: (tribeId: number | string, threadId: string | string, data: PostCommentPayload) =>
    browserApi.post<PostCommentResponse>(
      buildPath(userThreadsRoutes.POST_COMMENT, { tribe_id: tribeId, id: threadId }),
      data,
    ),

  createTribe: (values: CreateTribePayload) =>
    browserApi.post<CreateTribeResponse>(userTribesRoutes.CREATE, values),

  getTribeCategories: () =>
    browserApi.get<TribeCategoriesResponse>(sharedUtilitiesRoutes.TRIBES_CATEGORIES),

  getReportCategories: () =>
    browserApi.get<ReportCategoriesResponse>(sharedUtilitiesRoutes.REPORT_CATEGORIES),

  upload: (formData: FormData) => sharedApi.uploadFile(formData),
  uploadMultiple: (formData: FormData) => sharedApi.uploadMultipleFiles(formData),
};
