"use client";
import React, { useEffect, useRef, useState } from "react";
import { Smile } from "lucide-react";
import { EMOJI_GROUPS } from "@/lib/emojis";

/** A small emoji button that opens a grid; picking one hands it back and keeps the panel open. */
export function EmojiPicker({ onPick }: { onPick: (emoji: string) => void }) {
  const [open, setOpen] = useState(false);
  const [group, setGroup] = useState(0);
  const box = useRef<HTMLDivElement | null>(null);

  // Close on a click outside or Escape.
  useEffect(() => {
    if (!open) return;
    const away = (event: MouseEvent) => {
      if (!box.current?.contains(event.target as Node)) setOpen(false);
    };
    const esc = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.stopPropagation();
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", away);
    document.addEventListener("keydown", esc, true);
    return () => {
      document.removeEventListener("mousedown", away);
      document.removeEventListener("keydown", esc, true);
    };
  }, [open]);

  return (
    <div ref={box} className="relative flex items-center">
      <button
        type="button"
        aria-label="Add an emoji"
        aria-expanded={open}
        onClick={() => setOpen((value) => !value)}
        className="flex cursor-pointer items-center"
      >
        <Smile size={20} strokeWidth={1.5} color="#121419" />
      </button>
      {open && (
        <div
          role="dialog"
          aria-label="Emoji"
          className="absolute bottom-9 left-0 z-50 w-72 max-w-[calc(100vw-2rem)] rounded-xl border border-gray-200 bg-white p-2 shadow-lg"
        >
          <div className="mb-2 flex gap-1 border-b border-gray-100 pb-2">
            {EMOJI_GROUPS.map((item, index) => (
              <button
                key={item.label}
                type="button"
                aria-label={item.label}
                aria-pressed={index === group}
                onClick={() => setGroup(index)}
                className={`flex h-8 w-8 items-center justify-center rounded-lg text-lg ${
                  index === group ? "bg-light_grey" : "hover:bg-light_grey"
                }`}
              >
                {item.icon}
              </button>
            ))}
          </div>
          <div className="grid max-h-48 grid-cols-8 gap-1 overflow-y-auto">
            {EMOJI_GROUPS[group].emojis.map((emoji) => (
              <button
                key={emoji}
                type="button"
                onClick={() => onPick(emoji)}
                className="hover:bg-light_grey flex h-8 w-8 items-center justify-center rounded-lg text-xl"
              >
                {emoji}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
