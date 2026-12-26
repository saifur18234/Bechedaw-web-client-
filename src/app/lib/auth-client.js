import { jwtClient } from "better-auth/client/plugins";
import { createAuthClient } from "better-auth/react";

export const authClient = createAuthClient({
  // Same-origin by default so the session cookie survives Stripe redirects
  // and refreshes; NEXT_PUBLIC_BETTER_AUTH_URL only if deployed separately.
  baseURL: process.env.NEXT_PUBLIC_BETTER_AUTH_URL || undefined,
  plugins: [jwtClient()],
});
export const { useSession, signIn, signUp, signOut } = authClient;
