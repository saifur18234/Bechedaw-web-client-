# Bechedaw.com — Frontend (web)

Community Buy & Sell Marketplace for pre-owned goods in Bangladesh: buyers
browse moderated, server-searched listings and pay via Stripe Checkout
(server-verified, no webhooks); approved sellers manage listings and sales;
admins moderate the platform. This is the Next.js frontend repository; the
Express backend lives in the companion `app/` repository.

## Business rules (highest priority)

- **Buyer (`role: "user"`) can only buy** — browse, purchase via Stripe,
  orders, wishlist, reviews, profile, seller-application status.
- **Approved Seller (`role: "seller"`, `sellerStatus: "approved"`) can only
  sell** — listings, sales, seller profile. Sellers cannot purchase.
- **Admin (`role: "admin"`) can only manage** — users, seller applications,
  listings, categories, orders, transactions, reviews. Admins cannot buy or sell.
- A buyer who applies to become a seller **remains a buyer** (pending, then
  rejected if declined) until an admin approves the application. There is no
  direct seller self-registration that bypasses the application + approval flow.
- All restrictions are enforced by the backend as well as the UI.

## Main features

- Public pages: Home (hero search, dynamic featured listings + categories),
  Browse Listings (server-side search/filter/sort/pagination synced to URL
  params), Listing Details, Categories, About, Contact, custom 404 and
  Unauthorized pages.
- Auth: email/password (minimum 6 chars, upper+lowercase; emails trimmed and
  lowercased) and **Continue with Google** (BetterAuth), on both Login and
  Register. Buy/Sell registration intent: Sell creates a *pending seller
  application* (account stays a buyer).
- Buyer dashboard (`/dashboard/user`): overview analytics, My Orders, order
  details (timeline, mark delivered, review after delivery, PDF receipt
  download for paid orders), Wishlist, My Reviews, Become a Seller,
  **Application Status**, Profile Settings (live profile-image preview).
- Seller dashboard (`/dashboard/seller`, approved sellers only): overview
  statistics, My Listings (incl. sold listings with status filter), Create
  Listing (starts pending admin approval), Edit Listing, My Sales, Profile
  Settings with live image preview.
- Admin dashboard (`/dashboard/admin`): aggregation overview (totals,
  revenue, monthly trends, popular categories, listing-status distribution),
  Manage Users (search, ban/unban, manual seller promotion), Manage Sellers
  (application approve/reject), Manage Listings (approve/reject/feature/
  remove), Categories CRUD, Orders (incl. dedicated order-details route),
  Transactions, Reviews moderation.
- Navbar: role-specific profile dropdown (outside-click/Escape close),
  persisted light/dark theme toggle, search; dashboard notifications in a
  top-right header panel; seller-status badges (Approved green, Pending
  blue, Rejected red).
- **Bechedaw Assistant** (AI chatbot, signed-in users only): intent-aware
  answers (greetings, platform, buying/selling guidance, orders, account,
  admin, general knowledge in English/Bangla/Banglish) with product cards
  only for genuine product searches; results come from the real database.

## Technology stack

- Next.js (App Router) + React, Tailwind CSS v4
- Better Auth (`better-auth`, `@better-auth/mongo-adapter`, JWT plugin)
- MongoDB (native driver, for the auth adapter)
- `lucide-react` icons, `react-hot-toast` notifications
- Stripe publishable flow is backend-created (no frontend secret keys)

## npm packages

Packages declared in `package.json` (installed with `npm install`):

### Dependencies

| Package | Version |
|---|---|
| `@better-auth/mongo-adapter` | `^1.7.16` |
| `@google/genai` | `^3.12.0` |
| `@stripe/stripe-js` | `^10.5.1` |
| `better-auth` | `^1.7.16` |
| `lucide-react` | `^1.84.0` |
| `mongodb` | `^7.8.0` |
| `next` | `^16.5.3` |
| `react` | `19.3.0` |
| `react-dom` | `19.3.0` |
| `react-hot-toast` | `^2.6.1` |
| `react-icons` | `^5.7.0` |
| `stripe` | `^23.4.0` |

### Dev dependencies

| Package | Version |
|---|---|
| `@tailwindcss/turbopack` | `^4` |
| `@types/node` | `26.6.6` |
| `@types/react` | `19.3.0` |
| `babel-plugin-react-compiler` | `1.0.0` |
| `eslint` | `^9` |
| `eslint-config-next` | `16.4.5` |
| `tailwindcss` | `^4` |

## Folder structure

