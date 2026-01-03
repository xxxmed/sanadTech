/**
 * Core type definitions for the user listing system
 */

export interface User {
  id: number;
  username: string;
}

export interface PaginationParams {
  cursor?: number;
  limit: number;
  startsWith?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  nextCursor: number | null;
  hasMore: boolean;
  totalCount?: number;
}

/**
 * Index entry for efficient alphabet-based lookups
 * Maps first letter to array of user IDs
 */
export interface AlphabetIndex {
  [key: string]: number[]; // letter -> array of user IDs
}
