// Guest view of a profile. Middleware rewrites /connect/people/{id} here when nobody is signed in.
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ApiError } from "@lemonade/api-client";
import { GuestProfilePreview } from "@/components/connect/GuestProfilePreview";
import { connectServerApi } from "@/features/connect/api.server";

type PageProps = { params: Promise<{ id: string }> };

async function loadProfile(id: string) {
  try {
    return (await connectServerApi.profilePreview(id)).profile;
  } catch (error) {
    if (error instanceof ApiError && error.kind === "notFound") return null;
    throw error;
  }
}

export async function generateMetadata(props: PageProps): Promise<Metadata> {
  const profile = await loadProfile((await props.params).id);
  if (!profile) return { title: "Profile" };
  const title = profile.fullname || profile.username || "Lemonade member";

  return {
    title,
    description: profile.bio.slice(0, 160),
    openGraph: {
      title,
      description: profile.bio.slice(0, 160),
      ...(profile.avatar ? { images: [profile.avatar] } : {}),
    },
  };
}

export default async function GuestProfilePage(props: PageProps) {
  const profile = await loadProfile((await props.params).id);
  if (!profile) notFound();

  return <GuestProfilePreview profile={profile} />;
}
