"use client";
import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Button, Dialog, DialogContentBare, DialogTitle, Textarea } from "@lemonade/ui";
import { FallbackImage } from "@/components/global/FallbackImage";
import { MediaTile } from "@/components/global/MediaTile";
import ReportButton from "@/components/global/ReportButton";
import { MEDIA_ACCEPT } from "@/components/connect/useUploadOne";
import { textareaClass } from "@/lib/ui-classes";
import { sharedApi } from "@/features/shared";
import { useAppDispatch } from "@/redux/hook";
import { updateToastifyReducer } from "@/redux/toastifySlice";
import { errorMessage } from "@/lib/api-error";
import { useStoriesQuery } from "@/features/connect/queries";
import { useStoryMutations } from "@/features/connect/mutations";
import { images } from "@/lib/images";
import { routes } from "@/lib/routes";
import type { StoryPerson } from "@/features/connect/api";

function StoryViewer({ person, onClose }: { person: StoryPerson; onClose: () => void }) {
  const { remove } = useStoryMutations();
  const [index, setIndex] = useState(0);
  const story = person.stories[index];
  if (!story) return null;

  const next = () => (index + 1 < person.stories.length ? setIndex(index + 1) : onClose());

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContentBare className="w-[95vw] max-w-sm gap-0 border-0 bg-black p-3 text-white">
        <DialogTitle className="sr-only">{`${person.username}'s story`}</DialogTitle>
        <div className="flex items-center justify-between gap-3 pb-3">
          <Link href={routes.CONNECT_PROFILE(person.user_id)} className="text-body-s font-semibold">
            {person.username}
          </Link>
          <span className="text-meta">
            {index + 1} of {person.stories.length}
          </span>
          <button type="button" onClick={onClose} className="text-body-s cursor-pointer">
            Close
          </button>
        </div>
        <div className="relative h-[65vh] w-full">
          <MediaTile url={story.media_url} alt={story.caption ?? "Story"} />
        </div>
        {story.caption && <p className="text-body-s pt-3">{story.caption}</p>}
        <div className="flex items-center justify-between pt-3">
          {person.is_me ? (
            <button
              type="button"
              onClick={() => remove.mutate(story.id, { onSuccess: onClose })}
              className="text-body-s cursor-pointer text-red-300"
            >
              Delete
            </button>
          ) : (
            <ReportButton
              key={story.id}
              type="stories"
              contentId={story.id}
              noun="story"
              className="text-body-s cursor-pointer text-gray-300 underline"
            />
          )}
          <button type="button" onClick={next} className="text-body-s cursor-pointer font-semibold">
            {index + 1 < person.stories.length ? "Next" : "Done"}
          </button>
        </div>
      </DialogContentBare>
    </Dialog>
  );
}

const MAX_STORIES = 10;

