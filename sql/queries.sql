-- Guised Up take-home assessment: Part D — SQL Challenge
-- Dialect: PostgreSQL 17
--
-- Notes:
-- - interactions.type is one of: view, reply, reaction.
-- - D2 uses the positional parameter $1 for the authenticated user_id.
-- - COUNT(*) returns bigint in PostgreSQL, which is appropriate for activity totals.

-- D1
-- Return the 10 most active users in the last 7 days, ranked by their
-- total views, replies, and reactions.
SELECT
    u.id AS user_id,
    u.name,
    u.username,
    u.email,
    COUNT(*) AS total_interactions
FROM interactions AS i
INNER JOIN users AS u
    ON u.id = i.user_id
WHERE i.created_at >= CURRENT_TIMESTAMP - INTERVAL '7 days'
  AND i.type IN ('view', 'reply', 'reaction')
GROUP BY u.id, u.name, u.username, u.email
ORDER BY total_interactions DESC, u.id ASC
LIMIT 10;

-- D2
-- For user_id $1, rank other users by how often the target user interacted
-- with their posts. Return those authors' posts from the last 30 days in
-- relationship-frequency order, with newest posts first for equal frequency.
WITH relationship_frequency AS (
    SELECT
        source_post.user_id AS author_id,
        COUNT(*) AS interaction_count
    FROM interactions AS i
    INNER JOIN posts AS source_post
        ON source_post.id = i.post_id
    WHERE i.user_id = $1
      AND source_post.user_id <> $1
    GROUP BY source_post.user_id
)
SELECT
    p.id AS post_id,
    p.user_id AS author_id,
    u.username AS author_username,
    p.body,
    p.image_url,
    p.created_at,
    rf.interaction_count
FROM relationship_frequency AS rf
INNER JOIN users AS u
    ON u.id = rf.author_id
INNER JOIN posts AS p
    ON p.user_id = rf.author_id
WHERE p.created_at >= CURRENT_TIMESTAMP - INTERVAL '30 days'
ORDER BY rf.interaction_count DESC, p.created_at DESC, p.id DESC;

-- D3
-- Find posts with more than 100 views and no reactions.
SELECT
    p.id AS post_id,
    p.user_id AS author_id,
    COUNT(*) FILTER (WHERE i.type = 'view') AS view_count,
    p.created_at
FROM posts AS p
INNER JOIN interactions AS i
    ON i.post_id = p.id
WHERE i.type IN ('view', 'reaction')
GROUP BY p.id, p.user_id, p.created_at
HAVING COUNT(*) FILTER (WHERE i.type = 'view') > 100
   AND COUNT(*) FILTER (WHERE i.type = 'reaction') = 0
ORDER BY view_count DESC, p.created_at DESC, p.id ASC;

-- D4
-- Detect users who created more than 20 posts in the last 24 hours.
SELECT
    u.id AS user_id,
    u.email,
    COUNT(*) AS post_count
FROM posts AS p
INNER JOIN users AS u
    ON u.id = p.user_id
WHERE p.created_at >= CURRENT_TIMESTAMP - INTERVAL '24 hours'
GROUP BY u.id, u.email
HAVING COUNT(*) > 20
ORDER BY post_count DESC, u.id ASC;
