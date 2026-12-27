"use client";
import { Button } from "@lemonade/ui";
import React, { useState } from "react";
import { Heart } from "lucide-react";
import { useCommentOnPostMutation, useLikeCommentMutation } from "@/features/posts/mutations";
import { useAppDispatch } from "@/redux/hook";
import { updateToastifyReducer } from "@/redux/toastifySlice";
import { errorMessage } from "@/lib/api-error";
import type { ThreadComment } from "@/interfaces/TribeInterface";

/** Like and Reply under one comment, with the reply box opening in place. */
export function CommentActions({
  postId,
  comment,
  canReply,
}: {
  postId: string;
  comment: Pick<ThreadComment, "id" | "likes" | "hasLikedComment">;
  canReply: boolean;
}) {
  const dispatch = useAppDispatch();
  const likeMutation = useLikeCommentMutation(postId);
  const replyMutation = useCommentOnPostMutation(postId);
  const [liked, setLiked] = useState(comment.hasLikedComment);
  const [likes, setLikes] = useState(comment.likes);
  const [replying, setReplying] = useState(false);
  const [draft, setDraft] = useState("");

  const toast = (message: string) =>
    dispatch(updateToastifyReducer({ show: true, message, type: "error" }));

  const toggleLike = () => {
    const was = liked;
    setLiked(!was);
    setLikes((count) => count + (was ? -1 : 1));
    likeMutation.mutate(comment.id, {
      onError: (error) => {
        setLiked(was);
        setLikes((count) => count + (was ? 1 : -1));
        toast(errorMessage(error, "Could not like the comment"));
      },
    });
  };

  const sendReply = (event: React.FormEvent) => {
    event.preventDefault();
    const body = draft.trim();
    if (!body) return;
    replyMutation.mutate(
      { body, parentId: comment.id },
      {
        onSuccess: () => {
          setDraft("");
          setReplying(false);
        },
        onError: (error) => toast(errorMessage(error, "Could not post the reply")),
      },
    );
  };

  return (
    <>
      <button
        type="button"
        onClick={toggleLike}
        aria-pressed={liked}
        aria-label="Like comment"
        className="flex items-center gap-1 text-xs text-gray-500"
      >
        <Heart className={`h-3.5 w-3.5 ${liked ? "fill-green-400 text-green-400" : ""}`} />
        {likes > 0 && <span>{likes}</span>}
      </button>
      {canReply && (
        <button
          type="button"
          onClick={() => setReplying((open) => !open)}
          className="hover:text-light-green text-xs text-gray-500"
        >
          Reply
        </button>
      )}
      {replying && (
        <form onSubmit={sendReply} className="mt-2 flex w-full basis-full flex-col gap-2">
          <textarea
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            placeholder="Write a reply..."
            aria-label="Write a reply"
            maxLength={1000}
            className="focus:ring-light-green h-16 w-full resize-none rounded-md border border-gray-300 bg-white p-2 text-sm focus:ring-1"
          />
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setReplying(false)}
              className="rounded-md border border-gray-300 px-3 py-1 text-xs"
            >
              Cancel
            </button>
            <Button
              variant="brand"
              className="px-3 py-1 text-xs"
              type="submit"
              disabled={replyMutation.isPending || !draft.trim()}
            >
              {replyMutation.isPending ? "Posting..." : "Reply"}
            </Button>
          </div>
        </form>
      )}
    </>
  );
}
