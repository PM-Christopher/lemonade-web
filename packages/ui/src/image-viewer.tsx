"use client";

import * as React from "react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";

import { Dialog, DialogContentBare, DialogTitle } from "./dialog";

export interface ViewerItem {
  key: string;
  src: string;
  alt: string;
}

export interface ImageViewerProps {
  items: ViewerItem[];
  // The picture on show, or null when closed.
  index: number | null;
  onIndexChange: (index: number) => void;
  onClose: () => void;
  // Draws the picture itself, for apps that use their own image component or play videos.
  renderMedia?: (item: ViewerItem) => React.ReactNode;
  // Extra details beside the picture, such as the date and comments.
  renderPanel?: (item: ViewerItem, index: number) => React.ReactNode;
}

const FADE_MS = 150;

const arrowClass =
  "absolute top-1/2 z-10 flex h-10 w-10 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-white/90 text-black shadow-md hover:bg-white focus-visible:outline-2";

// Full-screen viewer that steps through pictures with arrows or the keyboard.
export function ImageViewer({
  items,
  index,
  onIndexChange,
  onClose,
  renderMedia,
  renderPanel,
}: ImageViewerProps) {
  const open = index !== null && items[index] !== undefined;
  const current = open ? items[index] : null;
  const count = items.length;

  // The picture on screen lags one step behind, so it can fade out before the next one fades in.
  const [shown, setShown] = React.useState<ViewerItem | null>(null);
  const [fading, setFading] = React.useState(false);
  const currentKey = current?.key;
  React.useEffect(() => {
    if (!current) {
      setShown(null);
      setFading(false);
      return;
    }
    if (!shown || shown.key === current.key) {
      setShown(current);
      return;
    }
    setFading(true);
    const timer = window.setTimeout(() => {
      setShown(current);
      setFading(false);
    }, FADE_MS);
    return () => window.clearTimeout(timer);
    // Only a change of picture should start a fade.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentKey]);
  const display = shown ?? current;

  const step = React.useCallback(
    (direction: 1 | -1) => {
      if (index === null || count < 2) return;
      onIndexChange((index + direction + count) % count);
    },
    [index, count, onIndexChange],
  );

  // Arrow keys move between pictures. Typing in a field is left alone.
  React.useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      const target = event.target;
      if (
        target instanceof Element &&
        target.closest("input, textarea, [contenteditable='true']")
      ) {
        return;
      }
      if (event.key === "ArrowRight") step(1);
      if (event.key === "ArrowLeft") step(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, step]);

  return (
    <Dialog open={open} onOpenChange={(next) => !next && onClose()}>
      <DialogContentBare className="top-0 left-0 flex h-dvh w-screen max-w-none translate-x-0 translate-y-0 flex-col gap-0 rounded-none border-0 bg-black/95 p-0 shadow-none sm:rounded-none lg:flex-row">
        <DialogTitle className="sr-only">Image viewer</DialogTitle>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close image preview"
          className="absolute top-3 right-3 z-20 cursor-pointer rounded-full bg-white p-2 text-black shadow-md hover:bg-gray-100"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>

        <div className="relative flex min-h-0 flex-1 items-center justify-center p-4">
          {display && (
            <div
              data-testid="viewer-media"
              className={`flex max-h-full max-w-full items-center justify-center transition-opacity duration-150 ease-in-out motion-reduce:transition-none ${fading ? "opacity-0" : "opacity-100"}`}
            >
              {renderMedia ? (
                renderMedia(display)
              ) : (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={display.src}
                  alt={display.alt}
                  className="max-h-full max-w-full rounded-lg object-contain"
                />
              )}
            </div>
          )}
          {count > 1 && (
            <>
              <button
                type="button"
                aria-label="Previous image"
                onClick={() => step(-1)}
                className={`${arrowClass} left-3`}
              >
                <ChevronLeft className="h-5 w-5" aria-hidden="true" />
              </button>
              <button
                type="button"
                aria-label="Next image"
                onClick={() => step(1)}
                className={`${arrowClass} right-3`}
              >
                <ChevronRight className="h-5 w-5" aria-hidden="true" />
              </button>
              <p
                aria-live="polite"
                className="absolute bottom-3 left-1/2 -translate-x-1/2 rounded-full bg-black/60 px-3 py-1 text-xs text-white"
              >
                {(index ?? 0) + 1} / {count}
              </p>
            </>
          )}
        </div>

        {current && index !== null && renderPanel && (
          <aside className="max-h-[45dvh] w-full shrink-0 overflow-y-auto bg-white lg:max-h-none lg:w-96">
            {renderPanel(current, index)}
          </aside>
        )}
      </DialogContentBare>
    </Dialog>
  );
}
