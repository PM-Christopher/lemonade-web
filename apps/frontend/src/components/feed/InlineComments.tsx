"use client";
import { Button } from "@lemonade/ui";
import React, { useState } from "react";
import moment from "moment";
import { FallbackImage } from "@/components/global/FallbackImage";
import { CommentActions } from "@/components/feed/CommentActions";
import { usePostCommentsQuery } from "@/features/posts/queries";
import { useCommentOnPostMutation } from "@/features/posts/mutations";
import { useAppDispatch } from "@/redux/hook";
import { updateToastifyReducer } from "@/redux/toastifySlice";
import { errorMessage } from "@/lib/api-error";
import { images } from "@/lib/images";
import type { ThreadComment } from "@/interfaces/TribeInterface";

/** One comment with its like and reply buttons, and the replies under it. */
function CommentRow({
  postId,
  comment,
  canReply,
  nested = false,
}: {
  postId: string;
  comment: ThreadComment;
  canReply: boolean;
  nested?: boolean;
}) {
  return (
    <li className={`flex gap-2 ${nested ? "ml-9" : ""}`}>
      <FallbackImage
        src={comment.user.avatar}
        fallbackSrc={images.AVATAR_4}
        alt=""
        width={28}
        height={28}
        className="h-7 w-7 shrink-0 rounded-full object-cover"
      />
      <div className="min-w-0 flex-1">
        <p className="text-meta">
          <span className="font-semibold">{comment.user.username}</span>{" "}
          <span className="text-text-grey">{moment(comment.created_at).fromNow()}</span>
        </p>
        <p className="text-body-s whitespace-pre-line">{comment.body}</p>
        <div className="mt-1 flex flex-wrap items-center gap-4">
          <CommentActions postId={postId} comment={comment} canReply={canReply} />
        </div>
        {comment.children?.length > 0 && (
          <ul className="mt-2 flex flex-col gap-3">
            {comment.children.map((reply) => (
              <CommentRow
                key={reply.id}
                postId={postId}
                comment={reply}
                canReply={canReply}
                nested
              />
            ))}
          </ul>
        )}
      </div>
    </li>
  );
}

/** The comments under a post, with a box to add one, without leaving the page. */
export function InlineComments({
  postId,
  canComment,
  onPosted,
}: {
  postId: string;
  // False when the reader is not in the post's tribe.
  canComment: boolean;
  onPosted?: () => void;
}) {
  const dispatch = useAppDispatch();
  const { data, isLoading, isError } = usePostCommentsQuery(postId, { enabled: true });
  const commentMutation = useCommentOnPostMutation(postId);
  const [draft, setDraft] = useState("");
  const comments: ThreadComment[] = data?.comments ?? [];

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    const body = draft.trim();
    if (!body) return;
    commentMutation.mutate(
      { body },
      {
        onSuccess: () => {
          setDraft("");
          onPosted?.();
        },
        onError: (error) =>
          dispatch(
            updateToastifyReducer({
              show: true,
              message: errorMessage(error, "Failed to post comment"),
              type: "error",
            }),
          ),
      },
    );
  };

  return (
    <div className="mt-3 flex flex-col gap-3 border-t border-gray-100 pt-3">
      {isLoading && <p className="text-meta text-text-grey">Loading comments...</p>}
      {isError && <p className="text-meta text-text-grey">We could not load the comments.</p>}

      {comments.length > 0 && (
        <ul className="flex max-h-72 flex-col gap-3 overflow-y-auto">
          {comments.map((comment) => (
            <CommentRow key={comment.id} postId={postId} comment={comment} canReply={canComment} />
          ))}
        </ul>
      )}

      {!isLoading && !isError && comments.length === 0 && (
        <p className="text-meta text-text-grey">No comments yet.</p>
      )}

      {canComment ? (
        <form onSubmit={submit} className="flex flex-col gap-2">
          <textarea
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            placeholder="Write a comment..."
            aria-label="Write a comment"
            maxLength={1000}
            className="focus:ring-light-green h-16 w-full resize-none rounded-md border border-gray-300 bg-white p-2 focus:ring-1"
          />
          <div className="flex justify-end">
            <Button
              variant="brand"
              className="px-4 py-1.5 text-sm"
              type="submit"
              disabled={commentMutation.isPending || !draft.trim()}
            >
              {commentMutation.isPending ? "Posting..." : "Post"}
            </Button>
          </div>
        </form>
      ) : (
        <p className="text-meta text-text-grey">Join the tribe to comment.</p>
      )}
    </div>
  );
}
