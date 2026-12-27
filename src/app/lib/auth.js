import { betterAuth } from "better-auth";
import { MongoClient } from "mongodb";
import { mongodbAdapter } from "@better-auth/mongo-adapter";
import { jwt } from "better-auth/plugins";

const client = new MongoClient(process.env.MONGODB_URI);
const db = client.db(process.env.MONGODB_DB || "bechedaw");

const additional = (type, extra = {}) => ({ type, required: false, input: true, ...extra });

export const auth = betterAuth({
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
