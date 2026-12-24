import "server-only";

// Shared by the /api/auth/{google,facebook,apple} handlers: trade a provider token for a session.
import { NextResponse } from "next/server";
import { backendApi, persistUserSession, syncSignedInCookieFromHeaders } from "@/lib/server-api";
import { messageOr } from "@/lib/api-message";
import { bffErrorResponse, needsOnboarding, type BackendAuthResult } from "@/lib/auth-bff";

export async function socialAuthResponse(
  req: Request,
  backendUrl: string,
  label: string,
  // Which body fields the backend accepts besides the token.
  extraFields: string[] = ["password"],
) {
  const body = await req.json().catch(() => undefined);

  if (!body?.token) {
    return NextResponse.json(
      { success: false, message: `${label} token is required.`, error_code: "validation-failed" },
      { status: 422 },
    );
  }

  try {
    const {
      data: result,
      headers: responseHeaders,
      message,
    } = await backendApi.requestWithHeaders<BackendAuthResult>({
      url: backendUrl,
      method: "post",
      data: {
        token: body.token,
        ...Object.fromEntries(extraFields.filter((field) => body[field]).map((f) => [f, body[f]])),
      },
    });

    // Unfinished onboarding keeps a short-lived token; no main session cookie.
    if (needsOnboarding(result)) {
      return NextResponse.json({
        success: true,
        message: messageOr(message, "Login successful"),
        data: {
          user: result.user,
          token: result.token,
          token_type: result.token_type,
          needsOnboarding: true,
        },
      });
    }

    await persistUserSession(result.token, result.refresh_token, result.expires_in);
    await syncSignedInCookieFromHeaders(responseHeaders);

    return NextResponse.json({
      success: true,
      message: messageOr(message, "Login successful"),
      data: { user: result.user },
    });
  } catch (err) {
    return bffErrorResponse(err);
  }
}
