import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { identityApi, type IdentityStatus } from "./api";

export const identityKeys = {
  all: () => ["identity"] as const,
  list: (status: IdentityStatus, page: number) =>
    [...identityKeys.all(), "list", status, page] as const,
  detail: (id: string) => [...identityKeys.all(), "detail", id] as const,
};

export function useIdentityListQuery(status: IdentityStatus, page: number) {
  return useQuery({
    queryKey: identityKeys.list(status, page),
    queryFn: () => identityApi.list(status, page),
    staleTime: 30_000,
    placeholderData: keepPreviousData,
  });
}

// Full numbers: each load is logged, and nothing is kept once the dialog closes.
export function useIdentityDetailQuery(id: string | null) {
  return useQuery({
    queryKey: identityKeys.detail(id ?? ""),
    queryFn: () => identityApi.show(id as string),
    enabled: id !== null,
    staleTime: Infinity,
    gcTime: 0,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
  });
}

export function useDecideIdentityMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, reason }: { id: string; reason?: string }) =>
      reason === undefined ? identityApi.approve(id) : identityApi.reject(id, reason),
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: [...identityKeys.all(), "list"] });
    },
  });
}
