import type { Metadata } from "next";
import CollectionClient from "./CollectionClient";

export const metadata: Metadata = { title: "Event collection" };

export default async function CollectionPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return <CollectionClient slug={slug} />;
}
