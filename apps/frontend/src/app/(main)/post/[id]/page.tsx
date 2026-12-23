import type { Metadata } from "next";
import PostClient from "./PostClient";

export const metadata: Metadata = { title: "Post" };

export default async function PostPage(props: { params: Promise<{ id: string }> }) {
  const { id } = await props.params;

  return <PostClient id={id} />;
}
