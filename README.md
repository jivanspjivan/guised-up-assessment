# Guised Up — Real Connections Feed

Full-stack take-home implementation of a personalized social feed ranked by authenticity, relationship depth, semantic relevance, and recency rather than global engagement.

## Repository Layout

```text
backend/             Laravel API and ranking logic
embedding-service/   Python FastAPI embedding service
mobile/              Expo React Native TypeScript app
docs/                Technical design and Git workflow
sql/                 Raw PostgreSQL assessment answers
```

## Current Status

The full feed flow is implemented end to end: Sanctum authentication, post embeddings, relationship-aware ranking, semantic search, paginated feed loading, reactions, polished loading/empty/error states, and an accessible Expo mobile experience. The application has been verified against PostgreSQL with `pgvector`, the Python embedding service, and a Neon-hosted database.

See [Technical Solution Document](docs/TSD.md), [Function and File Flow](docs/FUNCTION_FLOW.md), and [Git Workflow](docs/GIT_WORKFLOW.md).

The four required SQL challenge answers are available in [`sql/queries.sql`](sql/queries.sql) and have been validated against PostgreSQL/Neon.

## Prerequisites

Recommended local workflow:

- Docker with Compose v2
- Node.js 22.13 or newer for Expo SDK 57
- npm

For running services without containers:

- PHP 8.3+ with `pdo_pgsql` and Composer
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

## Running Without Docker

Start each service in a separate terminal:

```bash
# Embedding service
cd embedding-service
source .venv/bin/activate
uvicorn app.main:app --host 0.0.0.0 --port 8001
```

```bash
# Laravel API
cd backend
php artisan migrate --seed
php artisan serve --host=0.0.0.0 --port=8000
```

```bash
# Expo mobile app
cd mobile
npm install
npx expo start --clear
```

For a physical phone, the laptop and phone must be reachable on the same network. Set `EXPO_PUBLIC_API_URL` in `mobile/.env` to `http://<laptop-ip>:8000/api`, then restart Metro whenever the network or IP address changes.

## Neon PostgreSQL

Neon can replace the local PostgreSQL service. Create a Neon project, copy its direct connection string, and configure the Git-ignored `backend/.env`:

```env
DB_CONNECTION=pgsql
DB_URL="postgresql://<user>:<password>@<host>/<database>?sslmode=require"
DB_SSLMODE=require
```

Enable vector support once from the Neon SQL Editor:

```sql
CREATE EXTENSION IF NOT EXISTS vector;
```

Then initialize the schema without deleting existing data:

```bash
cd backend
php artisan config:clear
php artisan migrate --seed
```

Never add database credentials to the mobile application, commit `.env` files, or expose a Neon connection string in screenshots or documentation. The mobile app connects only to Laravel; Laravel owns the database connection.

## Seeded Accounts

After running `php artisan migrate:fresh --seed`:

| Email | Password | Username |
|---|---|---|
| `jivan@example.com` | `password` | `jivan` |
| `maya@example.com` | `password` | `maya` |
| `arjun@example.com` | `password` | `arjun` |
| `naina@example.com` | `password` | `naina` |
| `kabir@example.com` | `password` | `kabir` |
| `sara@example.com` | `password` | `sara` |

The seeder creates 36 recent, realistic synthetic posts across travel, family, work, creativity, food, fitness, and friendship, plus meaningful interactions between Jivan and several authors. On PostgreSQL it generates real embeddings through the Python service during seeding; SQLite tests skip that external dependency. Posts created through `POST /api/posts` also receive embeddings automatically.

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

- Laravel connects successfully to PostgreSQL/Neon with `pgvector` enabled.
- Neon verification includes 6 users, 36 posts, 36 stored embeddings, and 27 interactions.
- End-to-end API verification returns 20 feed items on page one, 16 on page two, and 10 semantic results for `funny travel stories`.
- Mobile TypeScript passes, Expo Doctor passes all checks, and Expo produces an Android bundle successfully.
- The Python embedding health endpoint and Laravel API health endpoint respond successfully.
- `npm audit` reports a moderate transitive `uuid` advisory through Expo CLI tooling. Its proposed forced remediation downgrades Expo to SDK 46, so it is not applied; reassess when Expo publishes a compatible dependency update.

Run the local checks with:

```bash
cd backend
php artisan test
vendor/bin/pint --test

cd ../mobile
npm run typecheck
npx expo-doctor
npx expo export --platform android
```

## Development Workflow

Branch from `develop`, push the short-lived branch, and merge it back through a pull request. Merge tested `develop` into `main` only when preparing a stable submission. Never commit secrets or develop directly on `main`.