// Pick one or more photos or videos, add an optional description, and post them.
function StoryComposer({ room, onClose }: { room: number; onClose: () => void }) {
  const dispatch = useAppDispatch();
  const { add } = useStoryMutations();
  const [files, setFiles] = useState<File[]>([]);
  const [caption, setCaption] = useState("");
  const [posting, setPosting] = useState(false);
  // Pictures of what was chosen, released when the list changes or the window closes.
  const previews = useMemo(
    () =>
      files.map((file) => ({
        url: URL.createObjectURL(file),
        isVideo: file.type.startsWith("video/"),
      })),
    [files],
  );
  useEffect(() => () => previews.forEach((item) => URL.revokeObjectURL(item.url)), [previews]);

  const pick = (event: React.ChangeEvent<HTMLInputElement>) => {
    const picked = Array.from(event.target.files ?? []);
    event.target.value = "";
    setFiles((current) => [...current, ...picked].slice(0, room));
  };

  const post = async () => {
    if (files.length === 0) return;
    const formData = new FormData();
    files.forEach((file) => formData.append("files[]", file));
    setPosting(true);
    try {
      const result = await sharedApi.uploadMultipleFiles(formData);
      for (const url of result.images) {
        await add.mutateAsync({ url, caption: caption.trim() || null });
      }
      onClose();
    } catch (error) {
      dispatch(
        updateToastifyReducer({
          show: true,
          message: errorMessage(error, "We couldn't post your story."),
          type: "error",
        }),
      );
    } finally {
      setPosting(false);
    }
  };

  return (
    <Dialog open onOpenChange={(open) => !open && !posting && onClose()}>
      <DialogContentBare className="w-[95vw] max-w-lg gap-4 bg-white p-6">
        <div className="flex items-center justify-between">
          <DialogTitle>Add to your story</DialogTitle>
          <button
            type="button"
            aria-label="Close"
            disabled={posting}
            onClick={onClose}
            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-xl text-gray-600 hover:bg-gray-100 disabled:opacity-50"
          >
            ×
          </button>
        </div>
        <ul className="grid grid-cols-4 gap-2">
          {previews.map((item, index) => (
            <li key={item.url} className="relative aspect-square overflow-hidden rounded-xl">
              {item.isVideo ? (
                <video src={item.url} muted className="h-full w-full object-cover" />
              ) : (
                // eslint-disable-next-line @next/next/no-img-element -- a local preview, not a hosted image
                <img
                  src={item.url}
                  alt={`Selected ${index + 1}`}
                  className="h-full w-full object-cover"
                />
              )}
              <button
                type="button"
                aria-label={`Remove ${index + 1}`}
                disabled={posting}
                onClick={() => setFiles((current) => current.filter((_, i) => i !== index))}
                className="absolute top-1 right-1 flex h-6 w-6 cursor-pointer items-center justify-center rounded-full bg-black/60 text-white"
              >
                ×
              </button>
            </li>
          ))}
          {files.length < room && (
            <li className="aspect-square max-h-24 max-w-24">
              <label className="bg-light_grey flex h-full w-full cursor-pointer flex-col items-center justify-center gap-1 rounded-xl border border-dashed border-gray-300 px-2 text-center text-gray-500">
                <span className="text-title-r leading-none" aria-hidden="true">
                  +
                </span>
                {files.length === 0 && (
                  <span className="text-meta text-center leading-tight">Photos or videos</span>
                )}
                <input
                  type="file"
                  multiple
                  accept={MEDIA_ACCEPT}
                  aria-label="Choose story photos or videos"
                  className="sr-only"
                  onChange={pick}
                  disabled={posting}
                />
              </label>
            </li>
          )}
        </ul>
        <p className="text-meta text-text-grey">
          {files.length} of {room} you can add
        </p>
        <Textarea
          value={caption}
          onChange={(event) => setCaption(event.target.value)}
          maxLength={200}
          className={textareaClass}
          placeholder="Add a description (optional)"
          aria-label="Story description"
          disabled={posting}
        />
        <Button
          onClick={post}
          disabled={posting || files.length === 0}
          className="bg-gradient-green h-12 rounded-xl font-semibold text-white"
        >
          {posting ? "Posting..." : "Post story"}
        </Button>
      </DialogContentBare>
    </Dialog>
  );
}

export default function StoriesBar() {
  const { data } = useStoriesQuery();
  const [open, setOpen] = useState<StoryPerson | null>(null);
  const [composing, setComposing] = useState(false);
  const people = data?.people ?? [];
  const room = MAX_STORIES - (people.find((person) => person.is_me)?.stories.length ?? 0);

  return (
    <section aria-label="Stories" className="w-full bg-white px-4 py-3">
      <ul className="scrollbar-hide flex gap-4 overflow-x-auto">
        <li className="shrink-0">
          <button
            type="button"
            onClick={() => setComposing(true)}
            disabled={room <= 0}
            aria-label="Add story"
            className="flex w-16 cursor-pointer flex-col items-center gap-1 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <span className="bg-light_grey text-title-r flex h-14 w-14 items-center justify-center rounded-full border border-dashed border-gray-300">
              +
            </span>
            <span className="text-meta">Add story</span>
          </button>
        </li>
        {people.map((person) => (
          <li key={person.user_id} className="shrink-0">
            <button
              type="button"
              onClick={() => setOpen(person)}
              className="flex w-16 cursor-pointer flex-col items-center gap-1"
            >
              <span className="border-light-green rounded-full border-2 p-0.5">
                <FallbackImage
                  src={person.avatar}
                  fallbackSrc={images.AVATAR_4}
                  alt=""
                  width={48}
                  height={48}
                  className="h-12 w-12 rounded-full object-cover"
                />
              </span>
              <span className="text-meta w-full truncate">
                {person.is_me ? "Your story" : person.username}
              </span>
            </button>
          </li>
        ))}
      </ul>
      {composing && <StoryComposer room={room} onClose={() => setComposing(false)} />}
      {open && <StoryViewer person={open} onClose={() => setOpen(null)} />}
    </section>
  );
}
