import { User, PaginatedResponse, AlphabetStat } from '../types';

const API_BASE_URL = '/api';

/**
 * API Service: Centralized HTTP client for backend communication
 * 
 * Features:
 * - Type-safe API calls
 * - Error handling
 * - Request cancellation support
 */

export interface FetchUsersParams {
  cursor?: number;
  limit?: number;
  startsWith?: string;
  signal?: AbortSignal;
}

export const api = {
  /**
   * Fetch paginated users
   * 
   * @param params - Pagination parameters
   * @returns Paginated user response
   */
  async fetchUsers(params: FetchUsersParams): Promise<PaginatedResponse<User>> {
    const queryParams = new URLSearchParams();
    
    if (params.cursor !== undefined) {
      queryParams.append('cursor', params.cursor.toString());
    }
    if (params.limit !== undefined) {
      queryParams.append('limit', params.limit.toString());
    }
    if (params.startsWith) {
      queryParams.append('startsWith', params.startsWith);
    }

    const response = await fetch(`${API_BASE_URL}/users?${queryParams}`, {
      signal: params.signal,
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch users: ${response.statusText}`);
    }

    return response.json();
  },

  /**
   * Fetch alphabet statistics for A-Z navigation
   */
  async fetchAlphabetStats(): Promise<AlphabetStat[]> {
    const response = await fetch(`${API_BASE_URL}/alphabet-stats`);

    if (!response.ok) {
      throw new Error(`Failed to fetch alphabet stats: ${response.statusText}`);
    }

    return response.json();
  },

  /**
   * Health check
   */
  async checkHealth(): Promise<{ status: string; totalUsers: number }> {
    const response = await fetch(`${API_BASE_URL}/health`);

    if (!response.ok) {
      throw new Error(`Health check failed: ${response.statusText}`);
    }

    return response.json();
  },
};
