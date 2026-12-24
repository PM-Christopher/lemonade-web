// Sends the admin to the login page once the session is gone.
import { AUTH_PAGES, loginPathWithNext } from "@/lib/post-auth-redirect";
import { isSigningOut } from "@/lib/signing-out";

export function redirectToLogin(): void {
  if (typeof window === "undefined" || isSigningOut()) return;
  // Stay put on the login pages so a 401 there cannot reload them forever.
  if (AUTH_PAGES.some((page) => window.location.pathname === page)) return;
  window.location.href = loginPathWithNext(`${window.location.pathname}${window.location.search}`);
}
