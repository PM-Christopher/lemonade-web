"use client";
import React from "react";
import ChevronLeft from "@/images/icons/chevron-left.svg";
import { useNavigation } from "@/hooks/useNavigation";
import { routes } from "@/lib/routes";

/** The back bar used across Connect pages: a chevron and a label that returns to Connect. */
export default function BackBar({ label = "Back to Connect" }: { label?: string }) {
  const { push } = useNavigation();

  return (
    <div className="laptop:px-16 flex items-center justify-between bg-white p-2 px-4">
      <button
        type="button"
        className="flex cursor-pointer items-center gap-2 rounded-xl p-1 pr-4 pl-1"
        onClick={() => push(routes.CONNECT)}
      >
        <ChevronLeft aria-hidden="true" />
        <span className="tracking-custom text-body-l font-sans font-semibold">{label}</span>
      </button>
    </div>
  );
}
