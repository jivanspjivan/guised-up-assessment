# Real Connections Feed — Technical Solution Document

**Project:** Guised Up Full-Stack Take-Home Assessment  
**Author:** Jivan Paratpure  
**Status:** Implemented and verified
**Last updated:** 22 July 2026

## 1. Executive Summary

The Real Connections Feed is a personalized social feed that intentionally avoids ranking posts by global popularity. It ranks posts using four signals:

1. **Authenticity** — a prototype heuristic that rewards natural text and, when an image is present, uses supplied image metadata rather than claiming reliable visual authenticity detection.
2. **Relationship depth** — the authenticated user's meaningful interactions with each post author.
3. **Semantic relevance** — vector similarity between a user's interest profile and post content.
4. **Recency** — an exponential time-decay score that favors newer posts without completely hiding older relevant content.

Users can also search posts with natural-language queries. Search uses the same embedding model as post creation, so results are based on meaning instead of exact keyword matches.

The implemented system uses React Native for the mobile screen, Laravel for authentication and the public API, a small Python service for embeddings, and PostgreSQL with pgvector for relational and vector data. It has been exercised end to end with a Neon-hosted PostgreSQL database.

## 2. Goals and Non-Goals

### 2.1 Goals

- Provide a personalized, paginated feed with 20 posts per page.
- Avoid global engagement-based ranking.
- Make genuine user-to-author interactions influence ranking.
- Support semantic, natural-language search with 10 results.
- Generate a vector embedding whenever a post is created.
- Provide token-based authentication using Laravel Sanctum.
- Keep the assessment reproducible locally and easy to replace with production services.
- Handle loading, empty, pagination, and failure states in the mobile UI.

### 2.2 Non-Goals for the One-Day Prototype

- Production-grade computer vision for detecting filters or image manipulation.
- Training a custom recommendation model.
- Real-time feed fan-out, push notifications, or chat.
- Large-scale moderation and abuse-detection pipelines.
- Perfect natural-language date parsing for phrases such as "last week." A basic date-filter parser may be added if time permits.

## 3. Assumptions

- The assessment is demonstrated with a seeded, relatively small dataset.
- A post always contains text; `image_url` is optional.
- Interactions are one of `view`, `reply`, or `reaction`.
- A reaction is unique per user and post; views and replies may occur more than once.
- The feed may contain the user's own posts. Their relationship signal is normally zero unless the user has interacted with those posts.
- All dates are stored in UTC and formatted for the device locale in the client.
- Semantic relevance in the personalized feed is computed against a user-interest vector derived from content the user meaningfully interacted with. A neutral score is used for a new user.

## 4. Implemented System Architecture

### 4.1 Container-Level Diagram

```mermaid
flowchart LR
    U[Mobile user] -->|HTTPS + Sanctum bearer token| RN[React Native app]
    RN -->|REST/JSON| API[Laravel API]

    API --> AUTH[Sanctum authentication]
    API --> FEED[Feed and relationship services]
    API --> POST[Post and interaction services]
    API --> SEARCH[Search service]

    AUTH --> DB[(PostgreSQL + pgvector)]
    FEED --> DB
    POST --> DB
    SEARCH --> DB

    POST -->|POST /embed| PY[Python embedding service]
    SEARCH -->|POST /embed| PY
    FEED -->|only when profile needs rebuilding| PY

    PY --> MODEL[Sentence Transformers model]
```

### 4.2 Request Flow: Create a Post

```mermaid
sequenceDiagram
    participant App as React Native
    participant API as Laravel API
    participant Embed as Python Embedding Service
    participant DB as PostgreSQL/pgvector

    App->>API: POST /api/posts (text, optional image_url)
    API->>API: Authenticate and validate
    API->>Embed: POST /embed (text)
    Embed-->>API: embedding vector + model version
    API->>DB: Insert post and embedding in transaction
    DB-->>API: Created post
    API-->>App: 201 Created
```

