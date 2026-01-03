import { db } from './database';

/**
 * Reset database script
 * Drops all tables and recreates schema
 */

async function resetDatabase() {
  console.log('🔄 Resetting database...\n');

  try {
    // Test connection
    const connected = await db.testConnection();
    if (!connected) {
      throw new Error('Failed to connect to database');
    }

    // Drop tables
    console.log('🗑️  Dropping existing tables...');
    await db.query('DROP TABLE IF EXISTS users CASCADE');
    console.log('✅ Tables dropped\n');

    console.log('✅ Database reset complete!');
    console.log('   Run "npm run migrate" to recreate schema and load data\n');

  } catch (error) {
    console.error('❌ Reset failed:', error);
    process.exit(1);
  } finally {
    await db.close();
  }
}

// Run if executed directly
if (require.main === module) {
  resetDatabase();
}

export { resetDatabase };
