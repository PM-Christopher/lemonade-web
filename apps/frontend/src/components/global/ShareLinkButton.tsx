"use client";
import React from "react";
import { Share2 } from "lucide-react";
import { useAppDispatch } from "@/redux/hook";
import { updateToastifyReducer } from "@/redux/toastifySlice";
import { appUrl } from "@/lib/app-url";

/** Shares a public link, with the phone's share sheet where there is one, else copies it. */
export function ShareLinkButton({
  path,
  title,
  label,
  className = "",
}: {
  path: string;
  title: string;
  label: string;
  className?: string;
}) {
  const dispatch = useAppDispatch();

  const share = async () => {
    const url = appUrl(path);
    try {
      if (navigator.share) {
        await navigator.share({ title, url });
        return;
      }
      await navigator.clipboard.writeText(url);
      dispatch(updateToastifyReducer({ show: true, message: "Link copied", type: "success" }));
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") return;
      dispatch(
        updateToastifyReducer({ show: true, message: "Could not copy the link", type: "error" }),
      );
    }
  };

  return (
    <button
      type="button"
      aria-label={label}
      onClick={share}
      className={`text-text-grey flex cursor-pointer items-center gap-2 rounded-xl p-2 ${className}`}
    >
      <Share2 className="h-5 w-5" aria-hidden="true" />
    </button>
  );
}
