"use client";
import React, { useState } from "react";
import Image from "next/image";
import dayjs from "dayjs";
import { Button, ImageViewer } from "@lemonade/ui";
import { FallbackImage } from "@/components/global/FallbackImage";
import { isVideo } from "@/components/global/MediaTile";
import { useGalleryCommentsQuery } from "@/features/connect/queries";
import { useGalleryCommentMutations } from "@/features/connect/mutations";
import type { ConnectProfile, GalleryItem } from "@/features/connect/api";
import { images } from "@/lib/images";
import { errorMessage } from "@/lib/api-error";
import { useAppDispatch } from "@/redux/hook";
import { updateToastifyReducer } from "@/redux/toastifySlice";
import { primaryButtonClass } from "@/lib/ui-classes";

const formatDate = (value: string) => dayjs(value).format("D MMM YYYY, h:mm A");

// The side panel for one photo: who added it, when, and the comments.
function GalleryPanel({ profile, item }: { profile: ConnectProfile; item: GalleryItem }) {
  const dispatch = useAppDispatch();
  const { data, isLoading } = useGalleryCommentsQuery(item.id);
  const { add, remove } = useGalleryCommentMutations(profile.id, item.id);
  const [text, setText] = useState("");
  const comments = data?.comments ?? [];

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    const body = text.trim();
    if (!body) return;
    add.mutate(body, {
      onSuccess: () => setText(""),
      onError: (error) =>
        dispatch(
          updateToastifyReducer({
            show: true,
            message: errorMessage(error, "Could not post your comment."),
            type: "error",
          }),
        ),
    });
  };

  return (
    <div className="flex h-full flex-col">
      <header className="border-mid-grey flex items-center gap-3 border-b p-4">
        <FallbackImage
          src={profile.avatar}
          fallbackSrc={images.AVATAR_4}
          alt=""
          width={40}
          height={40}
          className="h-10 w-10 rounded-full object-cover"
        />
        <div className="min-w-0">
          <p className="text-body-s truncate font-semibold">{profile.username}</p>
          <p className="text-text-grey text-meta">
            <time dateTime={item.created_at}>{formatDate(item.created_at)}</time>
          </p>
        </div>
      </header>

      {item.caption && <p className="text-body-s border-mid-grey border-b p-4">{item.caption}</p>}

      <ul className="min-h-24 flex-1 space-y-4 overflow-y-auto p-4">
        {isLoading && <li className="text-text-grey text-body-s">Loading comments...</li>}
        {!isLoading && comments.length === 0 && (
          <li className="text-text-grey text-body-s">No comments yet.</li>
        )}
        {comments.map((comment) => (
          <li key={comment.id} className="flex gap-3">
            <FallbackImage
              src={comment.user.profile_image}
              fallbackSrc={images.AVATAR_4}
              alt=""
              width={32}
              height={32}
              className="h-8 w-8 shrink-0 rounded-full object-cover"
            />
            <div className="min-w-0 flex-1">
              <p className="text-body-s break-words">
                <span className="font-semibold">{comment.user.username}</span> {comment.body}
              </p>
              <p className="text-text-grey text-meta mt-0.5">
                <time dateTime={comment.created_at}>{formatDate(comment.created_at)}</time>
                {comment.can_delete && (
                  <button
                    type="button"
                    onClick={() => remove.mutate(comment.id)}
                    className="ml-3 cursor-pointer text-red-500"
                  >
                    Delete
                  </button>
                )}
              </p>
            </div>
          </li>
        ))}
      </ul>

      <div className="border-mid-grey border-t p-4">
        {data?.can_comment ? (
          <form onSubmit={submit} className="flex items-center gap-2">
            <input
              value={text}
              onChange={(event) => setText(event.target.value)}
              maxLength={1000}
              placeholder="Add a comment..."
              aria-label="Add a comment"
              className="form-font bg-light_grey h-10 min-w-0 flex-1 rounded-xl px-3"
            />
            <Button
              type="submit"
              className={primaryButtonClass}
              disabled={add.isPending || text.trim() === ""}
            >
              Post
            </Button>
          </form>
        ) : (
          <p className="text-text-grey text-meta">
            Only {profile.username}, their followers and connections can comment.
          </p>
        )}
      </div>
    </div>
  );
}

// Full-screen gallery for a profile, with arrows, upload dates and comments.
export function GalleryViewer({
  profile,
  index,
  onIndexChange,
  onClose,
}: {
  profile: ConnectProfile;
  index: number | null;
  onIndexChange: (index: number) => void;
  onClose: () => void;
}) {
  const items = profile.gallery.map((item, i) => ({
    key: item.id,
    src: item.url,
    alt: item.caption ?? `Gallery item ${i + 1}`,
  }));

  return (
    <ImageViewer
      items={items}
      index={index}
      onIndexChange={onIndexChange}
      onClose={onClose}
      renderMedia={(item) =>
        isVideo(item.src) ? (
          <video
            src={item.src}
            controls
            playsInline
            aria-label={item.alt}
            className="max-h-full max-w-full rounded-lg bg-black"
          />
        ) : (
          <Image
            src={item.src}
            alt={item.alt}
            width={1400}
            height={1400}
            className="h-auto max-h-full w-auto max-w-full rounded-lg object-contain"
          />
        )
      }
      renderPanel={(_item, i) => {
        const current = profile.gallery[i];
        return current ? <GalleryPanel profile={profile} item={current} /> : null;
      }}
    />
  );
}
