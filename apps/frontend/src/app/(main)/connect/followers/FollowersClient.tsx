"use client";
import React, { useState } from "react";
import Link from "next/link";
import { Button } from "@lemonade/ui";
import MainLayout from "@/components/layouts/MainLayout";
import { BackHeader } from "@/components/global/BackHeader";
import { FallbackImage } from "@/components/global/FallbackImage";
import { useAppDispatch, useAppSelector } from "@/redux/hook";
import { updateToastifyReducer } from "@/redux/toastifySlice";
import { useFollowListQuery } from "@/features/connect/queries";
import { useSetFollowMutation } from "@/features/connect/mutations";
import type { FollowListType, FollowPerson } from "@/features/connect/api";
import { errorMessage } from "@/lib/api-error";
import { images } from "@/lib/images";
import { routes } from "@/lib/routes";

const TABS: { type: FollowListType; label: string }[] = [
  { type: "followers", label: "Followers" },
  { type: "following", label: "Following" },
];

function followLabel(person: FollowPerson) {
  if (person.is_following) return "Unfollow";
  return person.follows_you ? "Follow back" : "Follow";
}

// Who follows you and who you follow, with a way to follow back.
export default function FollowersClient() {
  const dispatch = useAppDispatch();
  const { isLoggedIn } = useAppSelector((state) => state.auth);
  const [type, setType] = useState<FollowListType>("followers");
  const list = useFollowListQuery(type, { enabled: isLoggedIn });
  const setFollow = useSetFollowMutation();
  const people = list.data?.pages.flatMap((page) => page.people) ?? [];
  const total = list.data?.pages[0]?.total ?? 0;

  const toggle = (person: FollowPerson) => {
    setFollow.mutate(
      { userId: person.id, follow: !person.is_following },
      {
        onError: (error) =>
          dispatch(
            updateToastifyReducer({
              show: true,
              message: errorMessage(error, "Something went wrong, please try again."),
              type: "error",
            }),
          ),
      },
    );
  };

  return (
    <MainLayout>
      <section className="bg-light_grey min-h-screen pb-10">
        <BackHeader title="Followers" href={routes.CONNECT} />
        <div className="laptop:w-145 mx-auto mt-4 flex w-full flex-col gap-4 px-4">
          <div role="tablist" className="flex gap-2">
            {TABS.map((tab) => (
              <Button
                key={tab.type}
                role="tab"
                aria-selected={type === tab.type}
                variant={type === tab.type ? "default" : "outline"}
                onClick={() => setType(tab.type)}
              >
                {tab.label}
              </Button>
            ))}
          </div>

          {list.isLoading && <p className="text-text-grey text-body-s">Loading...</p>}
          {list.isError && (
            <p className="text-body-s text-red-600">Couldn&apos;t load this list.</p>
          )}
          {list.isSuccess && people.length === 0 && (
            <p className="text-text-grey text-body-s rounded-xl bg-white p-4">
              {type === "followers"
                ? "Nobody follows you yet."
                : "You are not following anyone yet."}
            </p>
          )}

          {people.length > 0 && (
            <>
              <p className="text-text-grey text-meta">
                {total}{" "}
                {type === "followers" ? (total === 1 ? "follower" : "followers") : "following"}
              </p>
              <ul className="flex flex-col divide-y rounded-xl bg-white">
                {people.map((person) => (
                  <li key={person.id} className="flex items-center justify-between gap-3 p-4">
                    <Link
                      href={routes.CONNECT_PROFILE(person.id)}
                      className="flex min-w-0 items-center gap-3"
                    >
                      <FallbackImage
                        src={person.avatar}
                        fallbackSrc={images.AVATAR_4}
                        alt=""
                        width={44}
                        height={44}
                        className="h-11 w-11 shrink-0 rounded-full object-cover"
                      />
                      <span className="min-w-0">
                        <span className="text-body-s block truncate font-semibold">
                          {person.username}
                        </span>
                        <span className="text-text-grey text-meta block truncate">
                          {[person.fullname, person.industry].filter(Boolean).join(" · ")}
                        </span>
                      </span>
                    </Link>
                    <Button
                      variant={person.is_following ? "outline" : "default"}
                      className={person.is_following ? "" : "bg-gradient-green text-white"}
                      disabled={setFollow.isPending}
                      onClick={() => toggle(person)}
                    >
                      {followLabel(person)}
                    </Button>
                  </li>
                ))}
              </ul>
              {list.hasNextPage && (
                <Button
                  variant="outline"
                  disabled={list.isFetchingNextPage}
                  onClick={() => list.fetchNextPage()}
                >
                  {list.isFetchingNextPage ? "Loading..." : "Show more"}
                </Button>
              )}
            </>
          )}
        </div>
      </section>
    </MainLayout>
  );
}
