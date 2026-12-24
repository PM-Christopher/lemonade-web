"use client";
import { useMemo } from "react";
import Image from "next/image";
import { ImageViewer } from "@lemonade/ui";

interface ImageLightboxProps {
  src: string | null;
  onClose: () => void;
  alt?: string;
  // Other pictures in the same set. With these, the viewer gets next and previous arrows.
  images?: string[];
  onChange?: (src: string) => void;
}

// Full-size view of a picture, with arrows when it belongs to a set.
export const ImageLightbox = ({
  src,
  onClose,
  alt = "Chat image",
  images,
  onChange,
}: ImageLightboxProps) => {
  const items = useMemo(() => {
    const list = images && src && images.includes(src) ? images : src ? [src] : [];
    return list.map((url, i) => ({ key: `${url}-${i}`, src: url, alt: `${alt} ${i + 1}` }));
  }, [images, src, alt]);
  const index = src ? items.findIndex((item) => item.src === src) : -1;

  return (
    <ImageViewer
      items={items}
      index={index >= 0 ? index : null}
      onIndexChange={(next) => {
        const target = items[next];
        if (target) onChange?.(target.src);
      }}
      onClose={onClose}
      renderMedia={(item) => (
        <Image
          src={item.src}
          alt={items.length > 1 ? item.alt : alt}
          width={1200}
          height={1200}
          className="h-auto max-h-full w-auto max-w-full rounded-lg object-contain"
        />
      )}
    />
  );
};
