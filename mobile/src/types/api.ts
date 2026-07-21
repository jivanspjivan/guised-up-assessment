export type User = {
  id: number;
  name: string;
  username: string;
  email?: string;
};

export type RankingBreakdown = {
  total: number;
  authenticity: number;
  relationship: number;
  semantic: number;
  recency: number;
};

export type Post = {
  id: number;
  text: string;
  image_url: string | null;
  author: User;
  created_at: string;
  ranking?: RankingBreakdown;
  similarity?: number;
};

export type PaginationMeta = {
  current_page: number;
  last_page: number;
  per_page: number;
  total: number;
};

export type PaginatedResponse<T> = {
  data: T[];
  meta: PaginationMeta;
};

export type CollectionResponse<T> = {
  data: T[];
};

export type LoginResponse = {
  data: {
    user: User;
    token: string;
    token_type: 'Bearer';
  };
};

export type InteractionResponse = {
  data: {
    id: number;
    post_id: number;
    user_id: number;
    type: 'view' | 'reply' | 'reaction';
    created_at: string;
  };
};
