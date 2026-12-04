"use client";
import React from "react";
import Link from "next/link";
import { useMapQuery } from "@/features/connect/queries";
import { routes } from "@/lib/routes";

// Brings Connect onto the homepage with how many users are on the map nearby.
export function ConnectCard({ enabled }: { enabled: boolean }) {
  const { data } = useMapQuery({ enabled });
  const nearby = data?.users.length ?? 0;
  const offMap = data?.on_map === false;

  let text = "Meet creators and businesses on Lemonade.";
  if (offMap) text = "Join the map to see who is nearby.";
  if (data?.on_map && nearby > 0) {
    text = `${nearby} ${nearby === 1 ? "user is" : "users are"} nearby on the map.`;
  }

  return (
    <section
      aria-label="Connect"
      className="bg-gradient-light-green rounded-3xl p-4 shadow-sm ring-1 ring-black/5"
    >
      <h2 className="text-title-r font-sans font-semibold">Connect</h2>
      <p className="text-body-s text-light-black mt-1">{text}</p>
      <Link
        href={data ? routes.CONNECT_MAP : routes.CONNECT}
        className="text-light-green text-body-s mt-3 inline-block rounded-full bg-white px-4 py-2 font-semibold"
      >
        {data ? "Open the map" : "Open Connect"}
      </Link>
    </section>
  );
}
