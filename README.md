# Guised Up — Real Connections Feed

Full-stack take-home implementation of a personalized social feed ranked by authenticity, relationship depth, semantic relevance, and recency rather than global engagement.

## Repository Layout

```text
backend/             Laravel API and ranking logic
embedding-service/   Python FastAPI embedding service
mobile/              Expo React Native TypeScript app
docs/                Technical design and Git workflow
sql/                 Raw SQL assessment answers (next milestone)
```

## Current Status

The backend API and React Native Feed Screen are implemented: Sanctum authentication, post embeddings, interactions, personalized ranking, natural-language search, pagination, inline search, reactions, and all major screen states are present. SQL challenge answers and real PostgreSQL/Python integration verification remain upcoming milestones.

See [Technical Solution Document](docs/TSD.md), [Function and File Flow](docs/FUNCTION_FLOW.md), and [Git Workflow](docs/GIT_WORKFLOW.md).

## Prerequisites

Recommended local workflow:

- Docker with Compose v2
- Node.js 22.13 or newer for Expo SDK 57
- npm

For running services without containers:

- PHP 8.3 and Composer
- PostgreSQL 17 with pgvector
- Python 3.12

## Quick Start

1. Copy root configuration:

   ```bash
   cp .env.example .env
   ```

2. Build the containers, generate an application key, and copy the displayed key into the root `.env` as `APP_KEY`:

   ```bash
   docker compose build
   docker compose run --rm backend php artisan key:generate --show
   ```

3. Start the services and initialize the database:

   ```bash
   docker compose up -d
   docker compose exec backend php artisan migrate:fresh --seed
   ```

4. Configure and start the mobile app in another terminal:

   ```bash
   cp mobile/.env.example mobile/.env
   cd mobile
   npm install
   npm start
   ```

   Use `http://10.0.2.2:8000/api` for an Android emulator or your computer's LAN IP for a physical device. See `mobile/README.md` for details.

The Laravel image installs application dependencies during its build. On first setup, generate an application key and run migrations/seeders before using the API. Do not treat this initial Compose configuration as production deployment configuration.

## Seeded Accounts

After running `php artisan migrate:fresh --seed`:

| Email | Password | Username |
|---|---|---|
| `jivan@example.com` | `password` | `jivan` |
| `maya@example.com` | `password` | `maya` |

The seeder creates 25 posts and meaningful sample interactions from Jivan to Maya's posts.

## Authentication API

Create a mobile bearer token:

```http
POST /api/login
Content-Type: application/json

{
  "email": "jivan@example.com",
  "password": "password",
  "device_name": "expo-development"
}
```

Use the returned token as `Authorization: Bearer <token>` with `GET /api/user` and `POST /api/logout`.

## Implemented Product APIs

Authenticated clients can now call:

- `POST /api/posts` with `text` and optional `image_url`. Laravel scores the post, requests a 384-dimensional Python embedding, and returns the created post.
- `POST /api/interactions` with `post_id` and `type`. Supported types are `view`, `reply`, and `reaction`; reactions are idempotent.
- `GET /api/feed?page=1` returns 20 posts per page ranked by authenticity, relationship depth, semantic relevance, and recency.
- `GET /api/search?q=funny%20travel%20stories` embeds the natural-language query and returns the 10 closest posts by cosine similarity.

## Verification Notes

- `npm run typecheck --prefix mobile` passes with the generated Expo SDK 57 application.
- The Python service source passes Python bytecode compilation.
- Composer validation, Laravel Pint, 33 backend tests (121 assertions), and a complete SQLite migration/seed run pass.
- PostgreSQL/pgvector and `docker compose config` still require Docker or a PostgreSQL service for integration verification.
- Mobile TypeScript passes, Expo Doctor passes all 20 checks, and Expo produces an Android bundle successfully.
- `npm audit` reports a moderate transitive `uuid` advisory through Expo CLI tooling. Its proposed forced remediation downgrades Expo to SDK 46, so it is not applied; reassess when Expo publishes a compatible dependency update.

## Development Workflow

Branch from `develop`, push the short-lived branch, and merge it back through a pull request. Merge tested `develop` into `main` only when preparing a stable submission. Never commit secrets or develop directly on `main`.
