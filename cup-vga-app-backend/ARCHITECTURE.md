# Cup Backend — Architecture

> Backend RESTful API for the **Cup** project — a customer/vendor mobile API
> (restaurants, offers, favorites) **and** an admin dashboard API.
> Built with **NestJS 11 + MongoDB (Mongoose)**.
>
> This document is the single entry point for understanding how the codebase is
> structured and why. If you are new to the project, read it top to bottom once —
> it should save you from reverse‑engineering conventions out of the code.
>
> _Last updated: 2026-06-01._

> **Two audiences, one app.** The same Nest app serves (1) **customer/vendor**
> clients authenticated with user JWTs, and (2) the **admin dashboard**
> authenticated with a *separate* admin entity + admin JWTs. Admin routes live
> under `/admin/*` and are guarded independently — see [§5](#5-module-catalog)
> and [§8](#8-authentication--authorization).

---

## Table of contents

1. [Tech stack](#1-tech-stack)
2. [High-level architecture](#2-high-level-architecture)
3. [Request lifecycle](#3-request-lifecycle)
4. [Project structure](#4-project-structure)
5. [Module catalog](#5-module-catalog)
6. [Module dependency graph](#6-module-dependency-graph)
7. [Data model](#7-data-model)
8. [Authentication & authorization](#8-authentication--authorization)
9. [Cross-cutting concerns](#9-cross-cutting-concerns)
10. [Conventions](#10-conventions)
11. [Domain events](#11-domain-events)
12. [Environment variables](#12-environment-variables)
13. [Local development](#13-local-development)
14. [How to add a new module](#14-how-to-add-a-new-module)

---

## 1. Tech stack

| Concern | Choice |
| --- | --- |
| Runtime | Node.js + TypeScript |
| Framework | [NestJS 11](https://nestjs.com/) (Express platform) |
| Database | MongoDB via [Mongoose](https://mongoosejs.com/) (`@nestjs/mongoose`) |
| Auth | JWT (`@nestjs/jwt` + `passport-jwt`), OTP (`otplib`), `bcrypt` |
| Validation | `class-validator` + `class-transformer` (i18n-aware) |
| i18n | `nestjs-i18n` (English + Arabic) |
| API docs | `@nestjs/swagger` (OpenAPI) at `/docs` |
| Rate limiting | `@nestjs/throttler` |
| Logging | `winston` + `nest-winston` + daily-rotate-file |
| Request context | `nestjs-cls` (request id propagation) |
| Events | `@nestjs/event-emitter` (in-process domain events) |
| Security | `helmet`, CORS, basic-auth gate for Swagger |
| Config | `@nestjs/config` + `joi` schema validation |

Everything is **in-process** today: a single Nest application, one MongoDB
connection, an in-memory event bus. There is no message broker, cache, or
external queue yet — those are intentional future extension points, not gaps to
work around.

---

## 2. High-level architecture

```mermaid
flowchart TB
    Client[["Client apps<br/>(web / mobile)"]]

    subgraph Nest [Nest application api-v1]
        direction TB
        MW["Global middleware & pipeline<br/>helmet, CORS, CLS, Throttler, AccessTokenGuard, I18nValidationPipe, AllExceptionsFilter"]
        subgraph Features [Customer / vendor modules]
            Auth[Auth]
            User[User]
            Category[Category]
            Restaurant[Restaurant]
            Offer[Offer]
            Favorite[Favorite]
            Catalog[Catalog]
        end
        subgraph AdminArea [Admin dashboard modules]
            AdminAuth[Admin Auth]
            AdminUsers[Admin Users]
            AdminRestaurants[Admin Restaurants]
            AdminBanners[Admin Banners]
            AdminContact[Admin Contact]
            AdminOverview[Admin Overview]
        end
        Shared["Shared & infrastructure<br/>Database, Logger, Shared providers, i18n"]
    end

    Mongo[("MongoDB")]

    Client -->|HTTPS JSON| MW
    MW --> Features
    MW --> AdminArea
    Features --> Shared
    AdminArea --> Shared
    Shared --> Mongo
```

- **One global pipeline** handles security, auth, validation, i18n and error
  shaping so individual controllers stay thin.
- **Feature modules** own a single domain each (see [Module catalog](#5-module-catalog)).
- **Admin modules** sit *above* the feature modules — they compose and manage
  them through their exported services, behind a separate admin guard.
- **Shared / infrastructure modules** provide the database connection, logging,
  reusable providers and translations.

---

## 3. Request lifecycle

Order of execution for an inbound HTTP request:

```mermaid
sequenceDiagram
    participant C as Client
    participant H as helmet / CORS
    participant CLS as CLS middleware
    participant G1 as ThrottlerGuard
    participant G2 as AccessTokenGuard
    participant P as I18nValidationPipe
    participant Ctl as Controller
    participant Svc as Service
    participant DB as MongoDB
    participant F as AllExceptionsFilter

    C->>H: HTTP request
    H->>CLS: assign requestId (x-request-id or uuid)
    CLS->>G1: rate-limit check (ttl/limit)
    G1->>G2: JWT access check (unless @Public)
    G2->>P: validate & transform DTO (whitelist, forbid extra)
    P->>Ctl: typed DTO + @CurrentUser
    Ctl->>Svc: delegate
    Svc->>DB: query / mutate (Mongoose)
    DB-->>Svc: documents
    Svc-->>Ctl: PublicXxx projection
    Ctl-->>C: 2xx JSON
    Note over F: Any thrown error is caught here and<br/>shaped into the standard error envelope
```

Key points:

- **`@Public()`** (`src/modules/auth/decorators/public.decorator.ts`) opts a route
  out of the global `AccessTokenGuard`. Everything is authenticated by default.
- **Validation is strict**: `whitelist: true` strips unknown fields,
  `forbidNonWhitelisted: true` rejects them, `transform: true` instantiates DTO
  classes. Implicit type conversion is **off** — DTOs use `@Type()` explicitly.
- **All errors** (HTTP, validation, Mongoose, duplicate-key, unknown) funnel
  through `AllExceptionsFilter` into one envelope (see [§9](#9-cross-cutting-concerns)).

---

## 4. Project structure

```
src/
├── main.ts                 # bootstrap: helmet, CORS, versioning, Swagger, Winston
├── app.module.ts           # root module: config, global pipeline, feature wiring
│
├── modules/                # feature + infrastructure modules
│   ├── database/           # Mongo connection + AbstractDocument base schema
│   ├── auth/               # signup/signin, OTP, JWT (access/refresh/verification)
│   ├── user/               # profile + notification settings + isActive flag
│   ├── category/           # categories (reads: user-or-admin, writes: admin)
│   ├── restaurant/         # vendor's own restaurant (owner-scoped) + public/admin helpers
│   ├── offer/              # restaurant offers (owner-scoped) + summaries
│   ├── favorite/           # user ↔ restaurant favorites (join)
│   ├── catalog/            # public read composition (browse + details with offers)
│   └── admin/              # admin dashboard area (separate Admin entity + guard)
│       ├── common/         # AdminAccessTokenGuard, @AdminAuth, @CurrentAdmin
│       ├── auth/           # Admin entity, login/logout/refresh, settings, strategies
│       ├── users/          # manage app users (list, enable/disable)
│       ├── restaurants/    # approval workflow (list, detail, approve/reject)
│       ├── banners/        # banners CRUD (max 3 active)
│       ├── contact/        # email campaigns + history
│       └── overview/       # dashboard stats aggregation
│
└── shared/                 # cross-cutting, non-domain code
    ├── constants/          # regex, app constants, validation message keys
    ├── decorators/         # custom validators (is-email-or-phone, password-matches)
    ├── dto/                # PaginationDto
    ├── enums/              # Sort, ...
    ├── filters/            # AllExceptionsFilter
    ├── guards/             # I18nThrottlerGuard, UserOrAdminAccessGuard
    ├── helpers/            # pagination helpers, escapeRegex
    ├── i18n/               # en/ + ar/ translation JSON + generated types
    ├── logger/             # Winston config + module
    ├── providers/          # BcryptService, OtpService (global)
    └── types/              # shared interfaces (IPaginationMeta, ...)
```

> The **`admin/`** module is an *area* — a parent module aggregating six admin
> sub-modules. Each sub-module imports the base feature module(s) it manages and
> reuses their exported services, so admin logic never duplicates domain logic.

### Anatomy of a feature module

Every domain module follows the **same internal layout** (this is the contract —
match it when adding modules):

```
modules/<feature>/
├── <feature>.module.ts        # wiring (imports, controller, service, exports)
├── <feature>.controller.ts    # HTTP layer — thin, delegates to the service
├── <feature>.service.ts       # business logic + persistence + toPublic() mapping
├── models/                     # Mongoose @Schema classes (<name>.schema.ts)
├── dto/                        # request DTOs (create / update / filter) + index.ts
├── interfaces/                # PublicXxx response shapes + index.ts
├── enums/                      # domain enums + index.ts
├── constants/                 # <feature>-messages.constant.ts (i18n keys) + index.ts
└── events/                     # domain event names + payloads (where applicable)
```

Folders with multiple files always expose a **barrel `index.ts`** so imports stay
flat: `import { CreateOfferDto, FilterOfferDto } from './dto';`.

---

## 5. Module catalog

| Module | Path prefix | Responsibility | Notable endpoints |
| --- | --- | --- | --- |
| **Auth** | `/auth` | Account creation, OTP verification, password set/reset, JWT issuance & rotation | `POST /signup`, `/signin`, `/verify-otp`, `/resend-otp`, `/forgot-password`, `/set-password`, `/reset-password`, `/refresh`, `/logout` |
| **User** | `/users` | Current user's profile & notification settings | `GET/PATCH /me`, `GET/PATCH /me/settings` |
| **Category** | `/categories` | Categories — reads open to any user **or** admin, writes admin-only | `GET` (paginated, search), `GET/:id`; admin: `POST`, `PATCH/:id`, `DELETE/:id` |
| **Restaurant** | `/restaurants` | A vendor's **own** restaurant (one per user, owner-scoped) | `POST`, `GET` (mine), `PATCH`, `PATCH /status`, `DELETE` |
| **Offer** | `/offers` | A vendor's offers, scoped to their restaurant | `POST`, `GET` (mine, filter by status), `GET/:id`, `PATCH/:id`, `PATCH /:id/status`, `DELETE/:id` |
| **Favorite** | `/favorites` | A user's favorited restaurants (join) | `POST`, `GET` (paginated, populated), `DELETE/:restaurantId` |
| **Catalog** | `/restaurants` | **Public** read composition for all users | `GET /list` (search + category + pagination), `GET/:id` (details + active offers) |

### Owner-scoped vs public

The Restaurant domain is exposed through **two controllers** that share the
`/restaurants` prefix but serve different audiences:

- **`RestaurantController`** (in `restaurant` module) — the **vendor's own**
  restaurant. Identified by `@CurrentUser()`, never by id. Returns the **full**
  `PublicRestaurant` shape (includes the owner's KYC/legal fields — it's their
  own data).
- **`CatalogController`** (in `catalog` module) — the **customer-facing** browse
  and details endpoints. Returns the **customer-safe** `PublicRestaurantSummary`
  shape, which **omits KYC/legal documents, `ownerId`, and approval flags**, and
  only ever shows **live** (`isApproved: true` + `status: active`) restaurants.

> Two controllers can safely share a path prefix. Route precedence is preserved
> because `GET /restaurants/list` is declared before `GET /restaurants/:id`, and
> the vendor's `GET /restaurants` is the exact index path.

### Admin dashboard (`/admin/*`)

A separate area for the admin web dashboard. Every route requires an **admin**
JWT (the `@AdminAuth()` guard — a different principal from customer/vendor users).
All list endpoints use the same `{ data, meta }` pagination envelope as the rest
of the API.

| Sub-module | Path prefix | Endpoints |
| --- | --- | --- |
| **Admin Auth** | `/admin/auth` | `POST /login` (email+password, `rememberMe`), `POST /refresh`, `POST /logout`, `GET /me` |
| **Admin Settings** | `/admin/settings` | `PATCH /profile`, `PATCH /password`, `PATCH /language` |
| **Admin Users** | `/admin/users` | `GET /` (paginate, search, `status` + `verified` filters), `PATCH /:id/status` (enable/disable; toggle or explicit `{ isActive }`) |
| **Admin Restaurants** | `/admin/restaurants` | `GET /` (paginate, search, `approvalStatus`/`status`/`categoryId` filters), `GET /:id` (full detail incl. KYC docs + offers), `PATCH /:id/approval` (approve / reject + `rejectionReason`) |
| **Admin Banners** | `/admin/banners` | `GET /` (array), `GET /:id`, `POST /`, `PATCH /:id`, `DELETE /:id` — **max 3 active** (`409` when exceeded) |
| **Admin Contact** | `/admin/contact` | `POST /` (send campaign to `all` or `selected` users → `{ queued }`), `GET /` (campaign history) |
| **Admin Overview** | `/admin/overview` | `GET /` — stat cards (with month-over-month deltas), recent signups, restaurants awaiting approval, 7-day signup chart |

Key design points:

- **Separate Admin entity.** Admins are *not* app users — see [§7](#7-data-model)
  and [§8](#8-authentication--authorization). A default admin is **env-seeded** on
  boot (`ADMIN_SEED_*`).
- **Admins see privileged data.** Unlike the customer catalog, admin restaurant
  detail returns the **full** record including KYC/legal documents — admins are
  trusted reviewers.
- **Approval workflow.** Restaurants carry `approvalStatus`
  (`pending`/`approved`/`rejected`) + `rejectionReason`; approving keeps the
  legacy `isApproved` boolean (used by the public catalog) in sync.
- **No cross-module cycles.** Admin sub-modules import base modules and reuse
  their exported services (e.g. Admin Restaurants composes `RestaurantService` +
  `OfferService` + `CategoryService`); base modules never import admin.
- **Pending integrations.** Image fields are URL strings (S3 not yet wired);
  `POST /admin/contact` records the campaign + recipient count but does not send
  mail until a provider is integrated.

---

## 6. Module dependency graph

```mermaid
flowchart TD
    Auth --> User
    Restaurant --> Category
    Offer --> Restaurant
    Favorite --> Restaurant
    Catalog --> Restaurant
    Catalog --> Offer

    AdminUsers[Admin Users] --> User
    AdminRestaurants[Admin Restaurants] --> Restaurant
    AdminRestaurants --> Offer
    AdminRestaurants --> Category
    AdminContact[Admin Contact] --> User
    AdminOverview[Admin Overview] --> AdminUsers
    AdminOverview --> AdminRestaurants
    AdminOverview --> AdminBanners[Admin Banners]

    Restaurant -.->|emits| Bus["restaurant.deleted (event bus)"]
    Bus -.->|listens| Offer
    Bus -.->|listens| Favorite
```

The compile-time dependency graph is a **DAG** (no cycles). This is enforced by
one rule:

> **Base feature modules sit at the bottom. Nothing they depend on may depend
> back on them.** Admin, Catalog, Offer and Favorite depend on Restaurant;
> Restaurant depends on none of them. Admin Overview sits at the very top,
> reusing the other admin sub-modules.

Three patterns keep it acyclic even though features genuinely reference each other:

1. **Composition lives in a higher module.** The restaurant *details* response
   needs both restaurant data **and** offers. Putting that in `RestaurantService`
   would create a `Restaurant ↔ Offer` cycle. Instead, the **`Catalog` module**
   (and likewise each **admin** sub-module) sits *above* the base modules,
   imports them, and composes their exported services. Base modules never import
   upward.

2. **Cleanup is event-driven.** When a restaurant is deleted it must cascade to
   offers and favorites. Rather than `RestaurantService` importing those services
   (a cycle), it **emits `restaurant.deleted`**; `OfferService` and
   `FavoriteService` listen. See [§11](#11-domain-events).

3. **Guards reference strategies by name, not by import.** Category writes use
   `@AdminAuth()` and reads use `UserOrAdminAccessGuard` — but the `category`
   module never imports the `admin` module. The guards extend Passport
   `AuthGuard('jwt-admin-access')` (a string); the admin strategy is registered
   globally once by `AdminAuthModule`, so any controller can require it without a
   module-level dependency.

---

## 7. Data model

All documents extend `AbstractDocument` (`_id`, `createdAt`, `updatedAt`) and use
`{ timestamps: true, versionKey: false }`.

```mermaid
erDiagram
    USER ||--o| RESTAURANT : "owns (1:1)"
    CATEGORY ||--o{ RESTAURANT : "classifies (1:N)"
    RESTAURANT ||--o{ OFFER : "has (1:N)"
    USER ||--o{ FAVORITE : "creates"
    RESTAURANT ||--o{ FAVORITE : "is favorited in"

    CONTACT_CAMPAIGN }o--o{ USER : "targets (selected)"

    USER {
        ObjectId _id
        string fullName
        string email "unique, sparse"
        string phoneNo
        string countryCode
        string password "select:false, bcrypt"
        bool isVerified
        bool isActive "admin enable/disable"
        bool notificationsEnabled
        string refreshTokenHash "select:false"
    }
    CATEGORY {
        ObjectId _id
        string title "unique"
        string logoUrl
    }
    RESTAURANT {
        ObjectId _id
        ObjectId ownerId "unique -> User"
        ObjectId categoryId "-> Category"
        string storeName
        string storeDescription
        array operatingHours
        string civilId "KYC"
        string commercialLicense "KYC"
        bool isApproved "synced with approvalStatus"
        string approvalStatus "pending|approved|rejected"
        string rejectionReason "when rejected"
        string status "active|inactive"
    }
    OFFER {
        ObjectId _id
        ObjectId restaurantId "-> Restaurant"
        string title
        bool isFree
        number discount "0-100, null if free"
        date startDate
        date endDate
        object happyHour "startTime/endTime HH:mm"
        string status "active|inactive"
    }
    FAVORITE {
        ObjectId _id
        ObjectId userId "-> User"
        ObjectId restaurantId "-> Restaurant"
    }
    ADMIN {
        ObjectId _id
        string fullName
        string email "unique"
        string password "select:false, bcrypt"
        string language "en|ar"
        string role "admin"
        string refreshTokenHash "select:false"
    }
    BANNER {
        ObjectId _id
        string title
        string imageUrl
        string targetUrl
        bool isActive "max 3 active"
    }
    CONTACT_CAMPAIGN {
        ObjectId _id
        string subject
        string body
        string audience "all|selected"
        array userIds "when selected"
        number recipientCount
    }
```

### Relationships

| Relationship | Cardinality | Implemented by |
| --- | --- | --- |
| User → Restaurant | 1 : 1 | `Restaurant.ownerId` (`unique`) |
| Category → Restaurant | 1 : N | `Restaurant.categoryId` |
| Restaurant → Offer | 1 : N | `Offer.restaurantId` |
| User ↔ Restaurant (favorites) | N : N | `Favorite { userId, restaurantId }` join, compound-unique |
| Campaign ↔ User (selected) | N : N | `ContactCampaign.userIds[]` (denormalized snapshot) |

`Admin` and `Banner` are standalone collections (no foreign keys).

### Indexes

| Collection | Index | Purpose |
| --- | --- | --- |
| `users` | `email` unique sparse | unique email when present |
| `users` | `(phoneNo, countryCode)` unique partial | unique phone pair when present |
| `users` | `isActive`, `createdAt` | admin filter + newest-first sort / range counts |
| `categories` | `title` unique | no duplicate categories |
| `restaurants` | `ownerId` unique | one restaurant per vendor |
| `restaurants` | `(status, isApproved, categoryId)` | public browse / category filter |
| `restaurants` | `approvalStatus`, `createdAt` | admin approval filter + sort / range counts |
| `offers` | `restaurantId` | list & cascade by restaurant |
| `favorites` | `userId`, `restaurantId` | lookups both directions |
| `favorites` | `(userId, restaurantId)` unique | prevent duplicate favorites |
| `admins` | `email` unique | one account per admin email |
| `banners` | `isActive` | enforce the max-3-active rule |

> **Sensitive fields** (`password`, `refreshTokenHash` on both User and Admin)
> use `select: false` and are never returned. The customer-facing restaurant
> projection additionally hides KYC/legal documents — see
> [§5](#owner-scoped-vs-public).

---

## 8. Authentication & authorization

There are **two independent principals** — app **users** (customers/vendors) and
dashboard **admins** — each a separate entity with its own JWT strategies,
secrets and guard. A user token is never valid on an admin route and vice versa.

### Token types

Five JWT flavours, each with its own Passport strategy and secret/TTL:

| Token | Strategy name | Principal | Used for | Source |
| --- | --- | --- | --- | --- |
| **Access** | `jwt-access` | User | Normal API calls | `Authorization: Bearer` |
| **Refresh** | `jwt-refresh` | User | Rotating access tokens (`POST /auth/refresh`) | request body |
| **Verification** | `jwt-verification` | User | Short-lived token after OTP verify, to set/reset password | `Authorization: Bearer` |
| **Admin access** | `jwt-admin-access` | Admin | Admin API calls (`/admin/*`) | `Authorization: Bearer` |
| **Admin refresh** | `jwt-admin-refresh` | Admin | Rotating admin tokens (`POST /admin/auth/refresh`) | request body |

- The **`AccessTokenGuard` is registered globally** (`APP_GUARD`), so every route
  is protected unless marked `@Public()`.
- The authenticated `UserDocument` is attached to the request and read via the
  **`@CurrentUser()`** param decorator (admins use **`@CurrentAdmin()`**).
- The **refresh token is stored hashed** (`refreshTokenHash`, `select:false`) on
  the user/admin and rotated on each refresh (compared with `timingSafeEqual`);
  `logout` clears it.
- Passwords are **bcrypt-hashed** (`BcryptService`); OTPs are generated/verified
  by `OtpService` (`otplib`).
- **Disabled users are locked out everywhere.** `isActive: false` is rejected at
  sign-in **and** in the access/refresh strategies, so an existing token can
  neither be used nor refreshed.

### Admin authentication

Admin routes bypass the global user guard (`@Public()`) and apply the
**`@AdminAuth()`** decorator (= `AdminAccessTokenGuard` + Swagger bearer). The
guard validates the `jwt-admin-access` strategy and loads the `AdminDocument`.

- **Separate entity & secrets** (`JWT_ADMIN_*`) — admins are not app users and
  share no token surface with them.
- **Remember-me.** `POST /admin/auth/login` accepts `rememberMe`; it selects the
  refresh-token TTL (`JWT_ADMIN_REFRESH_TTL` vs `…_REMEMBER`) and the choice is
  carried in the refresh token so rotation preserves it.
- **Seeded admin.** On boot, if `ADMIN_SEED_EMAIL` + `ADMIN_SEED_PASSWORD` are set
  and no matching admin exists, a default admin is created (admins don't
  self-register).
- **Shared reads.** Endpoints both audiences read (categories) use
  `UserOrAdminAccessGuard` = `AuthGuard(['jwt-access', 'jwt-admin-access'])`.

### Signup / verification flow

```mermaid
sequenceDiagram
    participant U as User
    participant API as Auth API
    U->>API: POST /auth/signup (email/phone + name)
    API-->>U: account created, OTP sent
    U->>API: POST /auth/verify-otp (otp, purpose=signup)
    API-->>U: verificationToken (JWT, purpose-bound)
    U->>API: POST /auth/set-password (Bearer verificationToken)
    API-->>U: accessToken + refreshToken
```

Forgot-password mirrors this with `purpose=reset` and `POST /auth/reset-password`.
Per-route `@Throttle()` limits make brute-forcing OTP/credentials expensive.

> **Authorization model.** There are no per-user roles within the app — user
> authorization is **ownership-based**: services scope every query by
> `@CurrentUser()` (a vendor can only touch their own restaurant/offers; a user
> only their own favorites). Privileged access is a **separate admin principal**,
> not a role flag — admin power comes from holding an admin token, enforced by
> `@AdminAuth()` on `/admin/*` (and on category writes).

---

## 9. Cross-cutting concerns

### Standard error envelope

Every error response — validation, business, Mongoose, or unexpected — is shaped
by `AllExceptionsFilter` into:

```jsonc
{
  "statusCode": 400,
  "message": "store name must be at least 2 characters.", // string OR string[]
  "error": "ValidationError",
  "path": "/api/v1/restaurants",
  "timestamp": "2026-05-31T12:34:56.000Z",
  "requestId": "f1e2d3c4-..."          // correlates with logs (CLS)
}
```

It normalizes: `I18nValidationException` (→ flattened message array), `HttpException`,
Mongo duplicate-key (`11000` → 409), `Mongoose ValidationError`/`CastError`, and
unknown errors (→ 500). 5xx are logged at `error`, 4xx at `warn`.

### Pagination

List endpoints accept `PaginationDto` (`page` default 1, `limit` default 10) and
return `{ data, meta }`, where `meta` is `IPaginationMeta`
(`totalItems, itemCount, itemsPerPage, totalPages, currentPage`). Build queries
with the helpers in `shared/helpers/pagination.helper.ts`:

```ts
const query = this.model.find(filter).sort({ createdAt: -1 });
const [items, count] = await Promise.all([
  PAGINATION_CONSTRUCTOR(query, page, limit).exec(),
  this.model.countDocuments(filter).exec(),
]);
return { data: items.map(i => this.toPublic(i)), meta: METADATA_CONSTRUCTOR(page, limit, count) };
```

### Internationalization (i18n)

- Languages: **English (`en`)** and **Arabic (`ar`)**, under `src/shared/i18n/`.
- Resolution order: `?lang=` query → `x-lang` header → `Accept-Language` → default
  (`DEFAULT_LANGUAGE`).
- DTO validation messages use `i18nValidationMessage('validation.KEY')`.
- Services translate domain messages via a small `t()` helper:
  `I18nContext.current()?.t(KEY) ?? KEY`.
- Message keys live in per-module `constants/*-messages.constant.ts`; their text
  lives in `i18n/{en,ar}/<domain>.json`. **Add a key to all of: the constant,
  `en/*.json`, and `ar/*.json`.** `i18n/generated/i18n.generated.ts` is
  auto-generated — do not edit by hand.

### Logging & request correlation

- **Winston** (daily-rotate) is the app logger (`useLogger` in `main.ts`).
- **CLS middleware** assigns a `requestId` (from `x-request-id` or a new UUID) and
  attaches it to the request; it appears in both logs and the error envelope, so a
  client error can be traced to a log line.

### Security

- `helmet` security headers; **CORS** locked to `CORS_ORIGINS` (credentials on).
- Swagger at `/docs` is **basic-auth gated** when `SWAGGER_USER`/`SWAGGER_PASSWORD`
  are set.
- Global **rate limiting** (`THROTTLE_TTL`/`THROTTLE_LIMIT`), tightened per-route
  on sensitive auth endpoints.
- **No sensitive data leaves the server**: `select:false` fields + customer-safe
  projections (see [§5](#owner-scoped-vs-public)).

### Configuration

`@nestjs/config` loads `.env` and validates it against a **Joi schema** at boot —
the app refuses to start with missing/invalid config. See [§12](#12-environment-variables).

---

## 10. Conventions

These are not optional style preferences — following them keeps the codebase
uniform and reviewable.

- **Thin controllers.** Controllers only do routing, Swagger annotations, and
  delegation. All logic lives in services.
- **`toPublic()` projections.** Services never return raw Mongoose documents.
  Each maps to a `PublicXxx` interface (`interfaces/`). Where a public/customer
  view must hide fields, add a separate `toPublicSummary()` (see Restaurant).
- **Owner/user scoping.** Mutations and "my …" reads are scoped by
  `@CurrentUser()`, never by a client-supplied id.
- **Admin guarding.** Admin routes use `@AdminAuth()` + `@CurrentAdmin()`. To
  expose an existing customer route to admins too (read-only sharing), use
  `@Public()` + `@UseGuards(UserOrAdminAccessGuard)` — never make the module
  import the admin module. Admin sub-modules live under `modules/admin/<name>/`
  and reuse base services rather than re-querying the same collections.
- **Message constants + i18n.** No hard-coded user-facing strings. Use a key from
  `constants/*-messages.constant.ts` and translate via `t()`.
- **DTOs are explicit.** `@Type()` for transforms (implicit conversion is off),
  `@Transform(trim)` for strings, `i18nValidationMessage` for every message.
  `UpdateXxxDto extends PartialType(CreateXxxDto)`.
- **Schemas.** Extend `AbstractDocument`; `{ timestamps: true, versionKey: false }`;
  declare indexes at the bottom of the schema file; give union/ambiguous `@Prop`s
  an explicit `type` (e.g. `@Prop({ type: Number })` for `number | null`).
- **Barrels.** Every multi-file folder has an `index.ts`.
- **Regex from user input** must be escaped (`escapeRegex`) before building a
  MongoDB `$regex` — never interpolate raw input.
- **File naming.** `kebab-case` files: `create-offer.dto.ts`,
  `offer-messages.constant.ts`, `public-offer.interface.ts`, `offer.schema.ts`.

---

## 11. Domain events

In-process events (`@nestjs/event-emitter`, registered via
`EventEmitterModule.forRoot()`) decouple cross-module side effects.

| Event | Emitted by | Payload | Listeners |
| --- | --- | --- | --- |
| `restaurant.deleted` | `RestaurantService.removeForOwner` | `{ restaurantId: string }` | `OfferService`, `FavoriteService` |

Defined in `src/modules/restaurant/events/restaurant.events.ts` as
`RESTAURANT_EVENTS.DELETED` + `RestaurantDeletedEvent`.

```mermaid
flowchart LR
    R["RestaurantService.removeForOwner()"] -->|emit| E["restaurant.deleted<br/>{ restaurantId }"]
    E -->|"@OnEvent"| O["OfferService deleteMany()"]
    E -->|"@OnEvent"| F["FavoriteService deleteMany()"]
```

Why events instead of direct calls: it keeps the dependency graph acyclic
(Restaurant stays unaware of Offer/Favorite) and makes cleanup **extensible** —
any future module that references `restaurantId` just adds its own `@OnEvent`
listener. The emit is fire-and-forget (delete responds fast; cleanup is
eventually consistent).

> **Rule for new modules:** if your schema stores a `restaurantId`, you **must**
> add an `@OnEvent(RESTAURANT_EVENTS.DELETED)` handler that removes its orphaned
> records. Import the payload type with an inline `type` modifier
> (`import { RESTAURANT_EVENTS, type RestaurantDeletedEvent }`) — required because
> `isolatedModules` + decorator metadata reject a value-imported type in a
> decorated method signature.

---

## 12. Environment variables

Validated by Joi in `app.module.ts`; the app will not boot if these are wrong.

| Variable | Required | Notes |
| --- | --- | --- |
| `PORT` | ✅ | HTTP port |
| `NODE_ENV` | ✅ | `development` \| `production` \| `test` |
| `DATABASE_URL` | ✅ | MongoDB connection string |
| `APP_SECRET` | ✅ | min 32 chars |
| `BCRYPT_SALT_ROUNDS` | — | 10–15, default 12 |
| `CORS_ORIGINS` | — | comma-separated; empty ⇒ CORS disabled |
| `SWAGGER_USER` / `SWAGGER_PASSWORD` | — | enable basic-auth on `/docs` |
| `THROTTLE_TTL` / `THROTTLE_LIMIT` | — | default 60 / 60 |
| `JWT_ACCESS_SECRET` / `JWT_ACCESS_TTL` | ✅ | TTL like `15m`, `1h`, `7d` |
| `JWT_REFRESH_SECRET` / `JWT_REFRESH_TTL` | ✅ | refresh token |
| `JWT_VERIFICATION_SECRET` / `JWT_VERIFICATION_TTL` | ✅ | OTP-flow token |
| `JWT_ADMIN_ACCESS_SECRET` / `JWT_ADMIN_ACCESS_TTL` | ✅ / — | admin access token (TTL default `15m`) |
| `JWT_ADMIN_REFRESH_SECRET` / `JWT_ADMIN_REFRESH_TTL` | ✅ / — | admin refresh token (TTL default `1d`) |
| `JWT_ADMIN_REFRESH_TTL_REMEMBER` | — | admin refresh TTL when "remember me" is on (default `30d`) |
| `ADMIN_SEED_EMAIL` / `ADMIN_SEED_PASSWORD` / `ADMIN_SEED_NAME` | — | seed a default admin on boot if none exists |
| `LOG_LEVEL` | — | winston level |
| `DEFAULT_LANGUAGE` | — | `en` \| `ar`, default `en` |

---

## 13. Local development

```bash
# install
pnpm install

# run (watch mode)
pnpm start:dev          # http://localhost:<PORT>/api/v1  · docs at /docs

# production
pnpm build && pnpm start:prod

# quality gates
pnpm lint               # eslint --fix
pnpm test               # unit tests (jest)
pnpm test:e2e           # e2e tests
```

- **API base path:** `/api/v1` (URI versioning, default version `1`).
- **Swagger / OpenAPI:** `/docs` (and `/docs-json`).
- Provide a `.env` matching [§12](#12-environment-variables) before starting.

---

## 14. How to add a new module

A repeatable checklist that produces a module consistent with the rest of the
codebase. Example: adding a `Review` module.

1. **Scaffold the folder** following the [module anatomy](#anatomy-of-a-feature-module):
   `review.module.ts`, `review.controller.ts`, `review.service.ts`, plus
   `models/`, `dto/`, `interfaces/`, `constants/` (and `enums/`, `events/` if needed),
   each with a barrel `index.ts`.
2. **Schema** (`models/review.schema.ts`): extend `AbstractDocument`,
   `{ timestamps: true, versionKey: false }`, declare indexes at the bottom, give
   ambiguous `@Prop`s an explicit `type`.
3. **DTOs** (`dto/`): `CreateReviewDto` with `class-validator` +
   `i18nValidationMessage`; `UpdateReviewDto extends PartialType(CreateReviewDto)`;
   a `FilterReviewDto extends PaginationDto` for list endpoints.
4. **Interface** (`interfaces/public-review.interface.ts`): the `PublicReview`
   response shape. Add a `…Summary` variant if any field must be hidden from some
   audiences.
5. **Service**: inject the model; scope reads/mutations by `@CurrentUser()` where
   relevant; map every result through `toPublic()`; translate messages via `t()`;
   use the pagination helpers for lists.
6. **Controller**: thin; `@ApiTags`, `@ApiBearerAuth`, `@ApiOperation`; correct
   `@HttpCode`; `@CurrentUser()` for identity. Mark public routes `@Public()`.
7. **Messages + i18n**: add keys to `constants/review-messages.constant.ts` and
   text to `i18n/en/review.json` **and** `i18n/ar/review.json`.
8. **Wire it up**: register the module in `app.module.ts` `imports`. Register the
   schema via `DatabaseModule.forFeature([...])` in the module. `exports` the
   service if another module will consume it.
9. **Relations to restaurants?** If the schema stores a `restaurantId`, add an
   `@OnEvent(RESTAURANT_EVENTS.DELETED)` cascade listener (see [§11](#11-domain-events)).
   If it needs to *compose* restaurant + offer data for reads, host that in (or
   alongside) the **Catalog** module to avoid a dependency cycle.
10. **Admin-only feature?** Put it under `modules/admin/<name>/`, import the base
    module(s) it manages, guard the controller with `@AdminAuth()` (class-level),
    and register it in `admin.module.ts`. Reuse base services — don't re-query
    their collections.
11. **Verify**: `pnpm exec tsc --noEmit && pnpm lint && pnpm build` must all pass.

> Reference implementations: **Offer** (owner-scoped CRUD + status toggle + event
> listener), **Favorite** (join collection + populated list + event listener),
> **Catalog** (cross-module read composition), **Admin Restaurants** (admin
> composition over three base services + approval workflow), **Admin Auth**
> (second principal: separate entity, strategies, guard, seeding).
