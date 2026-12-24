"use client";
import React, { useState } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import { Globe, Megaphone, Plus } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@lemonade/ui";
import { useTribesQuery } from "@/features/tribes/queries";
import { routes } from "@/lib/routes";
import type { TribeInterface } from "@/interfaces/TribeInterface";

const CreateThreadModal = dynamic(() => import("@/components/tribe/CreateThreadModal"), {
  ssr: false,
});

/** Floating buttons: the post picker, and on small screens a way into promotions. */
export function CreatePostButton({ onClick }: { onClick: () => void }) {
  return (
    <div className="fixed right-4 bottom-24 z-40 flex flex-col items-end gap-2">
      <Link
        href={routes.SETTINGS_PROMOTIONS}
        className="text-body-s laptop:hidden flex items-center gap-2 rounded-full bg-white px-4 py-2 font-semibold shadow-lg ring-1 ring-black/10"
      >
        <Megaphone className="text-light-green h-4 w-4" aria-hidden="true" />
        Promote
      </Link>
      <button
        type="button"
        onClick={onClick}
        className="bg-gradient-green text-body-s flex items-center gap-2 rounded-full px-5 py-3 font-semibold text-white shadow-lg"
      >
        <Plus className="h-4 w-4" aria-hidden="true" />
        Create post
      </button>
    </div>
  );
}

/** Pick who the post is for, everyone or one of your tribes, then write it. */
export function CreatePostDialog({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const [tribe, setTribe] = useState<TribeInterface | null>(null);
  const [isPublic, setIsPublic] = useState(false);
  const { data, isLoading } = useTribesQuery("mine", { enabled: open });
  const tribes: TribeInterface[] = data?.tribes ?? [];

  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Where do you want to post?</DialogTitle>
          </DialogHeader>

          <button
            type="button"
            onClick={() => {
              setIsPublic(true);
              onOpenChange(false);
            }}
            className="hover:bg-light_grey flex w-full items-center gap-3 rounded-lg px-3 py-3 text-left"
          >
            <Globe className="text-light-green h-5 w-5 shrink-0" aria-hidden="true" />
            <span>
              <span className="text-body-s block font-semibold">Everyone</span>
              <span className="text-meta text-text-grey block">
                Your followers see it, and others may find it too.
              </span>
            </span>
          </button>

          <p className="text-meta text-text-grey px-3 pt-2">Or post in one of your tribes</p>
          {isLoading ? (
            <p className="text-body-s text-text-grey py-6 text-center">Loading your tribes...</p>
          ) : tribes.length === 0 ? (
            <p className="text-body-s text-text-grey px-3 py-2">
              You are not in a tribe yet.{" "}
              <Link href={routes.TRIBE} className="text-light-green font-semibold">
                Find or create one
              </Link>
            </p>
          ) : (
            <ul className="max-h-64 overflow-y-auto">
              {tribes.map((item) => (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => {
                      setTribe(item);
                      onOpenChange(false);
                    }}
                    className="hover:bg-light_grey flex w-full items-center justify-between gap-3 rounded-lg px-3 py-3 text-left"
                  >
                    <span className="text-body-s truncate font-semibold">{item.tribe_name}</span>
                    <span className="text-meta text-text-grey shrink-0">
                      {item.private ? "Private" : "Public"}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </DialogContent>
      </Dialog>

      {tribe && (
        <CreateThreadModal
          isOpen
          toggle={() => setTribe(null)}
          tribe_id={tribe.id}
          tribe_slug={tribe.slug}
        />
      )}
      {isPublic && (
        <CreateThreadModal
          isOpen
          isPublic
          toggle={() => setIsPublic(false)}
          tribe_id={undefined}
          tribe_slug=""
        />
      )}
    </>
  );
}
