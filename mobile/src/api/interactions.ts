import { apiRequest } from './client';
import type { InteractionResponse } from '../types/api';

export function createReaction(postId: number) {
  return apiRequest<InteractionResponse>('/interactions', {
    method: 'POST',
    body: JSON.stringify({ post_id: postId, type: 'reaction' }),
  });
}
