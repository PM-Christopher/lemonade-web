"use client";
import React, { useState } from "react";
import Link from "next/link";
import { Button } from "@lemonade/ui";
import MainLayout from "@/components/layouts/MainLayout";
import { FallbackImage } from "@/components/global/FallbackImage";
import { MediaTile } from "@/components/global/MediaTile";
import ReportButton from "@/components/global/ReportButton";
import ConnectModal from "@/components/connect/Modal/ConnectModal";
import BroadcastModal from "@/components/connect/Modal/BroadcastModal";
import SafetyNotice from "@/components/connect/SafetyNotice";
import { MEDIA_ACCEPT, useUploadOne } from "@/components/connect/useUploadOne";
import { toFoundUser } from "@/components/connect/toFoundUser";
import { useProfileQuery } from "@/features/connect/queries";
import { useFollowMutation, useGalleryMutations } from "@/features/connect/mutations";
import type { ConnectProfile, ProfileLink } from "@/features/connect/api";
import { images } from "@/lib/images";
import { routes } from "@/lib/routes";

const TABS = ["Gallery", "Tribes", "Businesses", "Events"] as const;
type Tab = (typeof TABS)[number];

function LinkList({
  items,
  href,
  empty,
  fallback,
}: {
  items: ProfileLink[];
  href: (id: string) => string;
  empty: string;
  // Shown when the item has no picture, same as the main lists.
  fallback: string;
}) {
  if (items.length === 0) return <p className="text-text-grey text-body-s py-6">{empty}</p>;

  return (
    <ul className="grid gap-3 sm:grid-cols-2">
      {items.map((item) => (
        <li key={item.id}>
          <Link
            href={href(item.id)}
            className="border-mid-grey flex items-center gap-3 rounded-xl border p-3"
          >
            <FallbackImage
              src={item.image}
              fallbackSrc={fallback}
              alt=""
              width={48}
              height={48}
              className="h-12 w-12 shrink-0 rounded-lg object-cover"
            />
            <span className="text-body-s truncate font-semibold">{item.name}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

function Gallery({ profile }: { profile: ConnectProfile }) {
  const { add, remove } = useGalleryMutations(profile.id);
  const { upload, uploading } = useUploadOne((url) => add.mutateAsync({ url, caption: null }));

  return (
    <>
      {profile.is_me && (
        <label className="text-light-green text-body-s mb-3 inline-block cursor-pointer font-semibold">
          {uploading ? "Adding..." : "Add photo or video"}
          <input
            type="file"
            accept={MEDIA_ACCEPT}
            aria-label="Add photo or video"
            className="sr-only"
            onChange={upload}
            disabled={uploading}
          />
        </label>
      )}
      {profile.gallery.length === 0 ? (
        <p className="text-text-grey text-body-s py-6">Nothing in the gallery yet.</p>
      ) : (
        <ul className="grid grid-cols-3 gap-1">
          {profile.gallery.map((item, index) => (
            <li key={item.id} className="relative aspect-square overflow-hidden bg-gray-100">
              <MediaTile url={item.url} alt={item.caption ?? `Gallery item ${index + 1}`} />
              {!profile.is_me && (
                <ReportButton
                  type="gallery-items"
                  contentId={item.id}
                  noun="photo or video"
                  className="text-meta absolute right-1 bottom-1 cursor-pointer rounded bg-white/90 px-2 text-gray-700"
                />
              )}
              {profile.is_me && (
                <button
                  type="button"
                  aria-label={`Remove gallery item ${index + 1}`}
                  onClick={() => remove.mutate(item.id)}
                  className="absolute top-1 right-1 flex h-6 w-6 items-center justify-center rounded-full bg-white font-bold text-red-500 shadow"
                >
                  ×
                </button>
              )}
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

export default function ProfileClient({ userId }: { userId: string }) {
  const { data, isLoading } = useProfileQuery(userId);
  const follow = useFollowMutation(userId);
  const [tab, setTab] = useState<Tab>("Gallery");
  const [connecting, setConnecting] = useState(false);
  const [broadcasting, setBroadcasting] = useState(false);
  const profile = data?.profile;

  return (
    <MainLayout>
      <section className="bg-light_grey min-h-screen pb-10">
        <div className="laptop:mt-4 mx-auto w-full max-w-3xl bg-white p-4 sm:rounded-xl sm:p-6">
          <Link href={routes.CONNECT} className="text-light-green text-body-s font-semibold">
            Back to Connect
          </Link>

          {!profile ? (
            <p className="text-text-grey text-body-s py-10 text-center">
              {isLoading ? "Loading profile..." : "This profile is not available."}
            </p>
          ) : (
            <>
              <header className="mt-4 flex items-center gap-4">
                <FallbackImage
                  src={profile.avatar}
                  fallbackSrc={images.AVATAR_4}
                  alt=""
                  width={88}
                  height={88}
                  className="h-22 w-22 shrink-0 rounded-full border object-cover"
                />
                <div className="min-w-0">
                  <h1 className="text-body-xl truncate font-semibold">{profile.username}</h1>
                  <p className="text-text-grey text-meta">
                    {[profile.fullname, profile.industry].filter(Boolean).join(" · ")}
                  </p>
                  <p className="text-body-s mt-1">
                    {profile.is_me ? (
                      <Link href={routes.CONNECT_FOLLOWERS} className="underline">
                        <strong>{profile.followers_count}</strong> followers ·{" "}
                        <strong>{profile.following_count}</strong> following
                      </Link>
                    ) : (
                      <>
                        <strong>{profile.followers_count}</strong> followers ·{" "}
                        <strong>{profile.following_count}</strong> following
                      </>
                    )}
                  </p>
                </div>
              </header>
              {profile.bio && <p className="text-body-s mt-3">{profile.bio}</p>}

              <div className="mt-4 flex flex-wrap gap-2">
                {profile.is_me ? (
                  <Button
                    variant="outline"
                    onClick={() => setBroadcasting(true)}
                    disabled={profile.followers_count === 0}
                  >
                    Message followers
                  </Button>
                ) : (
                  <>
                    <Button
                      className={profile.is_following ? "" : "bg-gradient-green text-white"}
                      variant={profile.is_following ? "outline" : "default"}
                      disabled={follow.isPending}
                      onClick={() => follow.mutate(!profile.is_following)}
                    >
                      {profile.is_following ? "Unfollow" : "Follow"}
                    </Button>
                    {profile.connection === "connected" ? (
                      <Button asChild variant="outline">
                        <Link href={routes.CONNECT_CHAT(profile.id)}>Message</Link>
                      </Button>
                    ) : (
                      <Button
                        variant="outline"
                        disabled={profile.connection === "pending"}
                        onClick={() => setConnecting(true)}
                      >
                        {profile.connection === "pending" ? "Request pending" : "Connect"}
                      </Button>
                    )}
                  </>
                )}
              </div>
              {!profile.is_me && profile.connection !== "connected" && (
                <div className="mt-3">
                  <SafetyNotice />
                </div>
              )}

              <div role="tablist" className="border-mid-grey mt-6 flex border-b">
                {TABS.map((name) => (
                  <button
                    key={name}
                    type="button"
                    role="tab"
                    aria-selected={tab === name}
                    onClick={() => setTab(name)}
                    className={`text-body-s flex-1 cursor-pointer py-2 ${
                      tab === name
                        ? "border-light-green border-b-2 font-semibold"
                        : "text-text-grey"
                    }`}
                  >
                    {name}
                  </button>
                ))}
              </div>
              <div className="pt-4">
                {tab === "Gallery" && <Gallery profile={profile} />}
                {tab === "Tribes" && (
                  <LinkList
                    items={profile.tribes}
                    href={routes.TRIBE_DETAIL}
                    empty="No tribes to show."
                    fallback={images.DEFAULT_TRIBE}
                  />
                )}
                {tab === "Businesses" && (
                  <LinkList
                    items={profile.businesses}
                    href={routes.BUSINESS_DETAIL}
                    empty="No businesses yet."
                    fallback={images.BUSINESS_EMPTY}
                  />
                )}
                {tab === "Events" && (
                  <LinkList
                    items={profile.events}
                    href={routes.EVENT_DETAIL}
                    empty="No events yet."
                    fallback={images.EVENT_1}
                  />
                )}
              </div>

              {connecting && (
                <ConnectModal
                  users={[toFoundUser(profile)]}
                  isOpen
                  toggle={() => setConnecting(false)}
                />
              )}
              {broadcasting && (
                <BroadcastModal
                  followers={profile.followers_count}
                  onClose={() => setBroadcasting(false)}
                />
              )}
            </>
          )}
        </div>
      </section>
    </MainLayout>
  );
}
