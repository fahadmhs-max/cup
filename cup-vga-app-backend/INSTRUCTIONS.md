# Cup Backend — Setup & Local Development

This guide takes you from a fresh machine to a **running local instance** of the
Cup backend API. Follow it top to bottom the first time.

> For _how the codebase is organized_ (modules, data model, conventions), see
> [`ARCHITECTURE.md`](./ARCHITECTURE.md). This file is purely about **getting it
> running**.

---

## Table of contents

1. [Prerequisites](#1-prerequisites)
2. [Clone the repository](#2-clone-the-repository)
3. [Install dependencies](#3-install-dependencies)
4. [Configure environment variables](#4-configure-environment-variables)
5. [Set up MongoDB](#5-set-up-mongodb)
6. [Run the application](#6-run-the-application)
7. [Verify it works](#7-verify-it-works)
8. [Available scripts](#8-available-scripts)
9. [Editor setup (recommended)](#9-editor-setup-recommended)
10. [Troubleshooting](#10-troubleshooting)

---

## 1. Prerequisites

Install these before anything else.

| Tool | Version | Why / how |
| --- | --- | --- |
| **Node.js** | **20 LTS or newer** (22 LTS recommended) | Runtime. NestJS 11 requires Node ≥ 20. |
| **pnpm** | **10 or newer** | Package manager used by this repo (there is a `pnpm-lock.yaml`). |
| **MongoDB** | 6.0+ (local) **or** a MongoDB Atlas cluster | Database. See [§5](#5-set-up-mongodb). |
| **Git** | any recent | To clone the repo. |

### Installing Node

Use a version manager so you can match the project's Node version easily:

```bash
# nvm (macOS/Linux)
nvm install 22
nvm use 22

# verify
node -v   # should print v20.x or newer
```

### Installing pnpm

The easiest way is **Corepack** (bundled with Node ≥ 16.13):

```bash
corepack enable
corepack prepare pnpm@latest --activate

# verify
pnpm -v   # should print 10.x or newer
```

> Alternative: `npm install -g pnpm`. Do **not** use `npm install` /
> `yarn install` in this repo — it would create a competing lockfile.

---

## 2. Clone the repository

```bash
# SSH (recommended if your GitHub SSH key is set up)
git clone git@github.com:vgapak/cup-vga-app-backend.git

# or HTTPS
git clone https://github.com/vgapak/cup-vga-app-backend.git

cd cup-vga-app-backend
```

The default branch is **`main`**.

---

## 3. Install dependencies

From the project root:

```bash
pnpm install
```

This installs exactly what is pinned in `pnpm-lock.yaml`. Commit the lockfile if
you ever add/upgrade a dependency.

---

## 4. Configure environment variables

The app **will not start** without valid configuration — every variable is
validated against a Joi schema at boot, so a missing or malformed value fails
fast with a clear message.

### Step 1 — create your `.env` from the template

A tracked [`.env.example`](./.env.example) lists every variable with safe
defaults. Copy it:

```bash
cp .env.example .env
```

> `.env` is **git-ignored** — never commit real secrets. `.env.example` is the
> shared template; keep it in sync (without real values) whenever you add a new
> variable.

### Step 2 — fill in the values

Open `.env` and review each value. The defaults work for local development
**except the secrets**, which you should replace.

```dotenv
PORT=1337
NODE_ENV=development
LOG_LEVEL=debug

# Local Mongo (see §5). For Atlas, paste your connection string here.
DATABASE_URL=mongodb://127.0.0.1:27017/cup

APP_SECRET=<run: openssl rand -hex 32>
BCRYPT_SALT_ROUNDS=12

# Comma-separated list of allowed CORS origins (your frontend URL).
CORS_ORIGINS=http://localhost:3000

# Basic-auth credentials that protect the Swagger UI at /docs.
SWAGGER_USER=developer
SWAGGER_PASSWORD=developer@123

THROTTLE_TTL=60
THROTTLE_LIMIT=60

# JWT secrets — use a different long random value for each.
JWT_ACCESS_SECRET=<run: openssl rand -hex 32>
JWT_ACCESS_TTL=15m
JWT_REFRESH_SECRET=<run: openssl rand -hex 32>
JWT_REFRESH_TTL=7d
JWT_VERIFICATION_SECRET=<run: openssl rand -hex 32>
JWT_VERIFICATION_TTL=10m
```

### Step 3 — generate strong secrets

`APP_SECRET` and the three `JWT_*_SECRET` values must be **at least 32
characters**. Generate a unique value for each:

```bash
openssl rand -hex 32
```

Run it once per secret and paste the output in. **Do not reuse the same value**
across the access / refresh / verification secrets.

### Variable reference

| Variable | Required | Notes |
| --- | --- | --- |
| `PORT` | ✅ | HTTP port the API listens on. |
| `NODE_ENV` | ✅ | `development` \| `production` \| `test`. |
| `DATABASE_URL` | ✅ | MongoDB connection string. |
| `APP_SECRET` | ✅ | Min 32 chars. |
| `BCRYPT_SALT_ROUNDS` | — | 10–15, default 12. |
| `CORS_ORIGINS` | — | Comma-separated origins; empty ⇒ CORS disabled. |
| `SWAGGER_USER` / `SWAGGER_PASSWORD` | — | Enable basic-auth on `/docs`. Omit both to leave docs open in dev. |
| `THROTTLE_TTL` / `THROTTLE_LIMIT` | — | Rate-limit window (seconds) / max requests. Defaults 60 / 60. |
| `JWT_ACCESS_SECRET` / `JWT_ACCESS_TTL` | ✅ | Access token. TTL format: `15m`, `1h`, `7d`. |
| `JWT_REFRESH_SECRET` / `JWT_REFRESH_TTL` | ✅ | Refresh token. |
| `JWT_VERIFICATION_SECRET` / `JWT_VERIFICATION_TTL` | ✅ | OTP-flow token. |
| `LOG_LEVEL` | — | `error`\|`warn`\|`info`\|`http`\|`verbose`\|`debug`\|`silly`. |
| `DEFAULT_LANGUAGE` | — | `en` \| `ar`, default `en`. |

---

## 5. Set up MongoDB

The app needs a reachable MongoDB instance pointed to by `DATABASE_URL`. Pick
**one** option.

### Option A — Local MongoDB via Docker (quickest)

```bash
docker run -d --name cup-mongo -p 27017:27017 mongo:6
```

Then in `.env`:

```dotenv
DATABASE_URL=mongodb://127.0.0.1:27017/cup
```

### Option B — Local MongoDB installed natively

- **macOS (Homebrew):**
  ```bash
  brew tap mongodb/brew
  brew install mongodb-community
  brew services start mongodb-community
  ```
- **Linux / Windows:** follow the [official install guide](https://www.mongodb.com/docs/manual/installation/).

Use the same `DATABASE_URL` as Option A.

### Option C — MongoDB Atlas (cloud)

1. Create a free cluster at [mongodb.com/atlas](https://www.mongodb.com/atlas).
2. Add your IP to the network access list and create a database user.
3. Copy the connection string and set it in `.env`:
   ```dotenv
   DATABASE_URL=mongodb+srv://<user>:<password>@<cluster>.mongodb.net/cup?retryWrites=true&w=majority
   ```

> No manual schema/migration step is required — Mongoose creates collections and
> indexes on first use.

---

## 6. Run the application

```bash
# development (auto-reload on file changes)
pnpm start:dev

# one-off run (no watch)
pnpm start

# production build + run
pnpm build
pnpm start:prod
```

On success you'll see a log line like:

```
Cup backend listening on http://localhost:1337/api/v1 (env=development) — docs at /docs
```

- **API base URL:** `http://localhost:<PORT>/api/v1` (URI versioning, default `v1`).
- **API docs (Swagger):** `http://localhost:<PORT>/docs`
  (and the raw spec at `/docs-json`).

---

## 7. Verify it works

1. **Open the docs:** visit `http://localhost:1337/docs`. If you set
   `SWAGGER_USER`/`SWAGGER_PASSWORD`, the browser will prompt for those.
2. **Hit a public endpoint** (no auth required):
   ```bash
   curl -i -X POST http://localhost:1337/api/v1/auth/signup \
     -H "Content-Type: application/json" \
     -d '{"fullName":"Test User","email":"test@example.com"}'
   ```
   A `201` (or a validation `400` if you tweak the body) means the app, database,
   and pipeline are all wired correctly.
3. **Authenticated calls** use a Bearer token from the auth flow
   (`signup → verify-otp → set-password` returns `accessToken`). In Swagger,
   click **Authorize** and paste the access token.

---

## 8. Available scripts

| Command | What it does |
| --- | --- |
| `pnpm start:dev` | Run in watch mode (development). |
| `pnpm start` | Run once without watch. |
| `pnpm build` | Compile TypeScript to `dist/`. |
| `pnpm start:prod` | Run the compiled build (`node dist/main`). |
| `pnpm lint` | ESLint with `--fix`. |
| `pnpm format` | Prettier-format `src/` and `test/`. |
| `pnpm test` | Unit tests (Jest). |
| `pnpm test:e2e` | End-to-end tests. |
| `pnpm test:cov` | Tests with coverage report. |

> Before pushing, a good habit: `pnpm exec tsc --noEmit && pnpm lint && pnpm build`.

---

## 9. Editor setup (recommended)

For VS Code, install:

- **ESLint** (`dbaeumer.vscode-eslint`)
- **Prettier** (`esbenp.prettier-vscode`)

This repo ships a `.prettierrc` and `eslint.config.mjs`; enabling
**format-on-save** keeps diffs clean and matches the codebase style automatically.

---

## 10. Troubleshooting

| Symptom | Cause & fix |
| --- | --- |
| App exits at startup with a **config validation error** (e.g. _"APP_SECRET length must be at least 32"_) | A required env var is missing or invalid. Re-check `.env` against [§4](#4-configure-environment-variables); generate 32+ char secrets with `openssl rand -hex 32`. |
| `MongooseServerSelectionError` / `ECONNREFUSED 127.0.0.1:27017` | MongoDB isn't running or `DATABASE_URL` is wrong. Start Mongo ([§5](#5-set-up-mongodb)) or fix the connection string. For Atlas, confirm your IP is allow-listed. |
| `EADDRINUSE: address already in use :::1337` | Another process holds the port. Change `PORT` in `.env`, or free it: `lsof -ti:1337 \| xargs kill`. |
| Swagger `/docs` returns **401** | It's basic-auth protected. Log in with `SWAGGER_USER` / `SWAGGER_PASSWORD` from `.env` (or remove both to open it in dev). |
| `pnpm: command not found` | Enable it via Corepack: `corepack enable && corepack prepare pnpm@latest --activate`. |
| Errors about unsupported syntax / engine | Your Node is too old. Use Node 20+ (`nvm use 22`). |
| CORS errors from the frontend | Add your frontend origin to `CORS_ORIGINS` (comma-separated) and restart. |
| Lockfile conflicts after `npm install` | This repo uses **pnpm**. Delete `package-lock.json`, run `pnpm install`. |

---

Still stuck? Re-read the failing log line — the app logs descriptive startup and
request errors (with a `requestId`), and config problems are reported explicitly
at boot.
