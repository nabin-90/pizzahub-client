# PizzaHub — Pizza Ordering & Delivery Platform

PizzaHub is a multi-vendor pizza ordering platform where local pizzerias (vendors) publish
menu items, admins review them, and customers browse, search, and order for delivery.
Vendors can upgrade to a **Premium** plan (Stripe subscription) for unlimited active menu
items and featured placement on the homepage.

- **Live website:** https://pizzahub-client-neon-six.vercel.app/
- **Live API:** https://pizzahub-server-gray.vercel.app/
- **Client repository:** https://github.com/nabin-90/pizzahub-client
- **Server repository:** https://github.com/nabin-90/pizzahub-server

## Features

### Customer
- Browse approved & active menu items (public) with search by name, category filter,
  location filter, price sorting (low→high / high→low) and pagination.
- Menu details with image gallery, vendor info and Premium badge
  (sign-in required before viewing/ordering).
- Place orders with delivery date, delivery address and an optional message.
- Track orders in the dashboard: pending / accepted / rejected / cancelled, with a
  visual **Order Status Timeline** showing the real recorded timestamps of each step.
- Cancel a pending order (accepted/rejected/cancelled orders cannot be cancelled).

### Vendor
- Dashboard overview: total/active menu items, pending/accepted orders, current plan.
- Add menu items with ImgBB image uploads (1–4 images); new items start as **Pending**
  until an admin approves them. Editing an item sends it back to Pending for re-review.
- Manage own items: edit, delete (blocked once the item has order history), and
  activate/deactivate availability.
- Receive customer orders and accept or reject each pending order once.
- Free plan: maximum **3 active items**. Premium plan: unlimited active items,
  featured placement, Premium vendor badge.
- Subscription page: current plan, period end, scheduled-cancellation state, upgrade
  via Stripe Checkout, and cancellation at period end.
- Recorded **order status history** on every order they process.

### Admin
- Dashboard overview: total users, vendors, customers, menu items, pending items,
  and transactions.
- **Manage Users:** list all registered users, search by name/email, filter by role.
- **Manage Menu Items:** review pending submissions — approve or reject (with optional
  rejection reason). Only approved + active items appear on the public menu.
- **Transactions:** read-only list of Stripe subscription payments with vendor
  information, plan, amount, currency, status, and date.
- **Profile Settings** (all roles): update own name and profile image.

### Design & Experience
- **Modern Artisan Pizzeria** design system: warm cream/parchment/espresso surfaces,
  tomato red and saffron accents, Fraunces display headings with Manrope body text,
  consistent cards, badges, and spacing across public pages and dashboards.
- **Dark/Light Mode** toggle in the navbar and in every dashboard (sidebar + mobile
  header). The choice persists in `localStorage` (`pizzahub-theme`); on first visit the
  OS `prefers-color-scheme` is respected. A blocking init script in the root layout
  applies the theme before first paint, so there is no theme flash or hydration
  mismatch. Dark mode remaps the same semantic design tokens, keeping the brand
  identity and accessible contrast in both themes.
- **Order Status Timeline** on customer and vendor order cards, driven by the
  server-recorded `statusHistory` (see Server README). Legacy orders without recorded
  history fall back to their stored `createdAt`/`updatedAt`/`cancelledAt` fields.
- Motion/Framer-Motion style entrance and scroll animations (`motion` package),
  loading skeletons, empty/error states with retry, and toast notifications
  (`react-hot-toast`). No browser `alert()` is used.

## Technology Stack

| Area | Technology / Package (from `package.json`) |
| --- | --- |
| Framework | Next.js 16.5.1 (App Router, Turbopack), React 19.3.1 |
| Styling | Tailwind CSS 4.3, custom design tokens in `src/app/globals.css` |
| Icons / Animation | `lucide-react` 1.90, `motion` 15 |
| Authentication | `better-auth` 1.7 with `@better-auth/mongo-adapter`, JWT plugin (`jwt()` / `jwtClient()`) |
| Database client | `mongodb` 7.10 (used by the Better Auth adapter) |
| Payments | `stripe` 23 (server-side Checkout creation only; Premium subscriptions) |
| Notifications | `react-hot-toast` 2.6 |
| Linting | ESLint 10 + `eslint-config-next` |

Customer pizza orders are **not** charged through Stripe — Stripe is used only for
Vendor Premium subscriptions. See "Stripe Testing" below.

## Getting Started

### Prerequisites
- Node.js 18+ and npm
- A MongoDB database (Atlas or local) — used by Better Auth and shared with the server
- An ImgBB API key (menu image uploads)
- A Stripe test-mode account + a recurring subscription Price (Premium upgrade)
- Optional: Google OAuth client credentials

### 1. Install
```bash
git clone https://github.com/nabin-90/pizzahub-client.git
cd pizzahub-client
npm install
```

### 2. Environment variables
Copy `.env.example` to `.env.local` and fill in your own values:
```bash
cp .env.example .env.local
```
See the **Environment Variables** table below. Never commit `.env.local`.

