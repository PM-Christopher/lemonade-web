import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";

vi.mock("next/image", () => ({
  // eslint-disable-next-line @next/next/no-img-element
  default: ({ alt }: { alt: string }) => <img alt={alt} />,
}));
vi.mock("@/features/authentication/mutations", () => ({
  useAppleAuthMutation: () => ({ mutateAsync: vi.fn() }),
  useFacebookAuthMutation: () => ({ mutateAsync: vi.fn() }),
}));

async function load() {
  vi.resetModules();
  return (await import("./AppleFacebookAuth")).AppleFacebookAuth;
}

describe("AppleFacebookAuth", () => {
  beforeEach(() => {
    vi.unstubAllEnvs();
  });

  it("shows nothing until a provider is set up", async () => {
    const Component = await load();
    render(<Component onResult={vi.fn()} onError={vi.fn()} />);

    expect(screen.queryByRole("button", { name: /apple|facebook/i })).not.toBeInTheDocument();
  });

  it("shows Facebook once its app id is set, and Apple once its client id and redirect are", async () => {
    vi.stubEnv("NEXT_PUBLIC_FACEBOOK_APP_ID", "123");
    vi.stubEnv("NEXT_PUBLIC_APPLE_CLIENT_ID", "com.lemonade");
    vi.stubEnv("NEXT_PUBLIC_APPLE_REDIRECT_URI", "https://app.example/login");
    const Component = await load();
    render(<Component onResult={vi.fn()} onError={vi.fn()} />);

    expect(screen.getByRole("button", { name: "Facebook" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Apple" })).toBeInTheDocument();
  });

  it("leaves Apple out when its redirect address is missing", async () => {
    vi.stubEnv("NEXT_PUBLIC_APPLE_CLIENT_ID", "com.lemonade");
    const Component = await load();
    render(<Component onResult={vi.fn()} onError={vi.fn()} />);

    expect(screen.queryByRole("button", { name: "Apple" })).not.toBeInTheDocument();
  });
});
