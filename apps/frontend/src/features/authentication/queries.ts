import { useQuery } from "@tanstack/react-query";
import { authApi } from "./api";

// Cache keys for the auth domain.
export const authKeys = {
  all: () => ["auth"] as const,
  currentUser: () => [...authKeys.all(), "currentUser"] as const,
  subscriptionPlans: () => [...authKeys.all(), "subscriptionPlans"] as const,
  notificationSettings: () => [...authKeys.all(), "notificationSettings"] as const,
  subscription: () => [...authKeys.all(), "subscription"] as const,
  billingHistory: () => [...authKeys.all(), "billingHistory"] as const,
  suggestedInterests: () => [...authKeys.all(), "suggestedInterests"] as const,
};

// Who is signed in. A 401 just means nobody is, so it is not retried.
export function useCurrentUserQuery(options?: { enabled?: boolean }) {
  return useQuery({
    queryKey: authKeys.currentUser(),
    queryFn: authApi.getCurrentUser,
    staleTime: 60_000,
    retry: false,
    enabled: options?.enabled,
  });
}

// The public plan list.
export function useSubscriptionPlansQuery(options?: { enabled?: boolean }) {
  return useQuery({
    queryKey: authKeys.subscriptionPlans(),
    queryFn: authApi.getSubscriptionPlans,
    staleTime: 60 * 60_000,
    enabled: options?.enabled,
  });
}

// The user's notification settings.
export function useNotificationSettingsQuery(options?: { enabled?: boolean }) {
  return useQuery({
    queryKey: authKeys.notificationSettings(),
    queryFn: authApi.getNotificationSettings,
    staleTime: 60_000,
    enabled: options?.enabled,
  });
}

// The user's subscription and benefits.
export function useSubscriptionQuery(options?: { enabled?: boolean }) {
  return useQuery({
    queryKey: authKeys.subscription(),
    queryFn: authApi.getSubscription,
    staleTime: 60_000,
    enabled: options?.enabled,
  });
}

// Past subscription payments.
export function useBillingHistoryQuery(options?: { enabled?: boolean }) {
  return useQuery({
    queryKey: authKeys.billingHistory(),
    queryFn: authApi.getBillingHistory,
    staleTime: 60_000,
    enabled: options?.enabled,
  });
}

// Interests that fit the user's industry; the industry can change between signup steps.
export function useSuggestedInterestsQuery() {
  return useQuery({
    queryKey: authKeys.suggestedInterests(),
    queryFn: authApi.getSuggestedInterests,
    staleTime: 0,
  });
}
