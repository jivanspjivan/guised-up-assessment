# Function and File Flow

This document follows each user action from the React Native application to Laravel, Python, PostgreSQL, and back to the UI.

## 1. Create Post Flow

The React Native post composer will be added during the mobile feature. Its API client should call the already implemented backend contract.

```text
React Native post form
  ↓ calls createPost(payload)
mobile/src/api/posts.ts                         (future mobile file)
  ↓ HTTP POST /api/posts + Bearer token
backend/routes/api.php
  ↓ matches Route::post('/posts', ...)
Laravel auth:sanctum middleware
  ↓ authenticates token and attaches User to Request
backend/app/Http/Requests/Posts/StorePostRequest.php
  ↓ StorePostRequest::rules()
  ↓ validates text and optional image_url
backend/app/Http/Controllers/Api/PostController.php
  ↓ PostController::store()
  ├─ calls AuthenticityScorer::score()
  │    backend/app/Services/Posts/AuthenticityScorer.php
  │
  ├─ calls EmbeddingClient::embed()
  │    backend/app/Services/Embeddings/EmbeddingClient.php
  │      ↓ HTTP POST /embed
  │    embedding-service/app/main.py
  │      ↓ embed()
  │      ↓ get_model().encode()
  │      ↓ returns 384 floats + model name
  │
  └─ calls User::posts()->create()
       backend/app/Models/User.php
       backend/app/Models/Post.php
         ↓ INSERT
       PostgreSQL posts table

backend/app/Http/Resources/PostResource.php
  ↓ PostResource::toArray()
Laravel returns HTTP 201 JSON
  ↓
React Native inserts the returned post into its UI state
```

### Important failure behavior

`EmbeddingClient::embed()` runs before `User::posts()->create()`. If the Python service is unavailable, times out, returns a non-success response, or returns a vector other than 384 dimensions, `EmbeddingServiceException` produces HTTP `503`. No post is inserted.

### Request

```json
{
  "text": "I got lost during my first solo trip, but someone helped me find the station.",
  "image_url": "https://example.com/trip.jpg"
}
```

### Successful response

```json
{
  "data": {
    "id": 26,
    "text": "I got lost during my first solo trip, but someone helped me find the station.",
    "image_url": "https://example.com/trip.jpg",
    "authenticity_score": 0.72,
    "embedding_model": "sentence-transformers/all-MiniLM-L6-v2",
    "author": {
      "id": 1,
      "name": "Jivan Paratpure",
      "username": "jivan",
      "email": "jivan@example.com"
    },
    "created_at": "2026-07-21T12:00:00.000000Z",
    "updated_at": "2026-07-21T12:00:00.000000Z"
  }
}
```

The embedding itself is intentionally excluded from the response because sending 384 numbers to the phone is unnecessary.

## 2. Interaction Flow

```text
React Native post card
  ↓ user views, replies, or taps reaction
mobile/src/api/interactions.ts                  (future mobile file)
  ↓ HTTP POST /api/interactions + Bearer token
backend/routes/api.php
  ↓ matches Route::post('/interactions', ...)
Laravel auth:sanctum middleware
  ↓ authenticates user
backend/app/Http/Requests/Interactions/StoreInteractionRequest.php
  ↓ StoreInteractionRequest::rules()
  ↓ validates post_id exists and type is view/reply/reaction
backend/app/Http/Controllers/Api/InteractionController.php
  ↓ InteractionController::store()
  ├─ reaction → User::interactions()->firstOrCreate()
  └─ view/reply → User::interactions()->create()
       ↓
backend/app/Models/Interaction.php
       ↓ INSERT or SELECT existing reaction
PostgreSQL interactions table
       ↓
backend/app/Http/Resources/InteractionResource.php
       ↓ InteractionResource::toArray()
Laravel returns JSON
  ↓
React Native updates the post card state
```

### Why reactions and views behave differently

- A reaction is idempotent. The first request creates it and returns `201`; repeating the same request returns the existing interaction with `200`.
- Views and replies represent events. Repeating them creates another row and returns `201`.
- PostgreSQL also has a partial unique index for reactions, protecting against two simultaneous duplicate requests.

### Request

```json
{
  "post_id": 12,
  "type": "reaction"
}
```

### Response

```json
{
  "data": {
    "id": 42,
    "post_id": 12,
    "user_id": 1,
    "type": "reaction",
    "created_at": "2026-07-21T12:05:00.000000Z"
  }
}
```

## 3. Authentication Before Both Flows

