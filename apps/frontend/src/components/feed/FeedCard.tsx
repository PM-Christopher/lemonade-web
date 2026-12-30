"use client";
import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Bookmark as BookmarkIcon,
  Coins as TipIcon,
  Heart as HeartIcon,
  MessageCircle as CommentIcon,
  Share2 as ShareIcon,
} from "lucide-react";
import { FallbackImage } from "@/components/global/FallbackImage";
import { useBookmarkPostMutation, useLikePostMutation } from "@/features/posts/mutations";
import { InlineComments } from "@/components/feed/InlineComments";
import { TipModal } from "@/components/feed/TipModal";
import { formatMinorNaira } from "@/lib/formatNumber";
import type { FeedThread } from "@/features/tribes/api";
import { useAppDispatch } from "@/redux/hook";
import { updateToastifyReducer } from "@/redux/toastifySlice";
import { PostVideos } from "@/components/tribe/PostVideos";
import { images } from "@/lib/images";
import { routes } from "@/lib/routes";
import { getInitials } from "@/lib/helper";

const TITLE_CHARS = 60;
const PREVIEW_CHARS = 100;

const cut = (value: string, limit: number) =>
  value.length > limit ? `${value.slice(0, limit).trimEnd()}...` : value;

/** One thread in the feed, with the tribe it came from and a way into that tribe. */
export function FeedCard({
  thread,
  viewerUsername,
}: {
  thread: FeedThread;
  // The signed-in reader, so their own posts offer "Promote".
  viewerUsername?: string;
}) {
  const dispatch = useAppDispatch();
  const likeMutation = useLikePostMutation();
  const bookmarkMutation = useBookmarkPostMutation();
  const [bookmarked, setBookmarked] = useState(Boolean(thread.bookmarked));
  const [hasLiked, setHasLiked] = useState(thread.hasLiked);
  const [likes, setLikes] = useState(thread.likes);
  const [commentsOpen, setCommentsOpen] = useState(false);
  const [comments, setComments] = useState(thread.comments);
  const [tipping, setTipping] = useState(false);

  const author = thread.created_by?.user;
  const tribe = thread.tribe;
  const postHref = routes.POST(thread.slug ?? thread.id);
  // A tribe post opens its tribe. A public post opens its own page.
  // It opens the tribe at that very thread, so the reader lands on the post they picked.
  const detailHref = tribe ? `${routes.TRIBE_DETAIL(tribe.slug)}?thread=${thread.id}` : postHref;
  const tribeHref = tribe ? routes.TRIBE_DETAIL(tribe.slug) : postHref;
  const canComment = !tribe || thread.from_joined_tribe;
  const text = thread.thoughts ?? "";
  const isLong = text.length > PREVIEW_CHARS;
  const isMine = Boolean(viewerUsername) && author?.username === viewerUsername;

  const toggleLike = () => {
    const wasLiked = hasLiked;
    setHasLiked(!wasLiked);
    setLikes((count) => count + (wasLiked ? -1 : 1));
    likeMutation.mutate(thread.id, {
      onError: () => {
        setHasLiked(wasLiked);
        setLikes((count) => count + (wasLiked ? 1 : -1));
        dispatch(
          updateToastifyReducer({ show: true, message: "Failed to like post", type: "error" }),
        );
      },
    });
  };

  const toggleBookmark = () => {
    const was = bookmarked;
    setBookmarked(!was);
    bookmarkMutation.mutate(thread.id, {
      onError: () => {
        setBookmarked(was);
        dispatch(
          updateToastifyReducer({ show: true, message: "Could not save the post", type: "error" }),
        );
      },
    });
  };

  // Shares a link to this post.
  const share = async () => {
    const url = `${window.location.origin}${postHref}`;
    try {
      if (navigator.share) {
        await navigator.share({ title: thread.topic || "Post on Lemonade", url });
        return;
      }
      await navigator.clipboard.writeText(url);
      dispatch(updateToastifyReducer({ show: true, message: "Link copied", type: "success" }));
    } catch (error) {
      // Closing the share sheet is not a failure.
      if (error instanceof DOMException && error.name === "AbortError") return;
      dispatch(
        updateToastifyReducer({ show: true, message: "Could not copy the link", type: "error" }),
      );
    }
  };

  return (
    <article className="flex h-full w-full flex-col rounded-2xl border border-gray-200 bg-white p-4 shadow-none transition-shadow hover:shadow-md">
      <div className="flex items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-2">
          {author?.avatar ? (
            <FallbackImage
              src={author.avatar}
              fallbackSrc={images.AVATAR_4}
              alt="avatar"
              width={40}
              height={40}
              className="h-10 w-10 shrink-0 rounded-full border border-gray-200 object-cover"
            />
          ) : (
            <div className="bg-gradient-green flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-sm font-medium text-white">
              {getInitials(author?.fullname)}
            </div>
          )}
          <div className="min-w-0">
            <p className="flex items-center gap-1 text-sm font-semibold">
              <span className="truncate">{author?.username ?? author?.fullname}</span>
              {author?.verified && (
                <Image src={images.VERIFIED} alt="verified" width={13} height={13} />
              )}
            </p>
            <p className="text-meta flex items-center gap-2 text-gray-500">
              {thread.promoted && (
                <span className="bg-mid-grey text-text-grey rounded px-1.5 py-0.5 text-[0.6875rem] leading-none font-semibold">
                  Ad
                </span>
              )}
              {thread.created_at}
            </p>
          </div>
        </div>
        {tribe ? (
          <div className="flex max-w-[45%] shrink-0 flex-col items-end gap-1">
            <Link
              href={tribeHref}
              className="bg-light-tint text-light-green text-meta max-w-full truncate rounded-full px-2.5 py-1 font-semibold"
            >
              {tribe.name}
            </Link>
            {!thread.from_joined_tribe && (
              <Link
                href={tribeHref}
                className="text-light-green text-body-s font-sans font-semibold transition-opacity hover:opacity-80"
              >
                Join tribe
              </Link>
            )}
          </div>
        ) : (
          <span className="bg-light_grey text-text-grey text-meta shrink-0 rounded-full px-2.5 py-1 font-semibold">
            Public
          </span>
        )}
      </div>

      <div className="mt-3">
        {thread.topic && (
          <p className="text-body-s font-sans font-semibold">{cut(thread.topic, TITLE_CHARS)}</p>
        )}
        {text && (
          <p className="text-body-s text-black-light mt-1 whitespace-pre-line">
            {cut(text, PREVIEW_CHARS)}
          </p>
        )}
        {isLong && (
          <Link href={detailHref} className="text-light-green text-body-s mt-1 inline-block">
            Read more
          </Link>
        )}
      </div>

      {thread.media?.length > 0 && (
        <Link
          href={detailHref}
          className="relative mt-3 block w-full shrink-0 overflow-hidden rounded-xl bg-gray-100"
        >
          <FallbackImage
            src={thread.media[0]}
            fallbackSrc={images.PLACEHOLDER}
            alt=""
            width={800}
            height={800}
            sizes="(min-width: 640px) 640px, 100vw"
            className="h-auto max-h-125 w-full object-contain"
          />
          {thread.media.length > 1 && (
            <span className="text-meta absolute right-2 bottom-2 rounded-full bg-black/60 px-2 py-0.5 font-semibold text-white">
              +{thread.media.length - 1}
            </span>
          )}
        </Link>
      )}

      {thread.videos?.length > 0 && <PostVideos videos={thread.videos} />}

      {thread.polls && (
        <Link
          href={detailHref}
          className="text-body-s mt-3 block rounded-xl bg-white p-3 font-semibold"
        >
          Poll: {thread.thread_polls?.title}. Open the tribe to vote.
        </Link>
      )}

      <div className="mt-auto flex items-center justify-between pt-3">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={toggleLike}
            aria-pressed={hasLiked}
            aria-label="Like"
            className="text-light-black text-body-s flex items-center gap-1 font-sans"
          >
            <HeartIcon className={`h-4 w-4 ${hasLiked ? "fill-green-400 text-green-400" : ""}`} />
            {likes}
          </button>
          <button
            type="button"
            onClick={() => setCommentsOpen((open) => !open)}
            aria-expanded={commentsOpen}
            aria-label="Comment"
            className="text-light-black text-body-s flex items-center gap-1 font-sans"
          >
            <CommentIcon className="h-4 w-4" />
            {comments}
          </button>
          <button
            type="button"
            onClick={share}
            aria-label="Share"
            className="text-light-black flex items-center"
          >
            <ShareIcon className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={toggleBookmark}
            aria-pressed={bookmarked}
            aria-label={bookmarked ? "Remove bookmark" : "Bookmark"}
            className="text-light-black flex items-center"
          >
            <BookmarkIcon
              className={`h-4 w-4 ${bookmarked ? "fill-green-400 text-green-400" : ""}`}
            />
          </button>
        </div>

        {isMine && thread.tips && thread.tips.count > 0 && (
          <span className="text-meta text-text-grey">
            {thread.tips.count} {thread.tips.count === 1 ? "tip" : "tips"}
            {thread.tips.total_minor ? `, ${formatMinorNaira(thread.tips.total_minor)} earned` : ""}
          </span>
        )}

        {isMine && (
          <Link
            href={routes.PROMOTE_POST(thread.id)}
            className="text-light-green text-body-s font-sans font-semibold"
          >
            Promote
          </Link>
        )}

        {!isMine && (
          <button
            type="button"
            onClick={() => setTipping(true)}
            aria-label="Tip"
            className="text-light-black text-body-s flex items-center gap-1 font-sans"
          >
            <TipIcon className="h-4 w-4" />
            Tip
          </button>
        )}
      </div>

      {commentsOpen && (
        <InlineComments
          postId={thread.id}
          canComment={canComment}
          onPosted={() => setComments((count) => count + 1)}
        />
      )}

      <TipModal
        postId={thread.id}
        authorName={author?.username ?? author?.fullname ?? "the author"}
        open={tipping}
        onClose={() => setTipping(false)}
      />
    </article>
  );
}
