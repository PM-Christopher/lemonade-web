// Facebook sign-in broker, same session handling as Google.
import { userAuthRoutes } from "@lemonade/api-types/generated";
import { socialAuthResponse } from "@/lib/social-auth-bff";

export const POST = (req: Request) => socialAuthResponse(req, userAuthRoutes.FACEBOOK, "Facebook");
