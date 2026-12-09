import React from "react";
import Image from "next/image";

export const isVideo = (url: string) => /\.(mp4|mov|webm|avi)($|\?)|\/video\/upload\//i.test(url);

/** A photo or video filling its (positioned) box. */
export function MediaTile({
  url,
  alt,
  sizes = "(min-width: 640px) 320px, 100vw",
}: {
  url: string;
  alt: string;
  sizes?: string;
}) {
  return isVideo(url) ? (
    <video
      src={url}
      controls
      playsInline
      preload="metadata"
      aria-label={alt}
      className="absolute inset-0 h-full w-full bg-black object-contain"
    />
  ) : (
    <Image src={url} alt={alt} fill sizes={sizes} className="object-cover" />
  );
}
