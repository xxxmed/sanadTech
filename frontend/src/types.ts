/**
 * Core type definitions matching backend API
 */

export interface User {
  id: number;
  username: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  nextCursor: number | null;
  hasMore: boolean;
  totalCount?: number;
}

export interface AlphabetStat {
  letter: string;
  count: number;
}
