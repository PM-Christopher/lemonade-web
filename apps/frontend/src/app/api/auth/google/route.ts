// Google sign-in broker: stores the access token in an httpOnly cookie for finished accounts.
import { userAuthRoutes } from "@lemonade/api-types/generated";
import { socialAuthResponse } from "@/lib/social-auth-bff";

export const POST = (req: Request) => socialAuthResponse(req, userAuthRoutes.GOOGLE, "Google");
