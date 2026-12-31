import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { ADMIN_TOKEN_COOKIE, SIGNED_IN_COOKIE } from "@/lib/cookie-names";
import { loginPathWithNext, readNext } from "@/lib/post-auth-redirect";
import { ADMIN_PERMISSIONS } from "@/features/authentication/permissions";
import { adminAccountRoutes } from "@lemonade/api-types/generated";
import { normalizeReverbHost } from "@lemonade/realtime";

// UX redirect only for the login gate below — Laravel Policies remain the
// only real authorization authority (see docs/ARCHITECTURE.md,
// "Authentication & Authorization"). This didn't exist at all before Phase
// 4; admin route protection used to depend entirely on an API call failing
// and an axios interceptor redirecting after the page had already shelled
// out and rendered.
//
// The per-section permission check below this one is NOT just UX, though —
// it's here specifically so a restricted admin gets a real HTTP 404 for a
// gated section, not just the right content with a 200 status. Next.js App
// Router's `notFound()`, called from an async Server Component that reads
// cookies (as every one of these pages must, to know who's asking), renders
// the correct not-found content but can't correct the status code once the
// response has started streaming — confirmed with an isolated minimal
// reproduction, not assumed (see docs/ARCHITECTURE.md §22 Conflict 2). Doing
// the check here, before any page rendering starts, and using `rewrite()` to
// a path with no matching route lets Next's own ordinary "route not found"
// handling produce a real 404 — the same one an actually-nonexistent URL
// gets. The cost: an extra backend round-trip per navigation to a gated
// section. `requireAdminPermission` in each page.tsx stays in place too,
// as defense in depth — this repo's authorization layers are UX
// convenience on top of the real thing, and the real thing is still the
// backend's `can:<section>.write` middleware regardless of what happens here.

