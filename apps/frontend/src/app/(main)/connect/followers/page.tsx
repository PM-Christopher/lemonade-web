import type { Metadata } from "next";
import FollowersClient from "./FollowersClient";

export const metadata: Metadata = { title: "Followers" };

export default function FollowersPage() {
  return <FollowersClient />;
}
