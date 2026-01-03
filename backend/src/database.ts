import { Pool, PoolClient, QueryResult, QueryResultRow } from 'pg';
import * as dotenv from 'dotenv';

dotenv.config();

/**
 * PostgreSQL Database Connection Pool
 * 
 * Performance optimizations:
 * - Connection pooling for efficient resource usage
 * - Prepared statements for query performance
 * - Automatic reconnection on failure
 * - Idle connection timeout
 */
class Database {
  private pool: Pool;
  private static instance: Database;

  private constructor() {
    this.pool = new Pool({
      host: process.env.DB_HOST ,
      port: parseInt(process.env.DB_PORT || '5432'),
      database: process.env.DB_NAME ,
      user: process.env.DB_USER ,
      password: process.env.DB_PASSWORD ,
      max: parseInt(process.env.DB_POOL_MAX || '20'), // Maximum pool size
      min: parseInt(process.env.DB_POOL_MIN || '4'),
      idleTimeoutMillis: parseInt(process.env.DB_POOL_IDLE_TIMEOUT || '30000'),
      connectionTimeoutMillis: 2000,
    });

    // Handle pool errors
    this.pool.on('error', (err) => {
      console.error('Unexpected database pool error:', err);
    });

    // Log pool connection events in development
    if (process.env.NODE_ENV === 'development') {
      this.pool.on('connect', () => {
        console.log('🔗 Database pool connection established');
      });
    }
  }

  /**
   * Singleton pattern to ensure single pool instance
   */
  public static getInstance(): Database {
    if (!Database.instance) {
      Database.instance = new Database();
    }
    return Database.instance;
  }

  /**
   * Execute a query with optional parameters
   * 
   * @param text - SQL query string
   * @param params - Query parameters (prevents SQL injection)
   * @returns Query result
   */
  public async query<T extends QueryResultRow = any>(text: string, params?: any[]): Promise<QueryResult<T>> {
    const start = Date.now();
    try {
      const result = await this.pool.query<T>(text, params);
      const duration = Date.now() - start;
      
      if (process.env.NODE_ENV === 'development') {
        console.log(`⚡ Query executed in ${duration}ms`);
      }
      
      return result;
    } catch (error) {
      console.error('Database query error:', error);
      throw error;
    }
  }

  /**
   * Get a client from the pool for transaction support
   */
  public async getClient(): Promise<PoolClient> {
    return await this.pool.connect();
  }

  /**
   * Close all connections in the pool
   */
  public async close(): Promise<void> {
    await this.pool.end();
    console.log('🔒 Database pool closed');
  }

  /**
   * Test database connection
   */
  public async testConnection(): Promise<boolean> {
    try {
      const result = await this.query('SELECT NOW()');
      console.log('✅ Database connection successful');
      return true;
    } catch (error) {
      console.error('❌ Database connection failed:', error);
      return false;
    }
  }

  /**
   * Get pool statistics
   */
  public getPoolStats() {
    return {
      totalCount: this.pool.totalCount,
      idleCount: this.pool.idleCount,
      waitingCount: this.pool.waitingCount,
    };
  }
}

export const db = Database.getInstance();
