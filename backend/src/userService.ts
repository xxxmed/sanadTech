import { UserRepository } from './userRepository';
import { PaginationParams, PaginatedResponse, User } from './types';

/**
 * UserService: Business logic layer for user operations (PostgreSQL version)
 * 
 * Responsibilities:
 * - Input validation
 * - Pagination logic
 * - Business rules enforcement
 * 
 * Updated to use PostgreSQL via UserRepository
 */
export class UserService {
  private repository: UserRepository;
  private readonly DEFAULT_LIMIT = 50;
  private readonly MAX_LIMIT = 200; // Prevent excessive data transfer

  constructor() {
    this.repository = new UserRepository();
  }

  /**
   * Initialize the service (PostgreSQL version)
   * No file loading needed - data is in database
   */
  public async initialize(): Promise<void> {
    // Check if database has users
    const isEmpty = await this.repository.isEmpty();
    if (isEmpty) {
      console.warn('⚠️  Database is empty. Run migration to load users: npm run migrate');
    } else {
      const total = await this.repository.getTotalUsers();
      console.log(`✅ Database initialized with ${total.toLocaleString()} users`);
    }
  }

  /**
   * Get paginated users with optional filtering
   * 
   * Performance characteristics with PostgreSQL:
   * - Without filter: O(log n) to locate start position, O(k) to extract k records
   * - With letter filter: O(log n) to locate letter group, O(k) to extract k records
   * - Query time: ~10-20ms at 10M records
   * 
   * @param params - Pagination parameters
   * @returns Paginated response with users
   */
  public async getUsers(params: PaginationParams): Promise<PaginatedResponse<User>> {
    // Input validation and sanitization
    const cursor = params.cursor || 0;
    let limit = params.limit || this.DEFAULT_LIMIT;
    
    // Enforce maximum limit to prevent abuse
    if (limit > this.MAX_LIMIT) {
      limit = this.MAX_LIMIT;
    }

    // Validate cursor (must be non-negative)
    if (cursor < 0) {
      throw new Error('Cursor must be non-negative');
    }

    // Validate startsWith (must be single letter A-Z if provided)
    if (params.startsWith) {
      const letter = params.startsWith.toUpperCase();
      if (!/^[A-Z]$/.test(letter)) {
        throw new Error('startsWith must be a single letter A-Z');
      }
      params.startsWith = letter;
    }

    // Fetch data from repository (PostgreSQL)
    const result = await this.repository.getUsers(cursor, limit, params.startsWith);

    return {
      data: result.data,
      nextCursor: result.nextCursor,
      hasMore: result.hasMore,
      totalCount: result.totalCount,
    };
  }

  /**
   * Get alphabet statistics for navigation menu
   */
  public async getAlphabetStats() {
    return await this.repository.getAlphabetStats();
  }

  /**
   * Get total user count
   */
  public async getTotalUsers(): Promise<number> {
    return await this.repository.getTotalUsers();
  }

 
}

