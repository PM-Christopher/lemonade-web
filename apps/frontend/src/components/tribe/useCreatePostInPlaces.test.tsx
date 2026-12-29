import { beforeEach, describe, expect, it, vi } from "vitest";
import { renderHook, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import type { ReactNode } from "react";
import { useCreatePostInPlaces } from "./useCreatePostInPlaces";

const create = vi.hoisted(() => vi.fn());
const createThread = vi.hoisted(() => vi.fn());
vi.mock("@/features/posts/api", () => ({ postsApi: { create } }));
vi.mock("@/features/tribes/api", () => ({ tribesApi: { createThread } }));

const wrapper = ({ children }: { children: ReactNode }) => (
  <QueryClientProvider
    client={new QueryClient({ defaultOptions: { mutations: { retry: false } } })}
  >
    {children}
  </QueryClientProvider>
);

const data = { topic: "", thoughts: "Hello 🎉", polls: true, thread_polls: null };
const places = {
  everyone: true,
  tribes: [
    { id: "t1", slug: "one" },
    { id: "t2", slug: "two" },
  ],
};

describe("useCreatePostInPlaces", () => {
  beforeEach(() => {
    create.mockReset().mockResolvedValue({});
    createThread.mockReset().mockResolvedValue({});
  });

  it("sends the same post to everyone and to each tribe, without polls", async () => {
    const { result } = renderHook(() => useCreatePostInPlaces(), { wrapper });
    result.current.mutate({ places, data });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(create).toHaveBeenCalledTimes(1);
    expect(create.mock.calls[0][0]).toMatchObject({ thoughts: "Hello 🎉" });
    expect(create.mock.calls[0][0]).not.toHaveProperty("polls");
    expect(createThread.mock.calls.map((call) => call[0])).toEqual(["t1", "t2"]);
    expect(createThread.mock.calls[0][1]).toMatchObject({ thoughts: "Hello 🎉", polls: false });
    expect(result.current.data).toEqual({ posted: 3, failed: 0 });
  });

  it("counts the ones that failed and only errors when every request failed", async () => {
    createThread.mockRejectedValueOnce(new Error("no"));
    const { result } = renderHook(() => useCreatePostInPlaces(), { wrapper });
    result.current.mutate({ places, data });
    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(result.current.data).toEqual({ posted: 2, failed: 1 });

    create.mockRejectedValue(new Error("no"));
    createThread.mockRejectedValue(new Error("no"));
    const second = renderHook(() => useCreatePostInPlaces(), { wrapper });
    second.result.current.mutate({ places, data });
    await waitFor(() => expect(second.result.current.isError).toBe(true));
  });
});