### 3. Run (development)
```bash
npm run dev        # http://localhost:3000
```
The Express server must also be running (see Server README) — the client talks to it
via `NEXT_PUBLIC_API_URL` (default fallback `http://localhost:8000`).

### 4. Available scripts (`package.json`)
| Script | Command | Purpose |
| --- | --- | --- |
| `npm run dev` | `next dev` | Local development server |
| `npm run build` | `next build` | Production build |
| `npm run start` | `next start` | Serve the production build |
| `npm run lint` | `eslint` | Lint the codebase |

## Environment Variables

| Variable | Purpose |
| --- | --- |
| `BETTER_AUTH_SECRET` | Secret used by Better Auth to sign sessions/JWTs (read by the library; ≥32 random chars). |
| `BETTER_AUTH_URL` | Public base URL of this app (`http://localhost:3000` locally). Used as the origin for Stripe success/cancel URLs and image-upload origin checks; must match the server's `CLIENT_URL`. |
| `MONGODB_URI` | MongoDB connection string for the Better Auth adapter. |
| `DB_NAME` | Database name (defaults to `pizzahub` in code). |
| `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` | Optional Google OAuth. Google sign-in is enabled only when both are set; Google accounts are created with the `customer` role. |
| `NEXT_PUBLIC_API_URL` | Base URL of the Express API (e.g. `http://localhost:8000`). |
| `STRIPE_SECRET_KEY` | Server-side Stripe secret key (test mode `sk_test_…` for testing). Used only in server routes. |
| `STRIPE_PRICE_ID` | ID of the recurring Premium subscription Price (`price_…`). |
| `IMGBB_API_KEY` | ImgBB API key, used server-side by `/api/upload-image`. |

> **Security:** never commit `.env` / `.env.local` files or paste real secrets into
> source code, issues, or chat. `.env.example` contains placeholders only and is the
> only env file that may be committed (real env files are git-ignored).

## Project Structure (App Router)

```
src/app/
├── page.js                 # Homepage (hero, featured items, categories, Why PizzaHub, How it works)
├── menu/page.jsx           # Browse menu: search / category / location / sort / pagination
├── menu/[id]/page.jsx      # Item details + order form (login required)
├── sign-in/  sign-up/      # Email/password + Google auth
├── success/  cancel/       # Stripe Checkout return pages (verify only, never activate)
├── (dashboard)/layout.jsx  # Role guard + sidebar navigation for all dashboards
│   └── dashboard/
│       ├── page.jsx                      # Role-based overview (stats from /dashboard/overview)
│       ├── add-menu-item/                # Vendor: create item (ImgBB upload)
│       ├── my-menu-items/                # Vendor: edit / delete / availability
│       ├── customer-orders/              # Vendor: accept / reject orders (+ timeline)
│       ├── subscription/                 # Vendor: plan, upgrade, cancel-at-period-end
│       ├── my-orders/                    # Customer: own orders, cancel, timeline
│       ├── profile-settings/             # All roles: name + image
│       ├── manage-users/                 # Admin: users list/search/role filter
│       ├── manage-menu-items/            # Admin: approve / reject submissions
│       └── transactions/                 # Admin: read-only Stripe transactions
├── api/
│   ├── auth/[...all]/route.js            # Better Auth handler
│   ├── stripe/checkout_sessions/route.js # Vendor-only Stripe Checkout (subscription mode)
│   └── upload-image/route.js             # Vendor-only ImgBB upload proxy
├── components/             # Navbar, Footer, ThemeToggle, OrderTimeline, ConditionalNavbar
└── lib/
    ├── auth.js             # Better Auth server config (Mongo adapter, roles, hooks)
    ├── auth-client.js      # Browser auth client (+ JWT plugin)
    ├── getTokenFromClient.js  # Fetches a Better Auth JWT for API calls
    ├── server.js           # Server-side session helper
    ├── stripe.js           # Server-only Stripe instance
    └── orderTimeline.js    # Pure timeline derivation (recorded history + legacy fallback)
```

## Authentication & Authorization

- **Better Auth** (`src/app/lib/auth.js`) with the MongoDB adapter; users live in the
  `users` collection. Email/password requires ≥6 characters with at least one uppercase
  and one lowercase letter (enforced client-side and by a server hook).
- Registration offers only **Customer** or **Vendor** (`role` is restricted to those
  values in the schema) — admins cannot self-register. See "Admin Account Provisioning"
  in the Server README.
- `subscriptionPlan` / `subscriptionExpiresAt` / `isBlocked` / `businessName` are
  `input: false` additional fields: users can never set them through the client API.
  A `before` hook on `/update-user` additionally rejects any attempt to change `role`,
  `subscriptionPlan`, or `subscriptionExpiresAt`.
- Sessions persist via a 7-day JWT cookie cache; sign-in uses `rememberMe`.
- **Route protection:** `(dashboard)/layout.jsx` redirects unauthenticated users to
  `/sign-in` and restricts each dashboard sub-route to its owning role (customer →
  My Orders; vendor → menu/orders/subscription; admin → manage-users/menu/transactions;
  profile-settings → all roles). The real security boundary is server-side: every
  Express API verifies the JWT and the role from the database (see Server README).
