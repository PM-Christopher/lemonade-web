"use client";
import { useState } from "react";
import { ImageLightbox } from "@/components/global/ImageLightbox";

// Lets a row of pictures open one full-screen viewer that steps through all of them.
export function useImageSet(urls: string[], alt: string) {
  const [src, setSrc] = useState<string | null>(null);

  const viewer = (
    <ImageLightbox
      src={src}
      alt={alt}
      images={urls}
      onChange={setSrc}
      onClose={() => setSrc(null)}
    />
  );

  return { open: setSrc, viewer };
}
