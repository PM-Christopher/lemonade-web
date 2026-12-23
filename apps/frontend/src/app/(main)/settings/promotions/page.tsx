import type { Metadata } from "next";
import PromotionsClient from "./PromotionsClient";

export const metadata: Metadata = { title: "Promotions" };

export default async function PromotionsPage({
  searchParams,
}: {
  searchParams: Promise<{ reference?: string; trxref?: string; post?: string; event?: string }>;
}) {
  // Paystack sends the payment reference back on the return address.
  const { reference, trxref, post, event } = await searchParams;

  return <PromotionsClient paymentReference={reference ?? trxref} postId={post} eventId={event} />;
}
