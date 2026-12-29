"use client";
import React, { useState } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import { Globe, Megaphone, Plus, Search } from "lucide-react";
import { Button, Dialog, DialogContent, DialogHeader, DialogTitle, Input } from "@lemonade/ui";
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

/** Pick where the post goes, everyone and/or any of your tribes, then write it. */
export function CreatePostDialog({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const [everyone, setEveryone] = useState(false);
  const [picked, setPicked] = useState<string[]>([]);
  const [query, setQuery] = useState("");
  // The places chosen, once "Continue" is pressed.
  const [target, setTarget] = useState<{ everyone: boolean; tribes: TribeInterface[] } | null>(
    null,
  );
  const { data, isLoading } = useTribesQuery("mine", { enabled: open });
  const tribes: TribeInterface[] = data?.tribes ?? [];
  const term = query.trim().toLowerCase();
  const shown = term
    ? tribes.filter((item) => item.tribe_name.toLowerCase().includes(term))
    : tribes;
  const count = picked.length + (everyone ? 1 : 0);

  const toggleTribe = (id: string) =>
    setPicked((current) =>
      current.includes(id) ? current.filter((item) => item !== id) : [...current, id],
    );

  const reset = () => {
    setEveryone(false);
    setPicked([]);
    setQuery("");
  };

  const onOpen = (next: boolean) => {
    if (!next) reset();
    onOpenChange(next);
  };

  const onContinue = () => {
    setTarget({ everyone, tribes: tribes.filter((item) => picked.includes(String(item.id))) });
    reset();
    onOpenChange(false);
  };

  const places = target && {
    everyone: target.everyone,
    tribes: target.tribes.map((item) => ({ id: item.id, slug: item.slug })),
  };
  const onlyTribe =
    target && !target.everyone && target.tribes.length === 1 ? target.tribes[0] : null;
  const onlyEveryone = target && target.everyone && target.tribes.length === 0;

  return (
    <>
      <Dialog open={open} onOpenChange={onOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Where do you want to post?</DialogTitle>
          </DialogHeader>

          <label className="hover:bg-light_grey flex w-full cursor-pointer items-center gap-3 rounded-lg px-3 py-3 text-left">
            <input
              type="checkbox"
              checked={everyone}
              onChange={(event) => setEveryone(event.target.checked)}
              className="accent-light-green h-4 w-4 shrink-0"
            />
            <Globe className="text-light-green h-5 w-5 shrink-0" aria-hidden="true" />
            <span>
              <span className="text-body-s block font-semibold">Everyone</span>
              <span className="text-meta text-text-grey block">
                Your followers see it, and others may find it too.
              </span>
            </span>
          </label>

          <p className="text-meta text-text-grey px-3 pt-2">Or post in your tribes</p>
          {tribes.length > 0 && (
            <div className="relative px-3">
              <Search
                className="text-text-grey pointer-events-none absolute top-1/2 left-6 h-4 w-4 -translate-y-1/2"
                aria-hidden="true"
              />
              <Input
                type="search"
                aria-label="Search your tribes"
                placeholder="Search your tribes"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                style={{ paddingLeft: "2.5rem" }}
              />
            </div>
          )}
          {isLoading ? (
            <p className="text-body-s text-text-grey py-6 text-center">Loading your tribes...</p>
          ) : tribes.length === 0 ? (
            <p className="text-body-s text-text-grey px-3 py-2">
              You are not in a tribe yet.{" "}
              <Link href={routes.TRIBE} className="text-light-green font-semibold">
                Find or create one
              </Link>
            </p>
          ) : shown.length === 0 ? (
            <p className="text-body-s text-text-grey px-3 py-4 text-center">
              No tribe matches &ldquo;{query.trim()}&rdquo;.
            </p>
          ) : (
            <ul className="max-h-64 overflow-y-auto">
              {shown.map((item) => (
                <li key={item.id}>
                  <label className="hover:bg-light_grey flex w-full cursor-pointer items-center justify-between gap-3 rounded-lg px-3 py-3 text-left">
                    <span className="flex min-w-0 items-center gap-3">
                      <input
                        type="checkbox"
                        checked={picked.includes(String(item.id))}
                        onChange={() => toggleTribe(String(item.id))}
                        className="accent-light-green h-4 w-4 shrink-0"
                      />
                      <span className="text-body-s truncate font-semibold">{item.tribe_name}</span>
                    </span>
                    <span className="text-meta text-text-grey shrink-0">
                      {item.private ? "Private" : "Public"}
                    </span>
                  </label>
                </li>
              ))}
            </ul>
          )}

          <Button
            variant="brand"
            className="mt-2 h-12 w-full rounded-xl font-semibold"
            disabled={count === 0}
            onClick={onContinue}
          >
            {count === 0 ? "Choose where to post" : `Continue (${count} selected)`}
          </Button>
        </DialogContent>
      </Dialog>

      {onlyTribe && (
        <CreateThreadModal
          isOpen
          toggle={() => setTarget(null)}
          tribe_id={onlyTribe.id}
          tribe_slug={onlyTribe.slug}
        />
      )}
      {onlyEveryone && (
        <CreateThreadModal
          isOpen
          isPublic
          toggle={() => setTarget(null)}
          tribe_id={undefined}
          tribe_slug=""
        />
      )}
      {target && !onlyTribe && !onlyEveryone && places && (
        <CreateThreadModal
          isOpen
          toggle={() => setTarget(null)}
          tribe_id={undefined}
          tribe_slug=""
          places={places}
        />
      )}
    </>
  );
}
