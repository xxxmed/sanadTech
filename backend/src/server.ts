import express, { Request, Response } from 'express';
import cors from 'cors';
import { UserService } from './userService';
import { db } from './database';

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());

// Initialize user service
const userService = new UserService();

/**
 * Health check endpoint
 */
app.get('/api/health', async (req: Request, res: Response) => {
  try {
    const totalUsers = await userService.getTotalUsers();
    const dbStats = db.getPoolStats();
    
    res.json({
      status: 'ok',
      timestamp: new Date().toISOString(),
      totalUsers,
      database: {
        connected: true,
        pool: dbStats,
      },
    });
  } catch (error) {
    res.status(503).json({
      status: 'error',
      message: 'Service unavailable',
    });
  }
});

/**
 * Main endpoint: Get paginated users
 * 
 * Query parameters:
 * - cursor: Starting position (default: 0)
 * - limit: Number of records to return (default: 50, max: 200)
 * - startsWith: Filter by first letter (A-Z)
 * 
 * Example requests:
 * - GET /api/users?limit=50
 * - GET /api/users?cursor=50&limit=50
 * - GET /api/users?startsWith=A&limit=50
 * - GET /api/users?startsWith=A&cursor=100&limit=50
 * 
 * Response format:
 * {
 *   data: User[],
 *   nextCursor: number | null,
 *   hasMore: boolean,
 *   totalCount: number
 * }
 * 
 * Performance notes:
 * - Response time: ~1-5ms for any page (O(1) cursor lookup)
 * - No performance degradation with large cursors
 * - Concurrent requests handled efficiently
 */
app.get('/api/users', async (req: Request, res: Response) => {
  try {
    const cursor = req.query.cursor ? parseInt(req.query.cursor as string, 10) : 0;
    const limit = req.query.limit ? parseInt(req.query.limit as string, 10) : 50;
    const startsWith = req.query.startsWith as string | undefined;

    // Validate numeric parameters
    if (isNaN(cursor) || isNaN(limit)) {
      return res.status(400).json({
        error: 'Invalid pagination parameters'
      });
    }

    const result = await userService.getUsers({
      cursor,
      limit,
      startsWith
    });

    res.json(result);
  } catch (error) {
    console.error('Error fetching users:', error);
    res.status(500).json({
      error: error instanceof Error ? error.message : 'Internal server error'
    });
  }
});

/**
 * Alphabet stats endpoint
 * Returns letter distribution for A-Z navigation
 * 
 * Response format:
 * [
 *   { letter: 'A', count: 15230 },
 *   { letter: 'B', count: 12481 },
 *   ...
 * ]
 */
app.get('/api/alphabet-stats', async (req: Request, res: Response) => {
  try {
    const stats = await userService.getAlphabetStats();
    res.json(stats);
  } catch (error) {
    console.error('Error fetching alphabet stats:', error);
    res.status(500).json({
      error: 'Internal server error'
    });
  }
});

/**
 * Initialize and start server
 */
async function startServer() {
  try {
    console.log('🚀 Initializing SanadTech Backend (PostgreSQL)...\n');
    
    // Test database connection
    const connected = await db.testConnection();
    if (!connected) {
      throw new Error('Failed to connect to PostgreSQL. Check your .env configuration.');
    }
    
    // Initialize user service
    await userService.initialize();
    
    app.listen(PORT, () => {
      console.log(`\n✅ Server running on http://localhost:${PORT}`);
      console.log(`📡 API Endpoints:`);
      console.log(`   GET http://localhost:${PORT}/api/health`);
      console.log(`   GET http://localhost:${PORT}/api/users?cursor=0&limit=50`);
      console.log(`   GET http://localhost:${PORT}/api/users?startsWith=A&limit=50`);
      console.log(`   GET http://localhost:${PORT}/api/alphabet-stats\n`);
      
      const poolStats = db.getPoolStats();
      console.log('📊 Database Pool Stats:');
      console.log(`   Total connections: ${poolStats.totalCount}`);
      console.log(`   Idle connections: ${poolStats.idleCount}`);
      console.log(`   Waiting requests: ${poolStats.waitingCount}\n`);
    });
  } catch (error) {
    console.error('❌ Failed to start server:', error);
    process.exit(1);
  }
}

startServer();
