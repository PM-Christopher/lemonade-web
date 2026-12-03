// Prefetches the sliding rows on the server. Middleware already requires a login here.
import { dehydrate, HydrationBoundary } from "@tanstack/react-query";
import { getQueryClient } from "@/lib/query-client.server";
import { dashboardKeys } from "@/features/dashboard/queries";
import { dashboardServerApi } from "@/features/dashboard/api.server";
import HomeClient from "./HomeClient";

export default async function HomePage() {
  const queryClient = getQueryClient();

  await Promise.all([
    queryClient.prefetchQuery({
      queryKey: dashboardKeys.tribes(),
      queryFn: dashboardServerApi.getTribes,
    }),
    queryClient.prefetchQuery({
      queryKey: dashboardKeys.events(),
      queryFn: dashboardServerApi.getEvents,
    }),
    queryClient.prefetchQuery({
      queryKey: dashboardKeys.businesses(),
      queryFn: dashboardServerApi.getBusinesses,
    }),
  ]);

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <HomeClient />
    </HydrationBoundary>
  );
}
