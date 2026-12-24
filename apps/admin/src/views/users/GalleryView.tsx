"use client";
import React, { useState } from "react";
import Image from "next/image";
import dayjs from "dayjs";
import { ImageViewer } from "@lemonade/ui";
import type { UserGalleryItem } from "@/features/user/api";

const VIDEO = /\.(mp4|mov|webm|avi)($|\?)|\/video\/upload\//i;
const formatDate = (value: string) => dayjs(value).format("DD MMM YYYY, hh:mm A");

interface GalleryViewProps {
  items: UserGalleryItem[] | undefined;
  loading: boolean;
}

// Everything the user has put in their profile gallery, with upload dates and comments.
const GalleryView = ({ items, loading }: GalleryViewProps) => {
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const list = items ?? [];

  if (list.length === 0) {
    return (
      <p className="text-text-grey text-body-s p-6 font-normal">
        {loading ? "Loading..." : "This user has nothing in their gallery."}
      </p>
    );
  }

  return (
    <div className="p-6">
      <p className="text-text-grey text-body-s mb-4">{list.length} items</p>
      <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3">
        {list.map((item, index) => (
          <li
            key={item.id}
            className="relative aspect-square overflow-hidden rounded-lg bg-gray-100"
          >
            {VIDEO.test(item.url) ? (
              <video
                src={item.url}
                aria-label={item.caption ?? `Gallery video ${index + 1}`}
                className="absolute inset-0 h-full w-full bg-black object-contain"
                preload="metadata"
              />
            ) : (
              <Image
                unoptimized
                src={item.url}
                alt={item.caption ?? `Gallery image ${index + 1}`}
                fill
                sizes="200px"
                className="object-cover"
              />
            )}
            <button
              type="button"
              aria-label={`View gallery item ${index + 1} larger`}
              onClick={() => setOpenIndex(index)}
              className="absolute inset-0 flex cursor-pointer items-end justify-between bg-black/0 p-2 text-white hover:bg-black/30"
            >
              <span className="text-meta rounded-full bg-black/60 px-2 py-0.5">
                {dayjs(item.created_at).format("DD MMM YYYY")}
              </span>
              <span className="text-meta rounded-full bg-black/60 px-2 py-0.5">
                {item.comments.length}
              </span>
            </button>
          </li>
        ))}
      </ul>

      <ImageViewer
        items={list.map((item, index) => ({
          key: item.id,
          src: item.url,
          alt: item.caption ?? `Gallery item ${index + 1}`,
        }))}
        index={openIndex}
        onIndexChange={setOpenIndex}
        onClose={() => setOpenIndex(null)}
        renderMedia={(media) =>
          VIDEO.test(media.src) ? (
            <video
              src={media.src}
              controls
              aria-label={media.alt}
              className="max-h-full max-w-full rounded-lg bg-black"
            />
          ) : (
            <Image
              unoptimized
              src={media.src}
              alt={media.alt}
              width={1400}
              height={1400}
              className="h-auto max-h-full w-auto max-w-full rounded-lg object-contain"
            />
          )
        }
        renderPanel={(_media, index) => {
          const item = list[index];
          if (!item) return null;
          return (
            <div className="flex flex-col gap-4 p-4">
              <div>
                <p className="text-body-s font-semibold">Uploaded</p>
                <p className="text-text-grey text-body-s">{formatDate(item.created_at)}</p>
              </div>
              {item.caption && <p className="text-body-s">{item.caption}</p>}
              <div>
                <p className="text-body-s mb-2 font-semibold">Comments ({item.comments.length})</p>
                {item.comments.length === 0 ? (
                  <p className="text-text-grey text-body-s">No comments.</p>
                ) : (
                  <ul className="space-y-3">
                    {item.comments.map((comment) => (
                      <li key={comment.id}>
                        <p className="text-body-s break-words">
                          <span className="font-semibold">{comment.user.username}</span>{" "}
                          {comment.body}
                        </p>
                        <p className="text-text-grey text-meta">{formatDate(comment.created_at)}</p>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
              <p className="text-text-grey text-meta">
                To remove an item or a comment, use Forum moderation, then the Gallery or Gallery
                comments tab.
              </p>
            </div>
          );
        }}
      />
    </div>
  );
};

export default GalleryView;