If embedding generation fails, the API returns `503 Service Unavailable` and does not create a partially indexed post. A production system could instead create the post with an `embedding_status` and process it asynchronously.

### 4.3 Request Flow: Personalized Feed

```mermaid
sequenceDiagram
    participant App as React Native
    participant API as Laravel API
    participant DB as PostgreSQL/pgvector

    App->>API: GET /api/feed?page=1
    API->>DB: Load recent candidates, interactions, and interest profile
    DB-->>API: At most 500 candidates and ranking inputs
    API->>API: Normalize signals and calculate weighted scores
    API-->>App: 200 OK, 20 posts
```

For the bounded assessment dataset, PostgreSQL filters candidates to the newest 500 posts from the last 90 days and Laravel performs the explainable ranking calculation. This keeps each formula directly unit-testable. A production implementation would move candidate retrieval and vector similarity into PostgreSQL/pgvector, then rank only a smaller retrieved set in the application service.

### 4.4 Request Flow: Natural-Language Search

```mermaid
sequenceDiagram
    participant App as React Native
    participant API as Laravel API
    participant Embed as Python Embedding Service
    participant DB as PostgreSQL/pgvector

    App->>API: GET /api/search?q=funny travel stories
    API->>Embed: POST /embed (query)
    Embed-->>API: query vector
    API->>DB: Top 10 by cosine similarity
    DB-->>API: Matching posts and authors
    API-->>App: 200 OK
```

## 5. Technology Decisions

| Area | Choice | Reason |
|---|---|---|
| Mobile | React Native + TypeScript | Required stack, typed API models, fast single-screen delivery |
| Main API | Laravel PHP | Required stack, strong validation, migrations, resources, tests, and Sanctum support |
| ML service | Python + FastAPI | Small, testable embedding boundary with a lightweight HTTP interface |
| Embeddings | `sentence-transformers/all-MiniLM-L6-v2` | Open model, local execution, no API credits, suitable for a prototype |
| Database | PostgreSQL 17, locally or on Neon | Strong relational querying, managed hosting option, and first-class compatibility with pgvector |
| Vector store | pgvector | Keeps SQL and vector operations transactional and avoids another hosted dependency |
| Authentication | Laravel Sanctum bearer tokens | Explicit assessment requirement and appropriate for a mobile client |

### 5.1 Why pgvector Instead of a Separate Vector Database?

The feed combines relational signals (authors and interactions), time filters, and vector similarity. pgvector lets one query combine all of them without synchronizing records across PostgreSQL and a second database. It is the simplest reproducible choice for the take-home scale.

At much larger scale, vector search could be moved behind a dedicated retrieval service using Qdrant, Weaviate, or Pinecone. PostgreSQL would remain the source of truth, and an outbox/event pipeline would keep the vector index synchronized.

## 6. Database Design Outline

### 6.1 Entity Relationships

```mermaid
erDiagram
    USERS ||--o{ POSTS : creates
    USERS ||--o{ INTERACTIONS : performs
    POSTS ||--o{ INTERACTIONS : receives
    USERS ||--o| USER_INTEREST_PROFILES : owns

    USERS {
        bigint id PK
        string name
        string username UK
        string email UK
        string password
        timestamps timestamps
    }

    POSTS {
        bigint id PK
        bigint user_id FK
        text body
        string image_url nullable
        decimal authenticity_score
        vector embedding
        string embedding_model
        timestamps timestamps
    }

    INTERACTIONS {
        bigint id PK
        bigint user_id FK
        bigint post_id FK
        enum type
        timestamps timestamps
    }

    USER_INTEREST_PROFILES {
        bigint user_id PK_FK
        vector embedding
        timestamp computed_at
        timestamps timestamps
    }
```

### 6.2 Implemented Tables and Indexes

#### `users`

- Primary key: `id`
- Unique indexes: `email`, `username`
- Laravel timestamps

#### `posts`

