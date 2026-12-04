import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { identityApi } from "./api";

export const identityKeys = {
  all: () => ["identity"] as const,
};

export function useIdentityQuery(options?: { enabled?: boolean }) {
  return useQuery({
    queryKey: identityKeys.all(),
    queryFn: identityApi.get,
    // The status decides what can be paid out, so it is never treated as fresh.
    staleTime: 0,
    enabled: options?.enabled,
  });
}

export function useSubmitIdentityMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: identityApi.submit,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: identityKeys.all() });
    },
  });
}
