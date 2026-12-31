import { useMutation, useQueryClient } from "@tanstack/react-query";
import { performanceApi } from "./api";
import { performanceKeys } from "./queries";

export function useAnalyzeMutation() {
  return useMutation({ mutationFn: performanceApi.analyze });
}

export function useRunBenchmarkMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: performanceApi.runBenchmark,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: performanceKeys.benchmarks() }),
  });
}