- `id` — primary key
- `user_id` — foreign key to `users.id`
- `body` — post text
- `image_url` — nullable URL
- `authenticity_score` — normalized decimal from 0 to 1
- `embedding` — `vector(384)` for MiniLM
- `embedding_model` — records how the vector was generated
- Laravel timestamps
- B-tree indexes: `(user_id, created_at)`, `created_at`
- Vector index: HNSW using cosine distance when supported by the installed pgvector version

#### `interactions`

- `id` — primary key
- `user_id` — actor
- `post_id` — target post
- `type` — `view`, `reply`, or `reaction`
- Laravel timestamps
- Indexes: `(user_id, created_at)`, `(post_id, type)`, `(user_id, post_id, type)`
- Partial unique index for one reaction per `(user_id, post_id)` if implemented directly in PostgreSQL

#### `user_interest_profiles`

- `user_id` — primary and foreign key
- `embedding` — weighted mean of embeddings from meaningfully interacted-with posts
- `computed_at` — freshness marker
- This table is an optimization. It avoids recomputing an interest vector during every feed request.

#### `personal_access_tokens`

- Created and managed by Laravel Sanctum.

### 6.3 Referential and Deletion Rules

- Deleting a user cascades to their posts, interactions, and interest profile in the prototype.
- Deleting a post cascades to its interactions.
- Production deletion should use soft deletes and background cleanup to preserve auditability.

## 7. API Design Outline

All protected endpoints accept:

```http
Authorization: Bearer <sanctum-token>
Accept: application/json
```

| Method | Endpoint | Purpose | Authentication |
|---|---|---|---|
| `POST` | `/api/login` | Exchange credentials for a Sanctum token | Public |
| `POST` | `/api/logout` | Revoke the current token | Required |
| `POST` | `/api/posts` | Create and embed a post | Required |
| `GET` | `/api/feed?page=1` | Get 20 personalized posts | Required |
| `GET` | `/api/search?q=...` | Get 10 semantic matches | Required |
| `POST` | `/api/interactions` | Record view, reply, or reaction | Required |

### 7.1 Authentication Contract

`POST /api/login` accepts an email, password, and optional device name. Valid credentials return the user and a Sanctum bearer token:

```json
{
  "data": {
    "user": {
      "id": 1,
      "name": "Jivan Paratpure",
      "username": "jivan",
      "email": "jivan@example.com"
    },
    "token": "<plain-text-token-returned-once>",
    "token_type": "Bearer"
  }
}
```

Invalid credentials return `422` with the same generic message whether the email or password is wrong. Login is rate-limited to six attempts per minute. `POST /api/logout` revokes only the token used for the current request, allowing a user to remain signed in on other devices.

### 7.2 Create Post Contract

`POST /api/posts` accepts required `text` (1–5,000 characters) and an optional HTTP(S) `image_url`. The endpoint validates the request, obtains a 384-dimensional embedding from Python, calculates the prototype authenticity score, and stores the post. It returns `201`; embedding failure returns `503` without inserting a post.

### 7.3 Interaction Contract

`POST /api/interactions` accepts an existing `post_id` and `type` of `view`, `reply`, or `reaction`. Views and replies create repeatable event rows and return `201`. A reaction is idempotent: its first request returns `201`, while a duplicate returns the original interaction with `200`.

### 7.4 Personalized Feed Contract

`GET /api/feed?page=1` returns a standard Laravel paginated resource with 20 posts per page. Each post includes public author details and a ranking breakdown for assessment transparency. Invalid page values return `422`, and unauthenticated requests return `401`.

### 7.5 Semantic Search Contract

`GET /api/search?q=funny%20travel%20stories` accepts a trimmed query of 2–500 characters. Laravel sends the query to the same Python model used for posts, then returns at most 10 embedded posts ordered by normalized cosine similarity. Posts without embeddings are excluded. The endpoint is authenticated, limited to 30 requests per minute, returns `422` for invalid queries, and returns `503` when semantic processing is unavailable.

## 8. Feed Ranking Design Outline

### 8.1 Plain-English Logic

