"use client";
import { ShareLinkButton } from "@/components/global/ShareLinkButton";
import React, { useState } from "react";
import Link from "next/link";
import { Button } from "@lemonade/ui";
import MainLayout from "@/components/layouts/MainLayout";
import { FallbackImage } from "@/components/global/FallbackImage";
import { MediaTile } from "@/components/global/MediaTile";
import ReportButton from "@/components/global/ReportButton";
import ConnectModal from "@/components/connect/Modal/ConnectModal";
import BroadcastModal from "@/components/connect/Modal/BroadcastModal";
import BackBar from "@/components/connect/BackBar";
import { GalleryViewer } from "@/components/connect/GalleryViewer";
import SafetyNotice from "@/components/connect/SafetyNotice";
import { MEDIA_ACCEPT, useUploadOne } from "@/components/connect/useUploadOne";
import { toFoundUser } from "@/components/connect/toFoundUser";
import { useProfileQuery } from "@/features/connect/queries";
import { useFollowMutation, useGalleryMutations } from "@/features/connect/mutations";
import type { ConnectProfile, ProfileLink } from "@/features/connect/api";
import { images } from "@/lib/images";
import { routes } from "@/lib/routes";
import { primaryButtonClass, secondaryButtonClass } from "@/lib/ui-classes";
import { UnderlineTabs } from "@/components/global/UnderlineTabs";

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
  // The photo open in the full-screen viewer.
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  return (
    <>
      {profile.gallery.length === 0 && !profile.is_me ? (
        <p className="text-text-grey text-body-s py-6 text-center">Nothing in the gallery yet.</p>
      ) : (
        <ul className="grid grid-cols-3 gap-1">
          {profile.is_me && (
            <li className="aspect-square">
              <label
                className={`border-mid-grey text-text-grey hover:text-light-green flex h-full w-full cursor-pointer flex-col items-center justify-center gap-1 border-2 border-dashed ${
                  uploading ? "opacity-60" : ""
                }`}
              >
                <span aria-hidden className="text-3xl leading-none">
                  +
                </span>
                <span className="text-meta font-semibold">
                  {uploading ? "Adding..." : "Add photo or video"}
                </span>
                <input
                  type="file"
                  accept={MEDIA_ACCEPT}
                  aria-label="Add photo or video"
                  className="sr-only"
                  onChange={upload}
                  disabled={uploading}
                />
              </label>
            </li>
          )}
          {profile.gallery.map((item, index) => (
            <li key={item.id} className="group relative aspect-square overflow-hidden bg-gray-100">
              <MediaTile url={item.url} alt={item.caption ?? `Gallery item ${index + 1}`} />
              <button
                type="button"
                aria-label={`Open gallery item ${index + 1}`}
                onClick={() => setOpenIndex(index)}
                className="absolute inset-0 flex cursor-pointer items-end justify-start bg-black/0 p-2 text-white transition-colors hover:bg-black/30 focus-visible:bg-black/30"
              >
                <span className="text-meta flex items-center gap-1 rounded-full bg-black/60 px-2 py-0.5 opacity-0 transition-opacity group-focus-within:opacity-100 group-hover:opacity-100">
                  {item.comments_count} {item.comments_count === 1 ? "comment" : "comments"}
                </span>
              </button>
              {!profile.is_me && (
                <ReportButton
                  type="gallery-items"
                  contentId={item.id}
                  noun="photo or video"
                  className="text-meta absolute right-1 bottom-1 z-10 cursor-pointer rounded bg-white/90 px-2 text-gray-700"
                />
              )}
              {profile.is_me && (
                <button
                  type="button"
                  aria-label={`Remove gallery item ${index + 1}`}
                  onClick={() => remove.mutate(item.id)}
                  className="absolute top-1 right-1 z-10 flex h-6 w-6 cursor-pointer items-center justify-center rounded-full bg-white font-bold text-red-500 shadow"
                >
                  ×
                </button>
              )}
            </li>
          ))}
        </ul>
      )}
      <GalleryViewer
        profile={profile}
        index={openIndex}
        onIndexChange={setOpenIndex}
        onClose={() => setOpenIndex(null)}
      />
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
        <BackBar />
        <div className="laptop:mt-4 mx-auto w-full max-w-3xl bg-white p-4 sm:rounded-xl sm:p-6">
          {!profile ? (
            <p className="text-text-grey text-body-s py-10 text-center">
              {isLoading ? "Loading profile..." : "This profile is not available."}
            </p>
          ) : (
            <>
              <header className="mt-4 flex items-center gap-5 sm:gap-10">
                <FallbackImage
                  src={profile.avatar}
                  fallbackSrc={images.AVATAR_4}
                  alt=""
                  width={96}
                  height={96}
                  className="h-20 w-20 shrink-0 rounded-full border object-cover sm:h-24 sm:w-24"
                />
                <ul className="text-body-s flex flex-1 justify-around text-center">
                  <li>
                    <strong className="block text-base">{profile.gallery.length}</strong>
                    <span className="text-text-grey">posts</span>
                  </li>
                  {[
                    { count: profile.followers_count, label: "followers" },
                    { count: profile.following_count, label: "following" },
                  ].map((stat) => (
                    <li key={stat.label}>
                      {profile.is_me ? (
                        <Link href={routes.CONNECT_FOLLOWERS} className="hover:text-light-green">
                          <strong className="block text-base">{stat.count}</strong>
                          <span className="text-text-grey">{stat.label}</span>
                        </Link>
                      ) : (
                        <>
                          <strong className="block text-base">{stat.count}</strong>
                          <span className="text-text-grey">{stat.label}</span>
                        </>
                      )}
                    </li>
                  ))}
                </ul>
              </header>
              <div className="mt-3 min-w-0">
                <div className="flex items-center gap-1">
                  <h1 className="text-body-s truncate font-semibold">{profile.username}</h1>
                  <ShareLinkButton
                    path={routes.CONNECT_PROFILE(profile.username || profile.id)}
                    title={profile.username ?? "Lemonade profile"}
                    label="Share profile"
                    className="p-1"
                  />
                </div>
                <p className="text-text-grey text-meta">
                  {[profile.fullname, profile.industry].filter(Boolean).join(" · ")}
                </p>
                {profile.bio && <p className="text-body-s mt-1">{profile.bio}</p>}
              </div>

              <div className="mt-4 grid auto-cols-fr grid-flow-col gap-2">
                {profile.is_me ? (
                  <Button
                    variant="outline"
                    className={secondaryButtonClass}
                    onClick={() => setBroadcasting(true)}
                    disabled={profile.followers_count === 0}
                  >
                    Message followers
                  </Button>
                ) : (
                  <>
                    <Button
                      className={profile.is_following ? secondaryButtonClass : primaryButtonClass}
                      variant={profile.is_following ? "outline" : "default"}
                      disabled={follow.isPending}
                      onClick={() => follow.mutate(!profile.is_following)}
                    >
                      {profile.is_following ? "Unfollow" : "Follow"}
                    </Button>
                    {profile.connection === "connected" ? (
                      <Button asChild variant="outline" className={secondaryButtonClass}>
                        <Link href={routes.CONNECT_CHAT(profile.id)}>Message</Link>
                      </Button>
                    ) : (
                      <Button
                        variant="outline"
                        className={secondaryButtonClass}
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

              <div className="mt-6">
                <UnderlineTabs
                  items={TABS.map((name) => ({ key: name, label: name }))}
                  active={tab}
                  onChange={setTab}
                />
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