```text
React Native login screen
  ↓ POST /api/login
backend/routes/api.php
  ↓ AuthController::login()
backend/app/Http/Requests/Auth/LoginRequest.php
  ↓ validates credentials
backend/app/Http/Controllers/Api/AuthController.php
  ↓ verifies password
  ↓ User::createToken()
Sanctum personal_access_tokens table
  ↓
Bearer token returned to React Native
  ↓
React Native sends Authorization: Bearer <token> on protected calls
```

## 4. Personalized Feed Flow

```text
mobile/src/screens/FeedScreen.tsx
  ↓ useFeed() calls fetchFeed(page)
mobile/src/api/feed.ts
  ↓ GET /api/feed?page=1 + Bearer token
backend/routes/api.php
  ↓ FeedController::index()
backend/app/Http/Requests/Feed/FeedRequest.php
  ↓ validates page is a positive integer
backend/app/Services/Feed/PersonalizedFeed.php
  ├─ RelationshipDepthCalculator::forUser()
  │    ↓ weights views=1, reactions=3, replies=5
  │    ↓ older interactions gradually lose strength
  ├─ UserInterestResolver::forUser()
  │    ↓ loads stored interest vector or derives one from interactions
  ├─ loads at most 500 posts from the last 90 days
  └─ FeedRanker::score() for every candidate
       ├─ 30% authenticity
       ├─ 30% relationship
       ├─ 25% semantic similarity
       └─ 15% recency
         ↓
sort by total score, creation time, and post ID
  ↓ paginate 20 posts
backend/app/Http/Resources/FeedPostResource.php
  ↓ returns posts + ranking breakdown + pagination metadata
FeedScreen FlatList
  ↓ displays page and requests the next page near the bottom
```

Relationship depth is calculated per author, not per globally popular post. For example, if Jivan recently replies to Maya several times, Maya's posts receive a stronger relationship signal only in Jivan's feed.

## 5. Semantic Search Flow

```text
mobile/src/components/SearchBar.tsx
  ↓ useFeed() waits 400ms after typing
  ↓ calls searchPosts(query)
mobile/src/api/search.ts
  ↓ GET /api/search?q=funny travel stories + Bearer token
backend/routes/api.php
  ↓ auth:sanctum + throttle:30,1
  ↓ SearchController::index()
backend/app/Http/Requests/Search/SearchRequest.php
  ↓ trims query and validates 2–500 characters
backend/app/Services/Embeddings/EmbeddingClient.php
  ↓ POST /embed with query text
embedding-service/app/main.py
  ↓ embed() creates the 384-number query vector
backend/app/Services/Search/SemanticPostSearch.php
  ↓ PostgreSQL: embedding <=> query_vector
  ↓ excludes posts without embeddings
  ↓ orders by cosine distance, then creation time and ID
  ↓ limits results to 10
backend/app/Http/Resources/SearchResultResource.php
  ↓ returns post, public author, and normalized similarity
mobile/src/screens/FeedScreen.tsx
  ↓ replaces the inline list with search results
```

The SQLite test environment cannot run pgvector, so `SemanticPostSearch` has a bounded in-memory fallback using `CosineSimilarity::normalized()`. Feed ranking reuses the same cosine service, preventing the feed and search features from calculating semantic closeness differently.

### Mobile reaction call

```text
mobile/src/components/PostCard.tsx
  ↓ user taps “Feel this”
mobile/src/hooks/useFeed.ts
  ↓ marks the post reacted immediately
mobile/src/api/interactions.ts
  ↓ POST /api/interactions
Laravel interaction flow (section 2)
  ↓ success keeps the optimistic state
  ↓ failure removes it and shows an inline error
```

## 6. Relevant Configuration

- `backend/config/services.php` supplies the embedding URL, timeout, and required dimensions.
- `backend/.env.example` documents the configurable values.
- `backend/app/Exceptions/EmbeddingServiceException.php` converts embedding failures into safe `503` JSON responses.
- `backend/routes/api.php` is the central map from URLs to controller functions.
- `backend/tests/Feature/Posts/CreatePostTest.php` verifies the complete Laravel post flow with a mocked Python response.
- `backend/tests/Feature/Interactions/CreateInteractionTest.php` verifies interaction validation, repeatable events, and idempotent reactions.
- `backend/config/feed.php` contains all feed weights, decay periods, limits, and interaction values.
- `backend/tests/Feature/Feed/PersonalizedFeedTest.php` verifies relationship, semantic, recency, age filtering, authentication, and pagination behavior.
- `backend/config/search.php` defines the 10-result limit and bounded SQLite fallback.
- `backend/tests/Feature/Search/SemanticSearchTest.php` verifies semantic ordering, the result limit, validation, authentication, author privacy, and embedding failures.
