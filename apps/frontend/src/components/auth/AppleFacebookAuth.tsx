"use client";
import { useState } from "react";
import Image from "next/image";
import { ApiError } from "@lemonade/api-client";
import { GoogleLinkDialog } from "@/components/auth/GoogleLinkDialog";
import { useAppleAuthMutation, useFacebookAuthMutation } from "@/features/authentication/mutations";
import type { LoginResult, SocialAuthPayload } from "@/features/authentication/api";
import { images } from "@/lib/images";
import { loadScript } from "@/lib/social-sdk";

type Provider = "Apple" | "Facebook";

interface FacebookSdk {
  init: (options: { appId: string; version: string; cookie?: boolean }) => void;
  login: (
    callback: (response: { authResponse?: { accessToken: string } | null }) => void,
    options: { scope: string },
  ) => void;
}

interface AppleSdk {
  auth: {
    init: (options: Record<string, unknown>) => void;
    signIn: () => Promise<{
      authorization: { id_token: string };
      user?: { name?: { firstName?: string; lastName?: string } };
    }>;
  };
}

declare global {
  interface Window {
    FB?: FacebookSdk;
    AppleID?: AppleSdk;
  }
}

const FACEBOOK_APP_ID = process.env.NEXT_PUBLIC_FACEBOOK_APP_ID;
const APPLE_CLIENT_ID = process.env.NEXT_PUBLIC_APPLE_CLIENT_ID;
const APPLE_REDIRECT_URI = process.env.NEXT_PUBLIC_APPLE_REDIRECT_URI;

async function facebookToken(appId: string): Promise<string> {
  await loadScript("https://connect.facebook.net/en_US/sdk.js");
  const sdk = window.FB;
  if (!sdk) throw new Error("Facebook is not available");
  sdk.init({ appId, version: "v19.0", cookie: false });

  return new Promise((resolve, reject) => {
    sdk.login(
      (response) =>
        response.authResponse
          ? resolve(response.authResponse.accessToken)
          : reject(new Error("Facebook sign-in was cancelled")),
      { scope: "public_profile,email" },
    );
  });
}

async function appleCredentials(clientId: string, redirectUri: string) {
  await loadScript(
    "https://appleid.cdn-apple.com/appleauth/static/jsapi/appleid/1/en_US/appleid.auth.js",
  );
  const sdk = window.AppleID;
  if (!sdk) throw new Error("Apple is not available");
  sdk.auth.init({ clientId, scope: "name email", redirectURI: redirectUri, usePopup: true });

  const result = await sdk.auth.signIn();
  const name = result.user?.name;
  return {
    token: result.authorization.id_token,
    name: [name?.firstName, name?.lastName].filter(Boolean).join(" ") || undefined,
  };
}

// Closing the provider's window is not a failure.
function wasCancelled(error: unknown): boolean {
  if (error instanceof Error) return /cancel/i.test(error.message);
  const code = (error as { error?: string } | null)?.error;
  return code === "popup_closed_by_user" || code === "user_cancelled_authorize";
}

function ProviderButton({
  label,
  src,
  busy,
  onClick,
}: {
  label: Provider;
  src: string;
  busy: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      className="flex flex-col items-center gap-2 disabled:opacity-60"
      onClick={onClick}
      disabled={busy}
    >
      <span className="border-border-grey flex h-14 w-14 cursor-pointer items-center justify-center rounded-xl border bg-white">
        <Image src={src} alt="" width={24} height={24} />
      </span>
      <span className="text-meta text-text-grey">{label}</span>
    </button>
  );
}

/**
 * Apple and Facebook sign-in. A button shows only when its provider is set up for this site.
 * The parent handles the result exactly as it does for a password or Google sign-in.
 */
export function AppleFacebookAuth({
  onResult,
  onError,
}: {
  onResult: (result: LoginResult) => void;
  onError: (error: unknown) => void;
}) {
  const facebookAuth = useFacebookAuthMutation();
  const appleAuth = useAppleAuthMutation();
  const [busy, setBusy] = useState(false);
  // Held while the person confirms their password to link the provider to an existing account.
  const [pending, setPending] = useState<{ provider: Provider; payload: SocialAuthPayload } | null>(
    null,
  );

  const send = (provider: Provider, payload: SocialAuthPayload) =>
    provider === "Apple" ? appleAuth.mutateAsync(payload) : facebookAuth.mutateAsync(payload);

  const run = async (provider: Provider, getPayload: () => Promise<SocialAuthPayload>) => {
    setBusy(true);
    try {
      const payload = await getPayload();
      try {
        onResult(await send(provider, payload));
      } catch (error) {
        if (error instanceof ApiError && error.errorCode === "password-required") {
          setPending({ provider, payload });
          return;
        }
        onError(error);
      }
    } catch (error) {
      if (!wasCancelled(error)) onError(error);
    } finally {
      setBusy(false);
    }
  };

  const link = async (password: string) => {
    if (!pending) return;
    onResult(await send(pending.provider, { ...pending.payload, password }));
    setPending(null);
  };

  return (
    <>
      {APPLE_CLIENT_ID && APPLE_REDIRECT_URI && (
        <ProviderButton
          label="Apple"
          src={images.APPLE}
          busy={busy}
          onClick={() => run("Apple", () => appleCredentials(APPLE_CLIENT_ID, APPLE_REDIRECT_URI))}
        />
      )}
      {FACEBOOK_APP_ID && (
        <ProviderButton
          label="Facebook"
          src={images.FACEBOOK}
          busy={busy}
          onClick={() =>
            run("Facebook", async () => ({ token: await facebookToken(FACEBOOK_APP_ID) }))
          }
        />
      )}
      <GoogleLinkDialog
        open={pending !== null}
        provider={pending?.provider}
        onSubmit={link}
        onCancel={() => setPending(null)}
      />
    </>
  );
}
