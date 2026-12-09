import React from "react";
import Link from "next/link";
import TribeCard from "@/components/dashboard/TribeCard";
import type { TribeInterface } from "@/interfaces/TribeInterface";
import { routes } from "@/lib/routes";

/** Tribes to discover, stacked top to bottom like the rest of the feed. */
export function TribeList({ tribes }: { tribes: TribeInterface[] }) {
  return (
    <section
      aria-label="Discover tribes"
      className="rounded-3xl bg-white p-4 shadow-sm ring-1 ring-black/5"
    >
      <div className="flex items-center justify-between gap-4">
        <h2 className="text-title-r font-sans font-semibold">Discover tribes</h2>
        <Link
          href={routes.TRIBE}
          className="bg-light-green-10 text-light-green text-body-s rounded-full px-3 py-1 font-semibold"
        >
          See more
        </Link>
      </div>
      <div className="mt-3 flex flex-col gap-3">
        {tribes.slice(0, 3).map((tribe) => (
          <TribeCard key={tribe.id} tribe={tribe} />
        ))}
      </div>
    </section>
  );
}
