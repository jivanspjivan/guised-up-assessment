import { apiRequest } from './client';
import type { PaginatedResponse, Post } from '../types/api';

export function fetchFeed(page: number, signal?: AbortSignal) {
  return apiRequest<PaginatedResponse<Post>>(`/feed?page=${page}`, { signal });
}
