import { NextResponse } from "next/server";
import { headers } from "next/headers";
import { auth } from "./app/lib/auth";

// Protects dashboard routes (Next proxy/middleware). API-level RBAC is
// always enforced again by the Express backend.
export async function proxy(request) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user) {
    const url = new URL("/login", request.url);
    url.searchParams.set("callbackUrl", request.nextUrl.pathname);
    return NextResponse.redirect(url);
  }
  return NextResponse.next();
}
export const config = {
  matcher: ["/dashboard/:path*"],
};
