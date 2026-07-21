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

The project foundation is scaffolded. Product endpoints, migrations, feed ranking, SQL answers, and the final mobile feed screen will be added on focused feature branches.

See [Technical Solution Document](docs/TSD.md) and [Git Workflow](docs/GIT_WORKFLOW.md).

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

2. Start the database, embedding service, and backend:

   ```bash
   docker compose up --build
   ```

3. Configure and start the mobile app in another terminal:

   ```bash
   cp mobile/.env.example mobile/.env
   cd mobile
   npm install
   npm start
   ```

The Laravel image and application setup will be completed with migrations and Sanctum in the backend foundation milestone. Do not treat this initial Compose configuration as production deployment configuration.

## Verification Notes

- `npm run typecheck --prefix mobile` passes with the generated Expo SDK 57 application.
- The Python service source passes Python bytecode compilation.
- The current environment does not have PHP, Composer, or Docker, so Laravel tests and `docker compose config` must be run after those prerequisites are installed.
- `npm audit` reports a moderate transitive `uuid` advisory through Expo CLI tooling. Its proposed forced remediation downgrades Expo to SDK 46, so it is not applied; reassess when Expo publishes a compatible dependency update.

## Development Workflow

Branch from `develop`, push the short-lived branch, and merge it back through a pull request. Merge tested `develop` into `main` only when preparing a stable submission. Never commit secrets or develop directly on `main`.