1. Fetch recent candidate posts, initially limited to a practical window such as 90 days.
2. Calculate how strongly the current user is connected to each author from direct views, replies, and reactions.
3. Compare each post embedding with the user's interest-profile embedding.
4. calculate a time-decay score from the age of the post.
5. Use a bounded authenticity heuristic based primarily on post text. Never use public reaction counts as a popularity signal.
6. Normalize every signal to a `0..1` range.
7. Combine the signals with documented weights and sort by final score.
8. Apply a deterministic tie-breaker using `created_at` and `id`, then paginate.

### 8.2 Initial Weighting

```text
final_score =
    (0.30 * authenticity_score) +
    (0.30 * relationship_score) +
    (0.25 * semantic_similarity) +
    (0.15 * recency_score)
```

Weights are configuration, not hard-coded business truth. They should be tuned with product feedback and offline evaluation data.

### 8.3 Interaction Weights

```text
view     = 1
reaction = 3
reply    = 5
```

Relationship signals decay over time and are normalized to prevent a very active relationship from dominating every other signal. Global counts do not affect ranking.

### 8.4 Exact Signal Formulas

```text
interaction_decay = 2 ^ (-interaction_age_days / 30)
raw_relationship = Σ(interaction_weight * interaction_decay)
relationship = raw_relationship / (raw_relationship + 10)

semantic = (cosine_similarity(user_interest, post_embedding) + 1) / 2
recency = 2 ^ (-post_age_days / 7)
```

If the user has no interest vector or the post has no embedding, semantic relevance is neutral at `0.5`. The interest vector is the stored profile when available; otherwise it is a weighted mean of embeddings from recently interacted-with posts. All signals are clamped to `0..1`.

### 8.5 Implemented Pseudocode

```text
user_profile = get_or_build_interest_profile(current_user)
candidates = posts_created_within(90_days)

for post in candidates:
    authenticity = clamp(post.authenticity_score, 0, 1)
    relationship = normalized_decayed_interactions(current_user, post.author)
    relevance = normalized_cosine_similarity(user_profile, post.embedding)
    recency = 2 ^ (-post.age_days / 7)

    post.score =
        0.30 * authenticity +
        0.30 * relationship +
        0.25 * relevance +
        0.15 * recency

ranked = candidates.order_by(score DESC, created_at DESC, id DESC)
return paginate_in_memory(ranked, 20)
```

Candidate posts are restricted to the most recent 500 posts within 90 days. The cap bounds memory and request time for this prototype. Production retrieval would use pgvector and relational preselection before application-level reranking.

## 9. Authenticity Signal: Honest Prototype Scope

"Authenticity" is subjective and cannot reliably be inferred from a single post. For this prototype, the score will be a transparent heuristic rather than an opaque claim about whether a person is genuine.

Possible inputs include:

- Conversational first-person text.
- Text specificity and sufficient length.
- Reduced score for repeated promotional patterns, excessive links, or excessive hashtags.
- A small neutral adjustment for an image rather than assuming that no image is automatically authentic.

In production, this signal would require user research, fairness review, abuse analysis, opt-out controls, and careful monitoring. It should not punish writing style, language proficiency, accessibility tools, or users who enjoy polished photography.

## 10. Embedding and Search Design Outline

- The Python service loads the model once at process start.
- `POST /embed` accepts a bounded text string and returns a 384-dimensional vector plus the model identifier.
- Laravel validates and calls the private service with a short timeout.
- Both stored posts and search queries use the same model and normalization settings.
- Search orders by cosine distance and returns the best 10 accessible posts.
- PostgreSQL uses the pgvector `<=>` cosine-distance operator so its HNSW index can support nearest-neighbor retrieval. SQLite tests use the equivalent PHP cosine formula.
- The service is not exposed publicly in production; only Laravel can reach it.
- Model changes require versioning and background re-embedding.

## 11. React Native Feed Screen

