// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from "vitest";

const requestWithHeaders = vi.fn();

vi.mock("server-only", () => ({}));
vi.mock("@/lib/server-api", () => ({
  backendApi: { requestWithHeaders: (...args: unknown[]) => requestWithHeaders(...args) },
  persistUserSession: vi.fn(),
  syncSignedInCookieFromHeaders: vi.fn(),
}));

const { POST } = await import("./route");

const post = (body: unknown) =>
  POST(
    new Request("http://localhost/api/auth/apple", { method: "POST", body: JSON.stringify(body) }),
  );

describe("POST /api/auth/apple", () => {
  beforeEach(() => requestWithHeaders.mockReset());

  it("forwards the name Apple shared along with the token", async () => {
    requestWithHeaders.mockResolvedValue({
      data: {
        user: { id: 1, email: "a@b.co", fullname: "", username: null },
        token: "verify",
        token_type: "account_verification_token",
      },
      headers: {},
    });

    await post({ token: "id-token", name: "Tobi Ade", ignored: "x" });

    expect(requestWithHeaders.mock.calls[0][0].data).toEqual({
      token: "id-token",
      name: "Tobi Ade",
    });
  });

  it("asks for a token when none is sent", async () => {
    const res = await post({});

    expect(res.status).toBe(422);
    expect((await res.json()).message).toBe("Apple token is required.");
  });
});
