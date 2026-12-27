// @vitest-environment node
import { afterEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";
import { middleware } from "./middleware";

const request = (path: string, cookie?: string) =>
  new NextRequest(`http://localhost:3000${path}`, cookie ? { headers: { cookie } } : undefined);

describe("middleware guest tribe links", () => {
  it("rewrites a tribe link to the guest preview when signed out", async () => {
    const res = await middleware(request("/tribe/naija-arts"));

    expect(res.headers.get("x-middleware-rewrite")).toContain("/share/tribe/naija-arts");
    expect(res.status).toBe(200);
  });

  it("rewrites a post link to the guest preview when signed out", async () => {
    const res = await middleware(request("/post/abc-123"));

    expect(res.headers.get("x-middleware-rewrite")).toContain("/share/post/abc-123");
  });

  it("rewrites a business link and a profile link to guest previews when signed out", async () => {
    const id = "01a08854-ad23-707b-8380-cdc6f0d01329";

    expect(
      (await middleware(request(`/business/${id}`))).headers.get("x-middleware-rewrite"),
    ).toContain(`/share/business/${id}`);
    expect(
      (await middleware(request(`/connect/people/${id}`))).headers.get("x-middleware-rewrite"),
    ).toContain(`/share/profile/${id}`);
  });

  it("rewrites a business slug and a username to guest previews when signed out", async () => {
    expect(
      (await middleware(request("/business/ada-bakes-4821"))).headers.get("x-middleware-rewrite"),
    ).toContain("/share/business/ada-bakes-4821");
    expect(
      (await middleware(request("/connect/people/ada_bakes"))).headers.get("x-middleware-rewrite"),
    ).toContain("/share/profile/ada_bakes");
  });

  it("does not treat other business screens as a shared business", async () => {
    const res = await middleware(request("/business/add-business"));

    expect(res.headers.get("x-middleware-rewrite")).toBeNull();
  });

  it("leaves a post link alone for a signed-in visitor", async () => {
    const res = await middleware(request("/post/abc-123", "lemonade_user_token=abc"));

    expect(res.headers.get("x-middleware-rewrite")).toBeNull();
  });

  it("leaves a tribe link alone for a signed-in visitor", async () => {
    const res = await middleware(request("/tribe/naija-arts", "lemonade_user_token=abc"));

    expect(res.headers.get("x-middleware-rewrite")).toBeNull();
  });

  it("shows a shared event to someone who is not signed in", async () => {
    const res = await middleware(request("/event/some-event"));

    expect(res.headers.get("x-middleware-rewrite")).toContain("/share/event/some-event");
  });

  it("does not treat event screens as shared events", async () => {
    const res = await middleware(request("/event/create-event"));

    expect(res.status).toBe(307);
    expect(res.headers.get("location")).toContain("/login?next=%2Fevent%2Fcreate-event");
  });

  it("still sends other protected pages to login", async () => {
    const res = await middleware(request("/settings"));

    expect(res.status).toBe(307);
    expect(res.headers.get("location")).toContain("/login?next=%2Fsettings");
  });
});

describe("middleware login and signup for signed-in users", () => {
  afterEach(() => vi.unstubAllGlobals());

  it.each(["/login", "/signup"])("sends a signed-in user from %s to home", async (path) => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: true }));

    const res = await middleware(request(path, "lemonade_user_token=abc"));

    expect(res.status).toBe(307);
    expect(new URL(res.headers.get("location") ?? "").pathname).toBe("/");
  });

  it("shows login to a visitor whose session has ended", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: false }));

    const res = await middleware(request("/login", "lemonade_user_token=expired"));

    expect(res.status).toBe(200);
  });

  it("shows login to a visitor with no session", async () => {
    const res = await middleware(request("/login"));

    expect(res.status).toBe(200);
  });
});
