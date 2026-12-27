"use client";
import { Button } from "@lemonade/ui";
import { images } from "@/lib/images";
import { FallbackImage } from "@/components/global/FallbackImage";
import React, { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import {
  Heart as HeartIcon,
  MessageCircle as ChatIcon,
  MoreVertical as MoreIcon,
  Flag as FlagIcon,
  Trash2 as TrashIcon,
  Pin as PinIcon,
  Pencil as EditIcon,
  User as UserIcon,
  Bookmark as BookmarkIcon,
  Share2 as ShareIcon,
} from "lucide-react";
import Link from "next/link";
import { useBookmarkPostMutation } from "@/features/posts/mutations";
import { routes } from "@/lib/routes";
import ImageCarousel from "@/components/global/ImageCarousel";
import CommentsSection from "./CommentSection";
import { ThreadAttachments } from "./ThreadAttachments";
import { PostVideos } from "./PostVideos";
import EditThreadModal from "./EditThreadModal";
import { useAppDispatch } from "@/redux/hook";
import {
  usePostCommentMutation,
  useLikeThreadMutation,
  useSubmitVoteMutation,
} from "@/features/tribes/mutations";
import { useThreadCommentsQuery } from "@/features/tribes/queries";
import { updateToastifyReducer } from "@/redux/toastifySlice";
import { apiMessage } from "@/lib/api-message";
import type { Thread, TribeInterface } from "@/interfaces/TribeInterface";
import { getInitials } from "@/lib/helper";

interface ModalPosition {
  top: number;
  left: number;
}

interface ThreadCardProps {
  thread: Thread;
  tribe_id: number | undefined;
  toggle: () => void;
  switchUserId: (id: string) => void;
  pinThread: (id: string) => void;
  toggleThreadId: (id: string) => void;
  toggleDeleteThread: (id: string) => void;
  tribe: TribeInterface | null;
  // The thread a shared or feed link points at.
  highlight?: boolean;
}

const ThreadCard: React.FC<ThreadCardProps> = ({
  thread,
  tribe,
  tribe_id,
  switchUserId,
  pinThread,
  toggleThreadId,
  toggleDeleteThread,
  highlight = false,
}) => {
  const dispatch = useAppDispatch();
  // Actions use the tribe id; the thread lists are keyed by slug.
  // Only members (and the owner) can comment.
  const canComment = Boolean(tribe?.has_joined || tribe?.owner);
  const postCommentMutation = usePostCommentMutation(tribe?.slug ?? "");
  const likeThreadMutation = useLikeThreadMutation();
  const submitVoteMutation = useSubmitVoteMutation(tribe?.slug ?? "");
  const bookmarkMutation = useBookmarkPostMutation();
  const [bookmarked, setBookmarked] = useState(Boolean(thread?.bookmarked));
  // The owner and admins moderate the tribe.
  const canManage = Boolean(tribe?.can_manage || tribe?.owner);
  const authorId = thread?.created_by?.user?.id;

  const [isExpanded, setIsExpanded] = useState(false);
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [showComments, setShowComments] = useState(false);
  // Comments load the first time they are opened, not with the feed.
  const commentsQuery = useThreadCommentsQuery(tribe_id, thread.id, { enabled: showComments });
  const [hasLiked, setHasLiked] = useState(thread?.hasLiked || false);
  const [likeCount, setLikeCount] = useState(thread?.likes || 0);

  const [isEditOpen, setEditOpen] = useState(false);
  const [isModalVisible, setModalVisible] = useState(false);
  const [modalPosition, setModalPosition] = useState<ModalPosition | null>(null);
  const modalRef = useRef<HTMLDivElement>(null);
  const moreIconRef = useRef<HTMLDivElement>(null);

  // --- Modal close on outside click or Esc
  useEffect(() => {
    const close = (e: MouseEvent | KeyboardEvent) => {
      if (
        e instanceof KeyboardEvent
          ? e.key === "Escape"
          : modalRef.current &&
            moreIconRef.current &&
            !modalRef.current.contains(e.target as Node) &&
            !moreIconRef.current.contains(e.target as Node)
      ) {
        setModalVisible(false);
      }
    };
    if (isModalVisible) {
      document.addEventListener("mousedown", close);
      document.addEventListener("keydown", close);
    }
    return () => {
      document.removeEventListener("mousedown", close);
      document.removeEventListener("keydown", close);
    };
  }, [isModalVisible]);

  // --- Comment submit
  const handleSubmitComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!comment.trim()) return;

    setSubmitting(true);
    try {
      await postCommentMutation.mutateAsync({
        tribeId: tribe_id as number,
        threadId: thread.id,
        data: { body: comment },
      });
      setComment("");
      setShowComments(false);
      dispatch(
        updateToastifyReducer({
          show: true,
          message: apiMessage("Posted comment successfully"),
          type: "success",
        }),
      );
    } catch {
      dispatch(
        updateToastifyReducer({
          show: true,
          message: "Failed to post comment",
          type: "error",
        }),
      );
    } finally {
      setSubmitting(false);
    }
  };

  // --- Likes (optimistic update)
  const postLike = useCallback(async () => {
    const prevLiked = hasLiked;
    const prevCount = likeCount;
    setHasLiked(!prevLiked);
    setLikeCount(prevLiked ? prevCount - 1 : prevCount + 1);

    try {
      await likeThreadMutation.mutateAsync({ tribeId: tribe_id as number, threadId: thread.id });
    } catch {
      setHasLiked(prevLiked);
      setLikeCount(prevCount);
      dispatch(
        updateToastifyReducer({
          show: true,
          message: "Failed to like post",
          type: "error",
        }),
      );
    }
  }, [hasLiked, likeCount, thread.id, tribe_id, likeThreadMutation, dispatch]);

  // --- Save for later
  const toggleBookmark = () => {
    const was = bookmarked;
    setBookmarked(!was);
    bookmarkMutation.mutate(thread.id, {
      onSuccess: (result) =>
        dispatch(
          updateToastifyReducer({
            show: true,
            message: result.bookmarked ? "Saved to your bookmarks" : "Removed from your bookmarks",
            type: "success",
          }),
        ),
      onError: () => {
        setBookmarked(was);
        dispatch(
          updateToastifyReducer({ show: true, message: "Could not save the post", type: "error" }),
        );
      },
    });
  };

  // --- Share a link to this post
  const share = async () => {
    const url = `${window.location.origin}${routes.POST(thread.slug ?? thread.id)}`;
    try {
      if (navigator.share) {
        await navigator.share({ title: thread.topic || "Post on Lemonade", url });
        return;
      }
      await navigator.clipboard.writeText(url);
      dispatch(updateToastifyReducer({ show: true, message: "Link copied", type: "success" }));
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") return;
      dispatch(
        updateToastifyReducer({ show: true, message: "Could not copy the link", type: "error" }),
      );
    }
  };

  // --- Poll vote
  const pollVote = (option_id: number) =>
    submitVoteMutation.mutate(
      {
        tribeId: tribe_id as number,
        threadId: thread.id,
        pollId: thread.thread_polls.id,
        data: { option_id },
      },
      {
        onSuccess: () =>
          dispatch(
            updateToastifyReducer({
              show: true,
              message: apiMessage("Vote submitted"),
              type: "success",
            }),
          ),
        onError: () =>
          dispatch(
            updateToastifyReducer({ show: true, message: "Error submitting vote", type: "error" }),
          ),
      },
    );

  // --- Modal open positioning
  const handleMoreIconClick = () => {
    if (!moreIconRef.current) return;
    const rect = moreIconRef.current.getBoundingClientRect();
    setModalPosition({
      top: rect.top + window.scrollY + 25,
      left: rect.right + window.scrollX - 150,
    });
    setModalVisible(!isModalVisible);
  };

  const charLimit = 200;
  const truncatedText =
    !thread.thoughts || thread.thoughts.length <= charLimit
      ? thread.thoughts
      : `${thread.thoughts.slice(0, charLimit)}...`;

  return (
    <div
      className={`grid h-full w-full gap-8 rounded-xl p-4 transition-shadow ${
        highlight ? "ring-light-green ring-2" : ""
      }`}
      id={`pinned-${thread.id}`}
    >
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Link
            href={authorId ? routes.CONNECT_PROFILE(authorId) : "#"}
            aria-label={`View ${thread?.created_by?.user?.username ?? "author"}'s profile`}
            className="flex items-center gap-2"
          >
            {thread?.created_by?.user?.avatar ? (
              <FallbackImage
                src={thread?.created_by?.user?.avatar}
                fallbackSrc={images.AVATAR_4}
                alt="avatar"
                width={48}
                height={48}
                className="h-12 w-12 rounded-2xl border border-gray-200"
              />
            ) : (
              <div className="bg-gradient-green flex h-10 w-10 items-center justify-center rounded-full border-2 border-[#3B4152] text-sm font-medium text-white transition-all duration-300 ease-in-out group-hover:scale-110 group-hover:border-green-400 group-hover:bg-gradient-to-r group-hover:from-green-500 group-hover:to-emerald-600 group-hover:shadow-[0_0_10px_rgba(34,197,94,0.4)]">
                <p className="font-ruso text-body-xl">
                  {getInitials(thread?.created_by?.user?.fullname)}
                </p>
              </div>
            )}

            <div className="flex items-center gap-1">
              <p className="text-sm font-semibold">{thread?.created_by?.user?.username}</p>
              {thread?.created_by?.user?.verified && (
                <Image src={images.VERIFIED} alt="verified" width={13} height={13} />
              )}
            </div>
          </Link>
          <span className="text-xs text-gray-500">{thread?.created_at}</span>
          {thread?.edited_at && <span className="text-xs text-gray-400">(edited)</span>}
        </div>
        <div ref={moreIconRef}>
          <MoreIcon className="h-5 w-5 cursor-pointer" onClick={handleMoreIconClick} />
        </div>
      </div>

      {/* Content */}
      <div>
        {thread?.topic && <p className="text-sm font-semibold">{thread.topic}</p>}
        <p className="mt-2 text-sm text-gray-700">{isExpanded ? thread.thoughts : truncatedText}</p>
        {thread?.thoughts && thread.thoughts.length > charLimit && (
          <button
            className="text-light-green mt-1 text-sm"
            onClick={() => setIsExpanded(!isExpanded)}
          >
            {isExpanded ? "See less" : "See more"}
          </button>
        )}
      </div>

      {thread?.media?.length > 0 && <ImageCarousel images={thread.media} />}

      {thread?.videos?.length > 0 && <PostVideos videos={thread.videos} />}

      {Boolean(thread?.attachments?.length) && (
        <ThreadAttachments attachments={thread.attachments ?? []} />
      )}

      {/* Polls */}
      {thread?.polls && thread?.thread_polls?.options?.length > 0 && (
        <div className="mt-4 space-y-3">
          <p className="text-base font-medium">{thread.thread_polls.title}</p>
          {thread.thread_polls.options.map((opt) => (
            <div
              key={opt.id}
              className="relative h-10 w-full cursor-pointer overflow-hidden rounded-lg bg-gray-100"
              onClick={() => pollVote(opt.id)}
            >
              <div
                className="bg-light-green-90 absolute top-0 left-0 h-full transition-all"
                style={{ width: `${opt.vote_percentage}%` }}
              />
              <div className="relative z-10 flex h-full items-center justify-between px-3">
                <span>{opt.content}</span>
                <span>{opt.vote_percentage}%</span>
              </div>
            </div>
          ))}
          <p className="text-xs text-gray-500">
            {thread.thread_polls.total_votes} vote
            {thread.thread_polls.total_votes !== 1 && "s"}
          </p>
        </div>
      )}

      {/* Actions */}
      <div className="flex gap-3">
        <button
          onClick={postLike}
          className="flex items-center gap-1 rounded-lg bg-gray-100 px-3 py-1.5"
        >
          {hasLiked ? (
            <HeartIcon className="h-5 w-5 fill-green-400 text-green-400" />
          ) : (
            <HeartIcon className="h-5 w-5" />
          )}
          <span className="text-sm">{likeCount}</span>
        </button>

        <button
          type="button"
          aria-label="Comments"
          aria-expanded={showComments}
          onClick={() => setShowComments(!showComments)}
          className="flex items-center gap-1 rounded-lg bg-gray-100 px-3 py-1.5"
        >
          <ChatIcon className="h-5 w-5" />
          <span className="text-sm">{thread?.comments}</span>
        </button>

        <button
          type="button"
          aria-label="Share post"
          onClick={share}
          className="flex items-center gap-1 rounded-lg bg-gray-100 px-3 py-1.5"
        >
          <ShareIcon className="h-5 w-5" />
        </button>

        <button
          type="button"
          aria-label={bookmarked ? "Remove bookmark" : "Bookmark post"}
          aria-pressed={bookmarked}
          onClick={toggleBookmark}
          className="flex items-center gap-1 rounded-lg bg-gray-100 px-3 py-1.5"
        >
          <BookmarkIcon
            className={`h-5 w-5 ${bookmarked ? "fill-green-400 text-green-400" : ""}`}
          />
        </button>
      </div>

      {/* Comments */}
      <CommentsSection
        comments={commentsQuery.data?.comments ?? []}
        isLoading={commentsQuery.isLoading}
        isError={commentsQuery.isError}
        isVisible={showComments}
        onToggleVisibility={() => null}
        onLikeComment={() => null}
        onReplyToComment={() => null}
        thread={thread}
        tribeSlug={tribe?.slug ?? ""}
        canReply={canComment}
        canModerate={canManage}
      />

      {/* Comment Form */}
      {canComment && showComments && (
        <form onSubmit={handleSubmitComment} className="flex flex-col gap-2">
          <textarea
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="Write a comment..."
            className="focus:ring-light-green h-20 w-full resize-none rounded-md border border-gray-300 p-2 focus:ring-1"
          />
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowComments(false)}
              className="rounded-md border border-gray-300 px-3 py-1 text-sm"
            >
              Cancel
            </button>
            <Button
              variant="brand"
              className="px-4 py-1.5 text-sm"
              type="submit"
              disabled={submitting || !comment.trim()}
            >
              {submitting ? "Posting..." : "Post"}
            </Button>
          </div>
        </form>
      )}

      {/* Modal */}
      {isModalVisible && modalPosition && (
        <div
          ref={modalRef}
          className="absolute z-10 w-44 rounded-xl bg-white shadow-lg"
          style={{ top: modalPosition.top, left: modalPosition.left }}
        >
          {!thread?.owner && (
            <ModalItem
              icon={<UserIcon size={16} />}
              label="View profile"
              onClick={() => switchUserId(thread.created_by.user.id)}
            />
          )}
          {canManage && (
            <ModalItem
              icon={<PinIcon size={16} />}
              label={thread?.pinned ? "Unpin Thread" : "Pin Thread"}
              onClick={() => pinThread(thread.id)}
            />
          )}
          {tribe?.has_joined && (
            <>
              <ModalItem
                icon={<FlagIcon size={16} />}
                label="Report Thread"
                onClick={() => toggleThreadId(thread.id)}
              />
            </>
          )}
          {thread?.owner && (
            <ModalItem
              icon={<EditIcon size={16} />}
              label="Edit Thread"
              onClick={() => {
                setModalVisible(false);
                setEditOpen(true);
              }}
            />
          )}
          {(thread?.owner || canManage) && (
            <ModalItem
              icon={<TrashIcon size={16} className="text-red-500" />}
              label="Delete Thread"
              danger
              onClick={() => toggleDeleteThread(thread.id)}
            />
          )}
        </div>
      )}
      <EditThreadModal
        isOpen={isEditOpen}
        toggle={() => setEditOpen(false)}
        tribeSlug={tribe?.slug ?? ""}
        threadId={thread.id}
        topic={thread.topic}
        thoughts={thread.thoughts}
      />
      <div className="w-full border-b" />
    </div>
  );
};

// Reusable modal item
const ModalItem = ({
  icon,
  label,
  onClick,
  danger = false,
}: {
  icon: React.ReactNode;
  label: string;
  onClick: () => void;
  danger?: boolean;
}) => (
  <div
    onClick={onClick}
    className={`flex cursor-pointer items-center gap-2 px-4 py-2 hover:bg-gray-50 ${
      danger ? "text-red-500 hover:bg-red-50" : "text-gray-800"
    }`}
  >
    {icon}
    <span className="text-sm">{label}</span>
  </div>
);

export default ThreadCard;