- A search bar with debounced requests.
- A `FlatList` showing avatar placeholder, username, body, relative time, and reaction control.
- Infinite scrolling using the Laravel pagination response.
- Inline semantic search results; clearing search restores the cached feed.
- Separate initial-loading, pagination-loading, empty, no-results, and error states.
- Optimistic reaction feedback with rollback if the request fails.
- A small API client layer and typed request/response models rather than networking directly inside visual components.

The implemented `useFeed` hook separates network/state behavior from rendering. It automatically obtains a development Sanctum token, loads page one, appends later pages without duplicate IDs, debounces search by 400 ms, aborts stale search requests, and applies optimistic reactions with rollback. Tokens remain in memory for the assessment; production must use an explicit login flow and secure device storage.

The final screen uses a responsive editorial layout with a branded hero, focused search state, feed skeletons, public-author avatars, semantic-match badges, real remote images with graceful fallback, and accessible pressed/loading feedback. It deliberately avoids visible follower, like, or popularity counts.

The production-polish pass added shimmer placeholders, distinct empty/search/error illustrations, five-line post clamping with animated expansion, minimum 44-point interactive targets, subtle native-driver motion, memoized post cards, and bounded `FlatList` rendering. The final title and subtitle—“Real Connections” and “Show up as you are.”—express the brief without explaining the ranking algorithm as marketing copy.

The mobile app never receives database credentials. For physical-device development it calls Laravel through the laptop's LAN or hotspot address; Laravel is the only component that connects to Neon.

## 12. Security and Reliability Outline

- Sanctum tokens remain in memory for this assessment; production must use Keychain/Keystore-backed secure storage.
- Laravel Form Requests validate every payload and query parameter.
- Rate limits for login, post creation, search, and interaction logging.
- Parameterized SQL for vector and ranking queries.
- Bounded post/query length and HTTP timeouts for the embedding service.
- No secrets committed; `.env.example` documents required configuration.
- Consistent validation and service-failure responses; production should add correlation/request identifiers.
- Health checks for Laravel, PostgreSQL/pgvector, and the embedding service.

## 13. Implemented Testing Strategy

The automated suite covers:

1. Authenticated post creation stores the post and an embedding.
2. The feed requires authentication, returns 20 items per page, and ranks a stronger relationship above an otherwise equivalent weaker one.
3. Semantic search returns no more than 10 results in similarity order.
4. Interaction validation rejects unsupported types.
5. A user cannot create a post with invalid input.

The final backend suite passes **33 tests with 121 assertions**, including authentication, schema, post creation, embedding failures, feed ranking, pagination, interaction idempotency, semantic search, authenticity scoring, and cosine similarity. Laravel Pint also passes.

The mobile project passes strict TypeScript checking, Expo Doctor, and an Android production export. The four raw SQL challenge queries were executed read-only against Neon; D1 and D2 returned seed data, while D3 and D4 correctly returned empty sets for a dataset without viral or spam behavior.

Manual end-to-end verification confirmed 6 users, 36 realistic synthetic posts with embeddings, 27 interactions, a 20-item first feed page, a 16-item second page, and 10 semantic results for `funny travel stories`.

## 14. Observability Outline

- Log embedding latency and failures without logging private post text.
- Log feed/query duration and number of candidates considered.
- Record the ranking formula version with debug output in development.
- In production, monitor search success, empty-result rate, feed latency, and interaction diversity—not raw engagement optimization.

## 15. Trade-Offs

| Decision | Benefit | Cost / Risk |
|---|---|---|
| Synchronous post embedding | Simple and immediately searchable | Post creation depends on Python service availability |
| pgvector | One datastore and transactional consistency | Dedicated vector services may scale ANN retrieval independently |
| Heuristic authenticity | Transparent and deliverable | Cannot prove that content is genuinely authentic |
| Stored or derived user profile | Fast reads when stored; meaningful cold-start fallback | Derived profiles add work to a feed request |
| PHP reranking of 500 candidates | Explainable and straightforward to test | Must become database/vector retrieval plus reranking at scale |
| Weighted formula | Explainable and testable | Requires tuning and may encode product bias |
| Page-based pagination | Matches brief and Laravel defaults | Ranking changes can create duplicates between page requests |

