"use client";
import React from "react";
import Link from "next/link";
import { useSelector } from "react-redux";
import MainLayout from "@/components/layouts/MainLayout";
import { FeedCard } from "@/components/feed/FeedCard";
import { usePostQuery } from "@/features/posts/queries";
import { routes } from "@/lib/routes";
import type { RootState } from "@/redux/store";

/** One post on its own page, which is where shared links land. */
export default function PostClient({ id }: { id: string }) {
  const { user } = useSelector((state: RootState) => state.auth);
  const { data, isLoading, isError } = usePostQuery(id);

  return (
    <MainLayout>
      <div className="mx-auto flex w-full max-w-160 flex-col gap-4 px-4 pt-6 pb-24">
        <Link href={routes.HOME} className="text-body-s text-light-green font-semibold">
          Back to home
        </Link>

        {isLoading && <p className="text-body-s text-text-grey py-10 text-center">Loading...</p>}

        {isError && (
          <p className="text-body-s text-text-grey rounded-3xl bg-white p-6 text-center">
            We could not find this post. It may have been removed, or it is in a tribe you have not
            joined.
          </p>
        )}

        {data && <FeedCard thread={data.thread} viewerUsername={user?.username ?? undefined} />}
      </div>
    </MainLayout>
  );
}
