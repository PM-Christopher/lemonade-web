"use client";
import React, { useState } from "react";
import Link from "next/link";
import { Dialog, DialogContentBare, DialogTitle } from "@lemonade/ui";
import { FallbackImage } from "@/components/global/FallbackImage";
import { MediaTile } from "@/components/global/MediaTile";
import ReportButton from "@/components/global/ReportButton";
import { MEDIA_ACCEPT, useUploadOne } from "@/components/connect/useUploadOne";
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

export default function StoriesBar() {
  const { data } = useStoriesQuery();
  const { add } = useStoryMutations();
  const { upload, uploading } = useUploadOne((url) => add.mutateAsync({ url, caption: null }));
  const [open, setOpen] = useState<StoryPerson | null>(null);
  const people = data?.people ?? [];

  return (
    <section aria-label="Stories" className="w-full bg-white px-4 py-3">
      <ul className="scrollbar-hide flex gap-4 overflow-x-auto">
        <li className="shrink-0">
          <label className="flex w-16 cursor-pointer flex-col items-center gap-1">
            <span className="bg-light_grey text-title-r flex h-14 w-14 items-center justify-center rounded-full border border-dashed border-gray-300">
              +
            </span>
            <span className="text-meta">{uploading ? "Adding..." : "Add story"}</span>
            <input
              type="file"
              accept={MEDIA_ACCEPT}
              aria-label="Add story"
              className="sr-only"
              onChange={upload}
              disabled={uploading}
            />
          </label>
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
      {open && <StoryViewer person={open} onClose={() => setOpen(null)} />}
    </section>
  );
}
