import { useQuery } from "@tanstack/react-query";
import { authApi } from "./api";

export const authKeys = {
  all: () => ["auth"] as const,
  currentAdmin: () => [...authKeys.all(), "currentAdmin"] as const,
};

/**
 * The single source of truth for "who is logged in, if anyone." Admin had
 * no equivalent check before this — session state was purely whatever
 * redux-persist had cached, never revalidated against the backend. A 401
 * here means there's no valid session (httpOnly cookie absent, or admin
 * has no refresh route so an expired token can't be silently renewed) —
 * that's an expected, not-logged-in state, not worth retrying.
 */
export function useCurrentAdminQuery(options?: { enabled?: boolean }) {
  return useQuery({
    queryKey: authKeys.currentAdmin(),
    queryFn: authApi.getCurrentAdmin,
    staleTime: 30_000,
    retry: false,
    // Checks the session once a minute so an expired one is caught.
    refetchInterval: 60_000,
    enabled: options?.enabled,
  });
}

/**
 * Whether the current admin holds a given permission (e.g. "wallet.write").
 * Reads from the cached admin profile, so this
 * never triggers an extra request. Returns false while the query is still
 * loading or on error — callers that need to distinguish "still loading"
 * from "definitely lacks it" should read useCurrentAdminQuery directly.
 */
export function useHasPermission(permission: string): boolean {
  const { data } = useCurrentAdminQuery();
  return data?.permissions?.includes(permission) ?? false;
}
