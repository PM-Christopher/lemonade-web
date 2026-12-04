import type { Metadata } from "next";
import IdentityClient from "./IdentityClient";

export const metadata: Metadata = { title: "Verify your identity" };

export default function IdentityPage() {
  return <IdentityClient />;
}