```
web/
├── src/
│   ├── app/
│   │   ├── page.js              Home
│   │   ├── listings/            Browse + listing details ([id])
│   │   ├── categories/ about/ contact/
│   │   ├── login/ register/     (Google OAuth included)
│   │   ├── payment/             Stripe return pages (success/cancel)
│   │   ├── dashboard/
│   │   │   ├── user/            Buyer dashboard (+ application-status)
│   │   │   ├── seller/          Seller dashboard (approved only)
│   │   │   └── admin/           Admin dashboard (+ orders/[id])
│   │   ├── api/auth/[...all]/   BetterAuth route handler
│   │   ├── layout.js            Root layout (theme init, Navbar)
│   │   └── globals.css          Theme tokens + dark-mode rules
│   └── app/lib/                 api client, auth-client, payment helpers,
│                                receipt PDF generator
├── public/
├── next.config.mjs
└── package.json
```

## Installation and local setup

```bash
cd web
cp env-example .env.local     # then fill in the values (see below)
npm install
npm run dev                   # http://localhost:3000
```

Available scripts (`package.json`):

| Script | Purpose |
|---|---|
| `npm run dev` | Development server |
| `npm run build` | Production build |
| `npm start` | Start production server |
| `npm run lint` | ESLint |

### Environment variables (names only)

Set these in `web/.env.local` (never commit the file):

| Name | Required | Purpose |
|---|---|---|
| `MONGODB_URI` | Yes | MongoDB connection for the BetterAuth adapter |
| `MONGODB_DB` | No (default `bechedaw`) | Database name |
| `BETTER_AUTH_SECRET` | Yes | BetterAuth signing secret (read by the framework) |
| `BETTER_AUTH_URL` | Yes in production | Public URL of this frontend (framework) |
| `NEXT_PUBLIC_SERVER_URL` | Yes | Backend API base URL (falls back to `http://localhost:8000`) |
| `NEXT_PUBLIC_BETTER_AUTH_URL` | No | Only if auth is deployed separately |
| `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` | For Google sign-in | OAuth credentials |

The backend must be running for API calls (see the `app/` README). Stripe
keys are backend-only and never exposed to the frontend.

## Stripe payment flow (no webhooks)

1. Buyer opens a listing, fills delivery phone/address, presses **Buy Now**
   (buyers only; the amount is taken from the database by the backend).
2. Frontend calls `POST /api/payments/create-checkout` with only the
   `listingId` + shipping address, then redirects to Stripe Checkout.
3. On return, `/payment/success` calls the backend verify endpoint, which
   retrieves the Checkout Session from Stripe and checks buyer, amount,
   currency and payment status server-side before confirming the order and
   marking the listing `sold`. Verification is idempotent and shows the
   success toast exactly once.
4. `/payment/cancel` keeps the order payable; retry reuses the same order.
   No webhook route or webhook secret is used anywhere.

## Authentication and roles

BetterAuth (Mongo adapter + JWT plugin) serves sessions from this app
(`/api/auth/[...all]`). The Express backend verifies JWTs against
BetterAuth's JWKS endpoint and loads role/seller status from MongoDB on
every request, so stale cookie-cache role claims cannot grant access.
Dashboard routing follows the DB-derived role: buyer → `/dashboard/user`,
approved seller → `/dashboard/seller`, admin → `/dashboard/admin`;
direct URL access to other sections redirects accordingly (order details
and the admin profile page are shared exceptions, backend-authorized).

## API overview (consumed by this frontend)

Base URL: `NEXT_PUBLIC_SERVER_URL`. Key endpoints: `/api/listings`
(search/filter/sort/paginate), `/api/categories`, `/api/users/me` +
wishlist, `/api/seller-applications`, `/api/orders`, `/api/payments`
(create-checkout/verify/status), `/api/reviews`, `/api/notifications`,
`/api/dashboard/*` (aggregations), `/api/ai/chat` (authenticated AI
assistant). Full backend details are in the `app/` repository README.

## Demo credentials (development seed only)

Created by the backend seed script (`cd app && npm run seed`, requires this
frontend running). Development only — never use in production:

| Role | Email | Password |
|---|---|---|
| Admin | admin@bechedaw.test | Admin123 |
| Buyer | buyer@bechedaw.test | Buyer123 |
| Approved seller | seller@bechedaw.test | Seller123 |

## Live URLs

- Live Website: https://bechedaw-client-wine.vercel.app
- Backend API: https://bechedaw-server-woad.vercel.app
