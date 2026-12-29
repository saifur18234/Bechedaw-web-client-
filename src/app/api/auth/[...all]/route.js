import { authHandler } from "@/app/lib/auth";

// Resilient handler: recovers from dead MongoDB topologies by rebuilding
// the client/adapter/auth bundle and retrying once (see lib/auth.js).
export const GET = (request) => authHandler(request);
export const POST = (request) => authHandler(request);
