// Guest view of a post. Middleware rewrites /post/{id} here when nobody is signed in.
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ApiError } from "@lemonade/api-client";
import { GuestPostPreview } from "@/components/feed/GuestPostPreview";
import { postsServerApi } from "@/features/posts/api.server";

type PageProps = { params: Promise<{ id: string }> };

async function loadPost(id: string) {
  try {
    return (await postsServerApi.preview(id)).post;
  } catch (error) {
    if (error instanceof ApiError && error.kind === "notFound") return null;
    throw error;
  }
}

export async function generateMetadata(props: PageProps): Promise<Metadata> {
  const post = await loadPost((await props.params).id);
  if (!post) return { title: "Post" };
  const title = post.topic || `Post by ${post.author.username ?? "a Lemonade member"}`;

  return {
    title,
    description: post.excerpt.slice(0, 160),
    openGraph: {
      title,
      description: post.excerpt.slice(0, 160),
      ...(post.image ? { images: [post.image] } : {}),
    },
  };
}

export default async function GuestPostPage(props: PageProps) {
  const post = await loadPost((await props.params).id);
  if (!post) notFound();

  return <GuestPostPreview post={post} />;
}
