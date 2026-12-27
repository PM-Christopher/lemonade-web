// middleware.ts (project root)
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { USER_TOKEN_COOKIE, SIGNED_IN_COOKIE } from "@/lib/cookie-names";
import { userProfileRoutes } from "@lemonade/api-types/generated";
import { loginPathWithNext, readNext } from "@/lib/post-auth-redirect";
import { normalizeReverbHost } from "@lemonade/realtime";

// UX redirect only — Laravel Policies remain the only real authorization
// authority. Now checks the httpOnly lemonade_user_token cookie set by
// app/api/auth/login/route.ts, now that login is cut over to it — see
// src/lib/server-api.ts. The old JS-readable "token" cookie is no longer
// set by anything; a session created before this cutover won't carry the
// new cookie and will be redirected to log in again once.

// Content-Security-Policy (enforced). Violations still land at
// /api/csp-report. Covers Firebase Cloud Messaging, Google Identity
// Services, Google Fonts, Reverb, and the image hosts allow-listed in
// next.config.mjs. `style-src` still needs 'unsafe-inline' — much of this
// app's UI sets the `style` attribute directly rather than a class.
//
// ADR-005: self-hosted Reverb, not Pusher Cloud — the browser opens the
// websocket directly to Reverb's own host:port (not proxied through this
// app's origin), so 'self' doesn't cover it; the ws(s) target is built from
// the same NEXT_PUBLIC_REVERB_* vars src/config/pusherConfig.ts uses.
function buildCsp(nonce: string) {
  const reverbHost = normalizeReverbHost(process.env.NEXT_PUBLIC_REVERB_HOST || "localhost");
  const reverbPort = process.env.NEXT_PUBLIC_REVERB_PORT || "8080";
  const reverbWsScheme = process.env.NEXT_PUBLIC_REVERB_SCHEME === "https" ? "wss" : "ws";

  // Next's development compiler evaluates strings (webpack and React
  // refresh). That is not shipped, so 'unsafe-eval' stays off the
  // production header.
  const scriptSrc = [
    "'self'",
    `'nonce-${nonce}'`,
    "'strict-dynamic'",
    "https://accounts.google.com",
    "https://maps.googleapis.com",
    "https://connect.facebook.net",
    "https://appleid.cdn-apple.com",
    ...(process.env.NODE_ENV === "development" ? ["'unsafe-eval'"] : []),
  ];

  // Local uploads are served by the dev backend, so its origin is allowed for images in dev only.
  const localImageOrigin =
    process.env.NODE_ENV === "development" && process.env.LARAVEL_API_URL
      ? ` ${new URL(process.env.LARAVEL_API_URL).origin}`
      : "";

  return [
    "default-src 'self'",
    `script-src ${scriptSrc.join(" ")}`,
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
    `img-src 'self' blob: data: https://*.digitaloceanspaces.com https://res.cloudinary.com https://lh3.googleusercontent.com https://tile.openstreetmap.org https://maps.googleapis.com https://maps.gstatic.com${localImageOrigin}`,
    `media-src 'self' blob: https://res.cloudinary.com${localImageOrigin}`,
    "font-src 'self' data: https://fonts.gstatic.com",
    `connect-src 'self' https://fcm.googleapis.com https://fcmregistrations.googleapis.com https://firebaseinstallations.googleapis.com https://www.googleapis.com https://maps.googleapis.com https://places.googleapis.com https://www.facebook.com https://graph.facebook.com https://appleid.apple.com ${reverbWsScheme}://${reverbHost}:${reverbPort}`,
    "frame-src https://accounts.google.com https://www.facebook.com https://staticxx.facebook.com https://appleid.apple.com",
    "worker-src 'self'",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
    "report-uri /api/csp-report",
  ].join("; ");
}

function withCsp(requestHeaders: Headers, nonce: string): string {
  const csp = buildCsp(nonce);
  // Request header lets Next attach the nonce to its own scripts.
  requestHeaders.set("Content-Security-Policy", csp);
  return csp;
}

const PUBLIC_PATHS = [
  "/login",
  "/signup",
  "/forgot-password",
  "/reset-password",
  "/verify-email",
  "/verify-code",
  "/profile-setup",
];

// /tribe/{slug}, one segment only.
const GUEST_TRIBE_PATH = /^\/tribe\/([^/]+)\/?$/;

const PROTECTED_PREFIXES = ["/event", "/tribe", "/business", "/post", "/connect", "/", "/settings"];

