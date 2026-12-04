// The ticket money held for one event, and confirming the event happened.
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { browserApi } from "@/lib/browser-api";
import { adminEventsRoutes, buildPath } from "@lemonade/api-types/generated";

export interface PayoutHold {
  ended: boolean;
  confirmed_at: string | null;
  organiser_verified: boolean;
  held_minor: number;
  held: string;
  attendees: number;
  checked_in: number;
}

const key = (id: string) => ["events", "payout-hold", id] as const;

export function usePayoutHoldQuery(id: string, options?: { enabled?: boolean }) {
  return useQuery({
    queryKey: key(id),
    queryFn: () => browserApi.get<PayoutHold>(buildPath(adminEventsRoutes.PAYOUT_HOLD, { id })),
    // Money, so never treated as fresh.
    staleTime: 0,
    enabled: options?.enabled,
  });
}

export function useConfirmEventHeldMutation(id: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () =>
      browserApi.patch<unknown>(buildPath(adminEventsRoutes.CONFIRM_HELD, { id }), {}),
    onSettled: () => queryClient.invalidateQueries({ queryKey: key(id) }),
  });
}
