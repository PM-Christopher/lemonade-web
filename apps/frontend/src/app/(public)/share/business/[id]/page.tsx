// Guest view of a business. Middleware rewrites /business/{id} here when nobody is signed in.
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ApiError } from "@lemonade/api-client";
import { GuestBusinessPreview } from "@/components/business/GuestBusinessPreview";
import { businessServerApi } from "@/features/business/api.server";

type PageProps = { params: Promise<{ id: string }> };

async function loadBusiness(id: string) {
  try {
    return (await businessServerApi.preview(id)).business;
  } catch (error) {
    if (error instanceof ApiError && error.kind === "notFound") return null;
    throw error;
  }
}

export async function generateMetadata(props: PageProps): Promise<Metadata> {
  const business = await loadBusiness((await props.params).id);
  if (!business) return { title: "Business" };

  return {
    title: business.name,
    description: business.excerpt.slice(0, 160),
    openGraph: {
      title: business.name,
      description: business.excerpt.slice(0, 160),
      ...(business.image ? { images: [business.image] } : {}),
    },
  };
}

export default async function GuestBusinessPage(props: PageProps) {
  const business = await loadBusiness((await props.params).id);
  if (!business) notFound();

  return <GuestBusinessPreview business={business} />;
}