// Content-Security-Policy (enforced). Violations still land at
// /api/csp-report. Covers Reverb, Google Fonts, Firebase (admin also mounts
// FcmProvider), and the image hosts allow-listed in next.config.mjs.
// `style-src` still needs 'unsafe-inline' for the same reason as frontend.
//
// ADR-005: self-hosted Reverb, not Pusher Cloud — the browser opens the
// websocket directly to Reverb's own host:port (not proxied through this
// app's origin), so 'self' doesn't cover it; the ws(s) target is built from
// the same NEXT_PUBLIC_REVERB_* vars src/config/pusherConfig.ts uses.
function buildCsp(nonce: string) {
  const reverbHost = normalizeReverbHost(process.env.NEXT_PUBLIC_REVERB_HOST || "localhost");
  const reverbPort = process.env.NEXT_PUBLIC_REVERB_PORT || "8080";
  const reverbWsScheme = process.env.NEXT_PUBLIC_REVERB_SCHEME === "https" ? "wss" : "ws";

  // Local uploads are served by the dev backend, so its origin is allowed for images in dev only.
  const localImageOrigin =
    process.env.NODE_ENV === "development" && process.env.LARAVEL_API_URL
      ? ` ${new URL(process.env.LARAVEL_API_URL).origin}`
      : "";

  const scriptSrc = [
    "'self'",
    `'nonce-${nonce}'`,
    "'strict-dynamic'",
    ...(process.env.NODE_ENV === "development" ? ["'unsafe-eval'"] : []),
  ];

  return [
    "default-src 'self'",
    `script-src ${scriptSrc.join(" ")}`,
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
    `img-src 'self' blob: data: https://*.digitaloceanspaces.com https://res.cloudinary.com${localImageOrigin}`,
    `media-src 'self' blob: https://*.digitaloceanspaces.com https://res.cloudinary.com${localImageOrigin}`,
    "font-src 'self' data: https://fonts.gstatic.com",
    `connect-src 'self' https://fcm.googleapis.com https://firebaseinstallations.googleapis.com https://www.googleapis.com ${reverbWsScheme}://${reverbHost}:${reverbPort}`,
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
  requestHeaders.set("Content-Security-Policy", csp);
  return csp;
}

const PUBLIC_PATHS = ["/login", "/forgot-password", "/verify-code", "/reset-password"];

function isPublic(pathname: string) {
  return PUBLIC_PATHS.some((p) => pathname === p || pathname.startsWith(`${p}/`));
}

// Path prefix -> required permission. Kept here rather than imported from
// utils/pageLinks.ts so middleware.ts (Edge runtime) never risks pulling in
// anything client-only through a shared module — pageLinks.ts is fine today,
// but nothing enforces it staying that way. Mirror any change to that file's
// `permission` field here too.
const GATED_PATH_PERMISSIONS: ReadonlyArray<{ prefix: string; permission: string }> = [
  { prefix: "/wallet-management", permission: ADMIN_PERMISSIONS.walletView },
  { prefix: "/transactions", permission: ADMIN_PERMISSIONS.transactionsView },
  { prefix: "/users", permission: ADMIN_PERMISSIONS.usersView },
  { prefix: "/businesses", permission: ADMIN_PERMISSIONS.businessesView },
  { prefix: "/disputes", permission: ADMIN_PERMISSIONS.disputesView },
  { prefix: "/tribes", permission: ADMIN_PERMISSIONS.tribesView },
  { prefix: "/events/add-promotions", permission: ADMIN_PERMISSIONS.eventsPromotionsManage },
  { prefix: "/events", permission: ADMIN_PERMISSIONS.eventsView },
  { prefix: "/subscriptions", permission: ADMIN_PERMISSIONS.subscriptionsView },
  { prefix: "/reporting", permission: ADMIN_PERMISSIONS.reportsView },
  { prefix: "/forum", permission: ADMIN_PERMISSIONS.forumView },
  { prefix: "/payments-review", permission: ADMIN_PERMISSIONS.paymentsView },
  { prefix: "/announcements", permission: ADMIN_PERMISSIONS.announcementsView },
  { prefix: "/team", permission: ADMIN_PERMISSIONS.teamView },
  { prefix: "/roles", permission: ADMIN_PERMISSIONS.rolesView },
  { prefix: "/audit-log", permission: ADMIN_PERMISSIONS.auditView },
  { prefix: "/performance", permission: ADMIN_PERMISSIONS.performanceView },
  { prefix: "/identity-checks", permission: ADMIN_PERMISSIONS.identityView },
  { prefix: "/support", permission: ADMIN_PERMISSIONS.supportView },
];

function requiredPermissionFor(pathname: string): string | null {
  const match = GATED_PATH_PERMISSIONS.find(
    (g) => pathname === g.prefix || pathname.startsWith(`${g.prefix}/`),
  );
  return match?.permission ?? null;
}

// A direct fetch, not the axios-based backendApi (lib/server-api.ts) — Edge
// can't run that (see lib/cookie-names.ts's comment). No-store: a stale
// cached "yes" here would be a real permission bypass, not just staleness.
//
// Fetched once per gated navigation and forwarded to the page via the
// x-admin-permissions header (see below) — without that, this route's own
// requireAdminPermission() would fetch the exact same profile a second
// time, and the client's useCurrentAdminQuery a third, tripling the load
// against the backend's 60/min-per-admin `throttle:api` limit for every
// single navigation. Found by hitting that limit running this suite.
async function getAdminPermissions(token: string): Promise<string[] | null> {
  try {
    const response = await fetch(`${process.env.LARAVEL_API_URL}/v1${adminAccountRoutes.PROFILE}`, {
      headers: { Authorization: `Bearer ${token}` },
      cache: "no-store",
    });
    if (!response.ok) return null;
    const body = await response.json();
    const permissions: unknown = body?.data?.admin?.permissions;
    return Array.isArray(permissions) ? permissions : null;
  } catch {
    return null;
  }
}

export async function middleware(req: NextRequest) {
  const { pathname, search } = req.nextUrl;

  const nonce = Buffer.from(crypto.randomUUID()).toString("base64");
  const requestHeaders = new Headers(req.headers);
  requestHeaders.set("x-nonce", nonce);
  const csp = withCsp(requestHeaders, nonce);

  function next() {
    // Lets the console layout send an expired session to login with a return address.
    requestHeaders.set("x-next-path", `${pathname}${search}`);
    const res = NextResponse.next({ request: { headers: requestHeaders } });
    res.headers.set("Content-Security-Policy", csp);
    return res;
  }

  if (pathname === "/login") {
    // A signed-in admin has no use for the login page, even by direct URL.
    const loginToken = req.cookies.get(ADMIN_TOKEN_COOKIE)?.value;
    if (loginToken && (await getAdminPermissions(loginToken)) !== null) {
      // Already signed in: go where the admin was headed, or home.
      const res = NextResponse.redirect(
        new URL(readNext(req.nextUrl.searchParams.get("next")), req.url),
      );
      res.headers.set("Content-Security-Policy", csp);
      return res;
    }
  }

  if (isPublic(pathname)) return next();

  // Login is now cut over to the httpOnly cookie (see
  // src/lib/server-api.ts) — a session created before this cutover won't
  // carry it and will be redirected to log in again once.
  const token = req.cookies.get(ADMIN_TOKEN_COOKIE)?.value;
  // SIGNED_IN_COOKIE alone is enough to pass this redirect gate (same
  // non-authoritative UX signal, just backend-driven and non-sensitive) —
  // but it's never a bearer token, so the permission fetch below still
  // needs the real `token` value specifically, not this boolean.
  const signedIn = Boolean(token) || Boolean(req.cookies.get(SIGNED_IN_COOKIE)?.value);
  if (!signedIn) {
    const loginUrl = new URL(loginPathWithNext(`${pathname}${search || ""}`), req.url);

    const res = NextResponse.redirect(loginUrl);
    res.headers.set("Content-Security-Policy", csp);
    return res;
  }

  const requiredPermission = requiredPermissionFor(pathname);
  if (requiredPermission) {
    // `signedIn` can be true from SIGNED_IN_COOKIE alone (never a bearer
    // token) — if the real token is genuinely absent here, there's nothing
    // to fetch permissions with, so this section gates the same as "no
    // permissions returned" rather than crashing on an undefined token.
    const permissions = token ? await getAdminPermissions(token) : null;
    if (!permissions?.includes(requiredPermission)) {
      // Rewritten to a path with no matching route, so Next's own ordinary
      // "route not found" handling renders it — a real 404 status, not just
      // the right content (see the long comment above this file's PUBLIC_PATHS).
      // The browser's address bar keeps showing the original URL.
      const notFoundUrl = req.nextUrl.clone();
      notFoundUrl.pathname = "/__section_not_permitted__";
      const res = NextResponse.rewrite(notFoundUrl, { status: 404 });
      res.headers.set("Content-Security-Policy", csp);
      return res;
    }
    // Already fetched for the check above — forward it so
    // requireAdminPermission() (page.tsx) reads this instead of fetching
    // the same profile again.
    requestHeaders.set("x-admin-permissions", permissions.join(","));
  }

  return next();
}

export const config = {
  matcher: ["/((?!api|_next|.*\\..*).*)"],
};