// /post/{id}, one segment only.
const GUEST_POST_PATH = /^\/post\/([^/]+)\/?$/;

// /event/{id}, one segment only. The other single-segment pages are screens, not events.
const GUEST_EVENT_PATH = /^\/event\/(?!create-event$|add-ticket$)([^/]+)\/?$/;

// /business/{id} and /connect/people/{id}, one segment only. Both are plain ids.
const GUEST_BUSINESS_PATH = /^\/business\/([0-9a-f-]{36})\/?$/i;
const GUEST_PROFILE_PATH = /^\/connect\/people\/([0-9a-f-]{36})\/?$/i;

// Pages a signed-in user has no use for.
const GUEST_ONLY_PATHS = ["/login", "/signup"];

// A real check against the backend, so a stale cookie never traps someone away from login.
async function hasValidSession(token: string): Promise<boolean> {
  try {
    const response = await fetch(`${process.env.LARAVEL_API_URL}/v1${userProfileRoutes.SHOW}`, {
      headers: { Authorization: `Bearer ${token}`, Accept: "application/json" },
      cache: "no-store",
    });
    return response.ok;
  } catch {
    return false;
  }
}

function isPublic(pathname: string) {
  return PUBLIC_PATHS.includes(pathname);
}
function isProtected(pathname: string) {
  return PROTECTED_PREFIXES.some((p) => pathname === p || pathname.startsWith(`${p}/`));
}

export async function middleware(req: NextRequest) {
  const { pathname, search } = req.nextUrl;

  const nonce = Buffer.from(crypto.randomUUID()).toString("base64");
  const requestHeaders = new Headers(req.headers);
  requestHeaders.set("x-nonce", nonce);
  const csp = withCsp(requestHeaders, nonce);

  function next() {
    const res = NextResponse.next({ request: { headers: requestHeaders } });
    res.headers.set("Content-Security-Policy", csp);
    return res;
  }

  if (GUEST_ONLY_PATHS.includes(pathname)) {
    const token = req.cookies.get(USER_TOKEN_COOKIE)?.value;
    if (token && (await hasValidSession(token))) {
      // Already signed in: go where the visitor was headed, or home.
      const res = NextResponse.redirect(
        new URL(readNext(req.nextUrl.searchParams.get("next")), req.url),
      );
      res.headers.set("Content-Security-Policy", csp);
      return res;
    }
  }

  if (isPublic(pathname)) return next();
  if (!isProtected(pathname)) return next();

  // Either cookie's presence is enough — both are the same non-authoritative
  // UX signal. SIGNED_IN_COOKIE is preferred going forward (backend-driven
  // sliding window, non-sensitive value), but USER_TOKEN_COOKIE stays as a
  // fallback so a session that predates this cookie isn't redirected once
  // just because it hasn't made an authenticated call yet to pick it up.
  const signedIn =
    Boolean(req.cookies.get(SIGNED_IN_COOKIE)?.value) ||
    Boolean(req.cookies.get(USER_TOKEN_COOKIE)?.value);
  if (signedIn) return next();

  // A shared tribe, post, event, business or profile link shows a read-only preview to visitors who are not signed in.
  const tribeSlug = GUEST_TRIBE_PATH.exec(pathname)?.[1];
  const postId = GUEST_POST_PATH.exec(pathname)?.[1];
  const eventId = GUEST_EVENT_PATH.exec(pathname)?.[1];
  const businessId = GUEST_BUSINESS_PATH.exec(pathname)?.[1];
  const profileId = GUEST_PROFILE_PATH.exec(pathname)?.[1];
  const previewPath = tribeSlug
    ? `/share/tribe/${tribeSlug}`
    : postId
      ? `/share/post/${postId}`
      : eventId
        ? `/share/event/${eventId}`
        : businessId
          ? `/share/business/${businessId}`
          : profileId
            ? `/share/profile/${profileId}`
            : null;
  if (previewPath) {
    const previewUrl = req.nextUrl.clone();
    previewUrl.pathname = previewPath;
    const res = NextResponse.rewrite(previewUrl, { request: { headers: requestHeaders } });
    res.headers.set("Content-Security-Policy", csp);
    return res;
  }

  // Login sends a successful sign-in back to the page they asked for. Home needs no `next`.
  const loginUrl = new URL(loginPathWithNext(`${pathname}${search || ""}`), req.url);

  const res = NextResponse.redirect(loginUrl);
  res.headers.set("Content-Security-Policy", csp);
  return res;
}

export const config = {
  matcher: ["/((?!api|_next|.*\\..*).*)"],
};
