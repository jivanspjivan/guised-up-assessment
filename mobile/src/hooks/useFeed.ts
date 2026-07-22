import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import { ApiError } from '../api/client';
import { fetchFeed } from '../api/feed';
import { createReaction } from '../api/interactions';
import { searchPosts } from '../api/search';
import type { Post } from '../types/api';
import { useDebouncedValue } from './useDebouncedValue';

function messageFrom(error: unknown): string {
  if (error instanceof ApiError) {
    return error.message;
  }

  if (error instanceof TypeError) {
    return 'Cannot reach the server. Check the API address and your connection.';
  }

  return 'Something went wrong. Please try again.';
}

function mergeUnique(existing: Post[], incoming: Post[]): Post[] {
  const posts = new Map(existing.map((post) => [post.id, post]));
  incoming.forEach((post) => posts.set(post.id, post));

  return [...posts.values()];
}

export function useFeed() {
  const [feedPosts, setFeedPosts] = useState<Post[]>([]);
  const [searchResults, setSearchResults] = useState<Post[]>([]);
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(0);
  const [hasMore, setHasMore] = useState(true);
  const [initialLoading, setInitialLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [searchLoading, setSearchLoading] = useState(false);
  const [feedError, setFeedError] = useState<string | null>(null);
  const [searchError, setSearchError] = useState<string | null>(null);
  const [reactionError, setReactionError] = useState<string | null>(null);
  const [reactedPostIds, setReactedPostIds] = useState<Set<number>>(new Set());
  const [pendingReactionIds, setPendingReactionIds] = useState<Set<number>>(new Set());
  const [searchRetry, setSearchRetry] = useState(0);
  const loadingPageRef = useRef(false);
  const debouncedQuery = useDebouncedValue(query.trim(), 400);
  const isSearchMode = debouncedQuery.length >= 2;

  const loadFirstPage = useCallback(async (isRefresh = false) => {
    if (loadingPageRef.current) {
      return;
    }

    loadingPageRef.current = true;
    setFeedError(null);
    isRefresh ? setRefreshing(true) : setInitialLoading(true);

    try {
      const response = await fetchFeed(1);
      setFeedPosts(response.data);
      setPage(response.meta.current_page);
      setHasMore(response.meta.current_page < response.meta.last_page);
      setFeedError(null);
    } catch (error) {
      setFeedError(messageFrom(error));
    } finally {
      loadingPageRef.current = false;
      setInitialLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    void loadFirstPage();
  }, [loadFirstPage]);

  useEffect(() => {
    if (!isSearchMode) {
      setSearchResults([]);
      setSearchError(null);
      setSearchLoading(false);

      return;
    }

    const controller = new AbortController();
    setSearchLoading(true);
    setSearchError(null);

    void searchPosts(debouncedQuery, controller.signal)
      .then((response) => {
        setSearchResults(response.data);
        setSearchError(null);
      })
      .catch((error: unknown) => {
        if (error instanceof Error && error.name === 'AbortError') {
          return;
        }

        setSearchResults([]);
        setSearchError(messageFrom(error));
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setSearchLoading(false);
        }
      });

    return () => controller.abort();
  }, [debouncedQuery, isSearchMode, searchRetry]);

  const loadMore = useCallback(async () => {
    if (isSearchMode || !hasMore || loadingPageRef.current || initialLoading) {
      return;
    }

    loadingPageRef.current = true;
    setLoadingMore(true);
    setFeedError(null);

    try {
      const response = await fetchFeed(page + 1);
      setFeedPosts((current) => mergeUnique(current, response.data));
      setPage(response.meta.current_page);
      setHasMore(response.meta.current_page < response.meta.last_page);
      setFeedError(null);
    } catch (error) {
      setFeedError(messageFrom(error));
    } finally {
      loadingPageRef.current = false;
      setLoadingMore(false);
    }
  }, [hasMore, initialLoading, isSearchMode, page]);

  const reactToPost = useCallback(
    async (postId: number) => {
      if (pendingReactionIds.has(postId) || reactedPostIds.has(postId)) {
        return;
      }

      setReactionError(null);
      setReactedPostIds((current) => new Set(current).add(postId));
      setPendingReactionIds((current) => new Set(current).add(postId));

      try {
        await createReaction(postId);
      } catch (error) {
        setReactedPostIds((current) => {
          const next = new Set(current);
          next.delete(postId);
          return next;
        });
        setReactionError(messageFrom(error));
      } finally {
        setPendingReactionIds((current) => {
          const next = new Set(current);
          next.delete(postId);
          return next;
        });
      }
    },
    [pendingReactionIds, reactedPostIds],
  );

  const trimmedQuery = query.trim();
  const waitingForDebounce = trimmedQuery.length >= 2 && trimmedQuery !== debouncedQuery;

  return {
    posts: isSearchMode ? searchResults : feedPosts,
    query,
    setQuery,
    isSearchMode,
    initialLoading: initialLoading && feedPosts.length === 0,
    refreshing,
    loadingMore,
    searchLoading: searchLoading || waitingForDebounce,
    error: isSearchMode ? searchError : feedError,
    reactionError,
    reactedPostIds,
    pendingReactionIds,
    hasMore,
    loadMore,
    refresh: () => loadFirstPage(true),
    retry: () => {
      if (isSearchMode) {
        setSearchRetry((value) => value + 1);
      } else {
        void loadFirstPage();
      }
    },
    reactToPost,
    resultLabel: useMemo(() => {
      if (!isSearchMode) {
        return null;
      }

      return `${searchResults.length} semantic ${searchResults.length === 1 ? 'match' : 'matches'}`;
    }, [isSearchMode, searchResults.length]),
  };
}
