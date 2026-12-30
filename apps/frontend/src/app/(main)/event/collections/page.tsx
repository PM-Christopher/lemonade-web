import type { Metadata } from "next";
import AllCollectionsClient from "./AllCollectionsClient";

export const metadata: Metadata = { title: "All event collections" };

export default function AllCollectionsPage() {
  return <AllCollectionsClient />;
}
