// Apple sign-in broker, same session handling as Google. Apple sends the name only once.
import { userAuthRoutes } from "@lemonade/api-types/generated";
import { socialAuthResponse } from "@/lib/social-auth-bff";

export const POST = (req: Request) =>
  socialAuthResponse(req, userAuthRoutes.APPLE, "Apple", ["password", "name"]);
