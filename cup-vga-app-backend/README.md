# Cup Backend

RESTful backend API for the **Cup** project — a restaurant discovery & offers
platform. **Vendors** register and manage their restaurant and its offers,
**customers** browse restaurants, view offers and save favorites, and an
**admin dashboard** (in progress) oversees the platform.

Built with **NestJS 11** and **MongoDB (Mongoose)**, with JWT auth, OTP flows,
i18n (English/Arabic), rate limiting, Swagger docs and a consistent,
projection-based API surface.

---

## 📚 Documentation

| Doc | What's inside |
| --- | --- |
| [**INSTRUCTIONS.md**](./INSTRUCTIONS.md) | How to clone, install, configure `.env`, set up MongoDB and run the project locally. **Start here.** |
| [**ARCHITECTURE.md**](./ARCHITECTURE.md) | System design — modules, request lifecycle, data model & diagrams, auth, conventions, and how to add a new module. |

---

## 🚀 Quick start

> Full details (prerequisites, secrets, MongoDB options, troubleshooting) are in
> [INSTRUCTIONS.md](./INSTRUCTIONS.md).

```bash
# 1. install dependencies (pnpm)
pnpm install

# 2. create your env file and fill in secrets
cp .env.example .env

# 3. run (watch mode)
pnpm start:dev
```

- **API base URL:** `http://localhost:<PORT>/api/v1`
- **Swagger docs:** `http://localhost:<PORT>/docs`

**Requirements:** Node.js 20+, pnpm 10+, MongoDB 6+ (local or Atlas).

---

## 🧱 Tech stack

NestJS 11 · MongoDB / Mongoose · JWT (`passport-jwt`) · `otplib` · `bcrypt` ·
`class-validator` · `nestjs-i18n` (en/ar) · `@nestjs/throttler` · `@nestjs/event-emitter` ·
Winston logging · Swagger / OpenAPI · `helmet` + CORS.

---

## ✅ Implemented modules & APIs

All routes are prefixed with `/api/v1`. Everything is authenticated by default
(Bearer access token) unless explicitly marked public.

### Auth — `/auth`
`POST /signup` · `POST /signin` · `POST /verify-otp` · `POST /resend-otp` ·
`POST /forgot-password` · `POST /set-password` · `POST /reset-password` ·
`POST /refresh` · `POST /logout`
> JWT access/refresh/verification tokens, OTP-based signup & password reset.

### Users — `/users`
`GET /me` · `PATCH /me` · `GET /me/settings` · `PATCH /me/settings`
> Current user profile and notification settings.

### Categories — `/categories`
`POST /` · `GET /` (paginated) · `GET /:id` · `PATCH /:id` · `DELETE /:id`
> Restaurant categories.

### Restaurants (vendor, owner-scoped) — `/restaurants`
`POST /` · `GET /` (mine) · `PATCH /` · `PATCH /status` (toggle) · `DELETE /`
> A vendor's own restaurant (one per account).

### Restaurants (public browse) — `/restaurants`
`GET /list` (search + category filter + pagination) · `GET /:id` (details + active offers)
> Customer-facing; only live (approved + active) restaurants, customer-safe fields.

### Offers — `/offers`
`POST /` · `GET /` (mine, filter by status) · `GET /:id` · `PATCH /:id` ·
`PATCH /:id/status` (toggle) · `DELETE /:id`
> A vendor's offers, scoped to their restaurant.

### Favorites — `/favorites`
`POST /` · `GET /` (paginated, populated restaurants) · `DELETE /:restaurantId`
> A user's favorited restaurants.

> **Cross-cutting:** when a restaurant is deleted, its offers and favorites are
> cleaned up automatically via the `restaurant.deleted` domain event (see
> [ARCHITECTURE.md §11](./ARCHITECTURE.md#11-domain-events)).

---

## 🗺️ Roadmap — remaining work

Tracked from `notes.txt`. Legend: ⬜ not started · 🚧 partial.

### A. Mobile app — remaining APIs

| Item | Status | Notes |
| --- | --- | --- |
| **Trending** API | ⬜ | Endpoint to surface trending restaurants/offers (ranking criteria TBD — e.g. by favorites, recent offers, views). |
| **Map & Location** APIs | ⬜ | Geo support for restaurants — store coordinates, "nearby" search (geospatial `2dsphere` index + `$near` queries). Currently `location` is a plain string/URL. |
| **FCM push notifications** | ⬜ | Firebase Cloud Messaging integration — device token storage and send pipeline (`notificationsEnabled` flag already exists on the user). |
| **AWS S3 integration** | 🚧 | File/image uploads. Right now image fields (offers, restaurant logos, KYC docs) accept **plain string URLs as placeholders**; needs an S3 upload service + signed URLs to replace them. |
| **OTP delivery (Phone/Email)** | 🚧 | OTP generation & verification flow is implemented; the actual **delivery provider** (SMS gateway / email service) integration is pending — OTPs are not yet sent over a real channel. |

### B. Admin dashboard — APIs

| Item | Status | Notes |
| --- | --- | --- |
| **Auth** (login, logout) | ⬜ | Admin authentication. Likely an admin role/guard on top of the existing JWT auth (no role system exists yet). |
| **Users list** | ⬜ | Pagination + **active/inactive status toggle** + search + filter. (Requires an admin-only listing of users; user status field may need adding.) |
| **Restaurants list** | ⬜ | Pagination + **accept/reject toggle** (`isApproved`) + search + filter. The `isApproved` flag already exists on restaurants — admin needs endpoints to approve/reject. |
| **Banners** | ⬜ | CRUD: create, get all, get one, update, delete. **Max 3 banners** enforced. New module. |
| **Categories** (CRUD) | 🚧 | Base category CRUD **already exists** under `/categories`; admin dashboard will consume/extend it (e.g. behind an admin guard). |
| **Contact** | ⬜ | Send email to users (depends on the email provider from OTP delivery work). |
| **Settings** | ⬜ | Change language + update profile (name, profile picture). Overlaps with existing `/users/me` — may be reused/extended for admins. |

> **Notable shared dependencies:** an **email/SMS provider** unblocks both OTP
> delivery and admin Contact; an **S3 service** unblocks every image/file field;
> an **admin role/guard** unblocks the entire admin dashboard.

---

## 🛠️ Useful scripts

| Command | Description |
| --- | --- |
| `pnpm start:dev` | Run in watch mode. |
| `pnpm build` / `pnpm start:prod` | Compile and run the production build. |
| `pnpm lint` | ESLint (`--fix`). |
| `pnpm format` | Prettier. |
| `pnpm test` / `pnpm test:e2e` / `pnpm test:cov` | Tests. |

---

## 📂 Project structure

A bird's-eye view (full breakdown in [ARCHITECTURE.md](./ARCHITECTURE.md#4-project-structure)):

```
src/
├── main.ts              # bootstrap (helmet, CORS, versioning, Swagger)
├── app.module.ts        # root module + global pipeline
├── modules/             # feature modules: auth, user, category,
│                        #   restaurant, offer, favorite, catalog, database
└── shared/              # filters, guards, pipes, i18n, logger, helpers, providers
```
