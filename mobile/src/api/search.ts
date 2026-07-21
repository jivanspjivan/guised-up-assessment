import { apiRequest } from './client';
import type { CollectionResponse, Post } from '../types/api';

export function searchPosts(query: string, signal?: AbortSignal) {
  return apiRequest<CollectionResponse<Post>>(
    `/search?q=${encodeURIComponent(query)}`,
    { signal },
  );
}