- **Post-login redirects:** sign-in returns to a safe same-origin `callbackURL` when
  present (e.g. the menu item an anonymous user tried to open), otherwise `/dashboard`.
- **API tokens:** protected pages call `authClient.token()` (`getTokenFromClient.js`)
  and send `Authorization: Bearer <jwt>` to the Express API. Tokens are kept in memory
  only — never in `localStorage`.

## Profile Settings

`/dashboard/profile-settings` lets any signed-in user update their **name** and
**profile image URL** via `authClient.updateUser({ name, image })` (empty image clears
the avatar). Email, role, and subscription are shown read-only; vendors manage their
plan from the Subscription page. Navbar, dashboard sidebar, and subscription page all
link here.

## Dark / Light Mode

- `ThemeToggle` (Sun/Moon, `aria-pressed`) sits in the public navbar (desktop + mobile)
  and in the dashboard sidebar and mobile header.
- Persistence: `localStorage` key `pizzahub-theme` (`"light"` | `"dark"`). With no stored
  preference, the system theme is used on first visit.
- No flash/mismatch: a small blocking script in the root layout `<head>`
  (`src/app/layout.js`) applies the `dark` class before paint; the toggle reads state
  with `useSyncExternalStore` (server snapshot = light) so React hydration always matches.
- Implementation: Tailwind v4 `@custom-variant dark` plus dark values for the semantic
  design tokens under `.dark` in `globals.css`, so all existing pages theme consistently.

## Order Status Timeline

`OrderTimeline` renders the recorded `statusHistory` (`pending → accepted | rejected |
cancelled`, each with its real timestamp) on both the customer **My Orders** cards and
the vendor **Customer Orders** cards. The server appends history atomically when an
order is placed, accepted/rejected by the vendor, or cancelled by the customer.
Orders created before history tracking derive their timeline from stored fields only
(`createdAt`, `updatedAt`, `cancelledAt`) — timestamps are never invented; a missing
time displays as "Time not recorded".

## Stripe Subscription Workflow (Premium)

1. A vendor clicks **Upgrade to Premium** (`/dashboard/subscription`), which POSTs to the
   client route `/api/stripe/checkout_sessions`.
2. That server route verifies the Better Auth session, requires role `vendor`, blocks
   duplicate active Premium subscriptions (409), and creates a Stripe Checkout Session
   in **subscription mode** using `STRIPE_PRICE_ID`, with `client_reference_id = user.id`
   and metadata (`userId`, `role: "vendor"`, `plan: "premium"`) on both the session and
   the subscription. Success/cancel URLs return to `/success` / `/cancel`.
3. `/success` only **verifies** the completed Checkout Session belongs to the vendor —
   it never activates Premium itself.
4. Premium is activated exclusively by the Express server's Stripe webhook after a
   verified `invoice.paid` event (see Server README: "Stripe Webhooks & Premium Activation").
5. Cancellation is scheduled at period end (`cancel_at_period_end`) from the Subscription
   page; Premium stays active until the paid period ends, then the vendor is downgraded
   to Free by the subscription lifecycle webhook handling.
6. **Customer pizza orders never use Stripe** — they are plain orders reviewed by vendors.

### Stripe Testing (Test Mode only)
- Use Stripe **test mode** keys (`sk_test_…`, `price_…` test Price) for all local testing.
- Test card: `4242 4242 4242 4242`, any future expiry date, any 3-digit CVC.
- The webhook must be configured and verified for Premium to activate — locally, forward
  events to the Express server (e.g. Stripe CLI:
  `stripe listen --forward-to localhost:8000/stripe/webhook`) and put the resulting
  `whsec_…` signing secret in the **server's** `.env` as `STRIPE_WEBHOOK_SECRET`.
- Official reference: https://docs.stripe.com/testing

## Production Deployment

- Live site: https://pizzahub-client-neon-six.vercel.app/
- Deploy this repo (Next.js) to Vercel and the server repo (`pizzahub-server`) separately.
- Production env: set `BETTER_AUTH_URL` to the deployed client origin and
  `NEXT_PUBLIC_API_URL` to the deployed server origin; on the server set `CLIENT_URL` to
  the same client origin (used for CORS and JWT issuer/JWKS verification).
- Register the production Google OAuth redirect URI
  (`<BETTER_AUTH_URL>/api/auth/callback/google`) and the production Stripe webhook
  endpoint (`<server origin>/stripe/webhook`) in their dashboards.
- Build/serve with `npm run build` + `npm run start`.

## Admin Account Provisioning

Public registration only allows `customer`/`vendor`. To create an admin, register a
normal account, then set that user's `role` to `"admin"` directly in MongoDB
(`users` collection) — there is no admin sign-up form and no default admin credential.
Never document or commit real passwords/secrets.

## Security Notes

- Real `.env` files are git-ignored — never commit them or any secret values.
- Stripe secret key, ImgBB key, and the Better Auth secret are used only in server code.
- Blocked users (`isBlocked`) are rejected by the API (403), the dashboard, and image
  uploads. User blocking is an optional feature; this build enforces blocks but the
  admin block/unblock toggle is not part of the required scope.