Cursor-based pagination and asynchronous embedding/profile updates would be preferable for a production feed, but page-based pagination is retained because the assessment explicitly asks for paginated results and the client demonstration is small.

## 16. AI-Assisted Development

**OpenAI Codex** was used as an agentic implementation partner throughout the assessment. Concrete contributions included:

- Reading and decomposing the brief into architecture, backend, mobile, SQL, and submission milestones.
- Drafting the initial architecture/TSD and tracing the frontend-to-backend function flow.
- Scaffolding and refining Laravel services, requests, resources, tests, Expo components, and raw SQL queries.
- Running local verification and iterating from evidence—for example diagnosing the missing PHP PostgreSQL driver, stale Metro/LAN addresses, null seed embeddings, and a broken Laravel development-server process.
- Reviewing Expo 57, React Native, Laravel, pgvector, and Neon integration details against primary documentation.
- Performing repeated UI polish passes while preserving API, navigation, pagination, and authentication behavior.

Human responsibility remained with Jivan Paratpure: choosing the product direction, approving trade-offs and copy, supplying and rotating infrastructure credentials, evaluating the mobile result on a physical device, and deciding what entered the final branches. AI-generated changes were inspected, type-checked, tested, bundled, and corrected rather than accepted without verification.

## 17. Implementation Status

### Milestone 1 — Foundation — Complete

- Scaffold Laravel, React Native, Python service, PostgreSQL, and pgvector.
- Add environment examples and local setup documentation.
- Create migrations, models, factories, and seed data.

### Milestone 2 — Backend — Complete

- Configure Sanctum login/logout.
- Implement post creation and embedding generation.
- Implement interaction logging and relationship aggregation.
- Implement personalized feed query and semantic search.

### Milestone 3 — Mobile — Complete

- Implement typed API client and authentication configuration.
- Build feed cards and all list states.
- Add pagination, debounced search, and reactions.

### Milestone 4 — Quality and Submission — In Progress

- Add critical backend tests and raw SQL challenge queries.
- Run formatters, static checks, and tests.
- Finalize this document based on actual implementation. **Complete.**
- Complete README and verify clean setup. **Complete.**
- Record the mandatory demonstration video. **Remaining.**

## 18. Resolved Decisions and Production Follow-Ups

- `pgvector/pgvector` Laravel integration provides vector column casting, while parameterized SQL performs PostgreSQL cosine ordering.
- Authenticity is implemented as a transparent text heuristic with focused unit coverage; it is not represented as a truth detector.
- Interest vectors use a stored profile when available and otherwise derive synchronously from up to 200 recent interactions.
- Natural-language search is semantic, but date phrases such as “last week” are not converted into structured SQL filters in this one-day scope.
- Page-based pagination matches the brief. Production should use cursor/snapshot pagination to make ordering stable while ranking inputs change.
- Neon is verified as the hosted PostgreSQL/pgvector database. A pooled connection and deployed API would reduce development-network and cold-start latency.
- PostgreSQL seeding generates real embeddings synchronously for a reproducible demonstration. At production scale, fixture generation and post embedding should move to resumable background jobs rather than making seeding depend on Python availability.

## 19. Submission Checklist

- [x] Architecture reflects the code that was actually built.
- [x] Database schema, indexes, and migrations agree.
- [x] API endpoints, validation, authentication, and response behavior are documented.
- [x] Ranking formulas and cold-start behavior are fully specified.
- [x] Three or more critical tests pass.
- [x] `/sql/queries.sql` contains D1–D4.
- [x] AI usage is accurate and specific.
- [x] Trade-offs and incomplete items are disclosed.
- [x] README contains reproducible setup steps and `.env.example` details.
- [ ] Demonstration video explains architecture and shows all required features.
