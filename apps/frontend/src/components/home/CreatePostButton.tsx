"use client";
import React, { useState } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import { Plus } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@lemonade/ui";
import { useTribesQuery } from "@/features/tribes/queries";
import { routes } from "@/lib/routes";
import type { TribeInterface } from "@/interfaces/TribeInterface";

const CreateThreadModal = dynamic(() => import("@/components/tribe/CreateThreadModal"), {
  ssr: false,
});

/** Floating button: pick one of your tribes, then write the post. */
export function CreatePostButton() {
  const [picking, setPicking] = useState(false);
  const [tribe, setTribe] = useState<TribeInterface | null>(null);
  const { data, isLoading } = useTribesQuery("mine", { enabled: picking });
  const tribes: TribeInterface[] = data?.tribes ?? [];

  return (
    <>
      <button
        type="button"
        onClick={() => setPicking(true)}
        className="bg-gradient-green text-body-s fixed right-4 bottom-24 z-40 flex items-center gap-2 rounded-full px-5 py-3 font-semibold text-white shadow-lg"
      >
        <Plus className="h-4 w-4" aria-hidden="true" />
        Create post
      </button>

      <Dialog open={picking} onOpenChange={setPicking}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Where do you want to post?</DialogTitle>
          </DialogHeader>
          {isLoading ? (
            <p className="text-body-s text-text-grey py-6 text-center">Loading your tribes...</p>
          ) : tribes.length === 0 ? (
            <p className="text-body-s text-text-grey py-4">
              You need a tribe to post in.{" "}
              <Link href={routes.TRIBE} className="text-light-green font-semibold">
                Find or create one
              </Link>
            </p>
          ) : (
            <ul className="max-h-80 overflow-y-auto">
              {tribes.map((item) => (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => {
                      setTribe(item);
                      setPicking(false);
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
    </>
  );
}
