"use client";
import React, { useEffect, useRef } from "react";

/** Plays without sound while on screen and stops once scrolled away. */
function AutoPlayVideo({ src }: { src: string }) {
  const video = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const node = video.current;
    if (!node || typeof IntersectionObserver === "undefined") return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        // Browsers may refuse autoplay, and the controls still work then.
        if (entry?.isIntersecting) node.play()?.catch(() => {});
        else node.pause();
      },
      { threshold: 0.6 },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <video
      ref={video}
      src={src}
      controls
      muted
      loop
      playsInline
      preload="metadata"
      className="max-h-125 w-full rounded-xl bg-black"
    />
  );
}

export function PostVideos({ videos }: { videos: string[] }) {
  return (
    <div className="mt-3 flex flex-col gap-3">
      {videos.map((src) => (
        <AutoPlayVideo key={src} src={src} />
      ))}
    </div>
  );
}
