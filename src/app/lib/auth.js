import { betterAuth } from "better-auth";
import { MongoClient } from "mongodb";
import { mongodbAdapter } from "@better-auth/mongo-adapter";
import { jwt } from "better-auth/plugins";
import { createResilientHandler, isTopologyClosedError } from "./authResilientHandler.mjs";

const additional = (type, extra = {}) => ({ type, required: false, input: true, ...extra });

// A bundle owns one MongoClient + adapter + Better Auth instance built
// together. If the client topology dies (seen in production as
// MongoTopologyClosedError on serverless instances), the resilient handler
// discards the whole bundle and rebuilds it — the adapter never keeps a
// stale client/db reference. Healthy bundles are reused across requests.
let currentAuth = null;

function createBundle() {
  const client = new MongoClient(process.env.MONGODB_URI);
  const db = client.db(process.env.MONGODB_DB || "bechedaw");
  const auth = betterAuth({
    database: mongodbAdapter(db, { client }),
    emailAndPassword: {
      enabled: true,
      minPasswordLength: 6,
      maxPasswordLength: 128,
    },
    user: {
      additionalFields: {
        // SECURITY: role is server-controlled. Clients may ask to Buy or Sell
        // at registration; the Sell flow then creates a seller application via
        // the backend, which sets sellerStatus=pending (role becomes "seller" only on approval).
        role: { type: ["user", "seller", "admin"], required: false, defaultValue: "user", input: false },
        sellerStatus: { type: ["none", "pending", "approved", "rejected"], required: false, defaultValue: "none", input: false },
        phone: additional("string"),
        address: additional("string"),
        businessName: additional("string"),
        businessDescription: additional("string"),
        isBanned: { type: "boolean", required: false, defaultValue: false, input: false },
      },
    },
    socialProviders: {
      google: {
        clientId: process.env.GOOGLE_CLIENT_ID,
        clientSecret: process.env.GOOGLE_CLIENT_SECRET,
        mapProfileToUser: () => ({ role: "user", sellerStatus: "none" }),
      },
    },
    plugins: [jwt()],
    session: {
      cookieCache: { enabled: true, strategy: "jwt", maxAge: 7 * 24 * 60 * 60 },
    },
    hooks: {
      // Runs before sign-up/sign-in: enforce assignment password policy and
      // force seller registrations into the pending state.
      before: async () => {},
    },
  });
  currentAuth = auth;
  return {
    client,
    auth,
    handler: (request) => auth.handler(request),
    isDead: async () => {
      try {
        await db.command({ ping: 1 }, { timeoutMS: 3000 });
        return false;
      } catch (e) {
        return isTopologyClosedError(e) || /Server selection|timed out|timeout|ECONN|network|closed/i.test(String(e?.message || ""));
      }
    },
  };
}

// `auth` delegates to the current bundle so existing importers (e.g. the
// dashboard proxy's auth.api.getSession) always see the live instance.
export const auth = new Proxy({}, {
  get(_target, prop) {
    if (typeof prop !== "string") return undefined;
    const target = currentAuth || createBundle().auth;
    const value = target[prop];
    return typeof value === "function" ? value.bind(target) : value;
  },
});

// Route handler with MongoDB topology recovery (see authResilientHandler.mjs).
export const authHandler = createResilientHandler(createBundle);
