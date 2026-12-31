import { beforeEach, describe, expect, it, vi } from "vitest";
import { renderHook, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import type { ReactNode } from "react";

const getEvents = vi.fn();
const getAffiliateData = vi.fn();

vi.mock("./api", async (importOriginal) => ({
  ...(await importOriginal<typeof import("./api")>()),
  eventsApi: {
    getEvents: (...args: unknown[]) => getEvents(...args),
    getAffiliateData: (...args: unknown[]) => getAffiliateData(...args),
  },
}));

const { useEventsQuery, useAffiliateDataQuery } = await import("./queries");

const event = (id: number) => ({ id }) as never;

function wrapper({ children }: { children: ReactNode }) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
}

describe("useEventsQuery", () => {
  beforeEach(() => {
    getEvents.mockReset();
    getEvents.mockImplementation((page: number) =>
      Promise.resolve(
        page === 1
          ? {
              this_week: [event(1)],
              trending: [event(9)],
              upcoming: [event(1), event(2)],
              meta: { total: 3, has_more: true },
            }
          : {
              this_week: [],
              trending: [],
              upcoming: [event(2), event(3)],
              meta: { total: 3, has_more: false },
            },
      ),
    );
  });

  it("asks for the first page only until told to load more", async () => {
    const { result } = renderHook(() => useEventsQuery(), { wrapper });

    await waitFor(() => expect(result.current.data).toBeDefined());
    expect(getEvents).toHaveBeenCalledTimes(1);
    expect(getEvents).toHaveBeenCalledWith(1);
    expect(result.current.hasNextPage).toBe(true);
    expect(result.current.data?.upcoming.map((e) => e.id)).toEqual([1, 2]);
  });

  it("adds the next page, keeps the strips from page one and drops repeats", async () => {
    const { result } = renderHook(() => useEventsQuery(), { wrapper });
    await waitFor(() => expect(result.current.data).toBeDefined());

    await result.current.fetchNextPage();

    await waitFor(() => expect(result.current.data?.upcoming.map((e) => e.id)).toEqual([1, 2, 3]));
    expect(result.current.data?.this_week.map((e) => e.id)).toEqual([1]);
    expect(result.current.data?.trending.map((e) => e.id)).toEqual([9]);
    expect(result.current.hasNextPage).toBe(false);
  });

  it("loads every page by itself when a screen needs the whole list", async () => {
    const { result } = renderHook(() => useEventsQuery({ all: true }), { wrapper });

    await waitFor(() => expect(result.current.data?.upcoming.map((e) => e.id)).toEqual([1, 2, 3]));
    expect(getEvents).toHaveBeenCalledTimes(2);
  });
});

describe("useAffiliateDataQuery", () => {
  it("keeps the totals from page one and adds find_events from later pages", async () => {
    getAffiliateData.mockImplementation((page: number) =>
      Promise.resolve([
        {
          total_commission: page === 1 ? 500 : 0,
          tickets_sold: page === 1 ? 4 : 0,
          promotions: page === 1 ? [event(7)] : [],
          find_events: page === 1 ? [event(1), event(2)] : [event(3)],
          meta: { total: 3, has_more: page === 1 },
        },
      ]),
    );
    const { result } = renderHook(() => useAffiliateDataQuery(), { wrapper });
    await waitFor(() => expect(result.current.data).toBeDefined());

    await result.current.fetchNextPage();

    await waitFor(() =>
      expect(result.current.data?.[0].find_events.map((e) => e.id)).toEqual([1, 2, 3]),
    );
    expect(result.current.data?.[0].total_commission).toBe(500);
    expect(result.current.data?.[0].promotions).toHaveLength(1);
    expect(result.current.hasNextPage).toBe(false);
  });
});
