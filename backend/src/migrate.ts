import * as fs from 'fs';
import * as path from 'path';
import { db } from './database';
import { UserRepository } from './userRepository';

/**
 * Database migration script
 * 
 * Steps:
 * 1. Create database schema (users table + indexes)
 * 2. Load users from Data/usernames.txt
 * 3. Verify data integrity
 */

async function runMigration() {
  console.log('🚀 Starting database migration...\n');

  try {
    // Test database connection
    const connected = await db.testConnection();
    if (!connected) {
      throw new Error('Failed to connect to database');
    }

    // Step 1: Create schema
    console.log('📋 Step 1: Creating database schema...');
    const schemaSQL = fs.readFileSync(
      path.join(__dirname, 'migrations', '001_create_users_table.sql'),
      'utf-8'
    );
    await db.query(schemaSQL);
    console.log('✅ Schema created successfully\n');

    // Step 2: Load users from file
    console.log('📋 Step 2: Loading users from file...');
    const dataPath = path.join(__dirname, '..', '..', 'Data', 'usernames.txt');
    
    if (!fs.existsSync(dataPath)) {
        throw new Error(`Data file not found at path: ${dataPath}`);
    } else {
      // Load from file
      const fileContent = fs.readFileSync(dataPath, 'utf-8');
      const usernames = fileContent
        .split('\n')
        .map(line => line.trim())
        .filter(line => line.length > 0);

      console.log(`   Found ${usernames.length.toLocaleString()} usernames in file`);

      const repository = new UserRepository();
      
      // Check if already populated
      const isEmpty = await repository.isEmpty();
      if (!isEmpty) {
        console.log('⚠️  Database already contains users. Skipping data load.');
        console.log('   To reload, run: npm run migrate:reset\n');
      } else {
        await repository.bulkCreateUsers(usernames);
       }
    }

    // Step 3: Verify data
    console.log('📋 Step 3: Verifying data...');
    const repository = new UserRepository();
    const total = await repository.getTotalUsers();
    const alphabetStats = await repository.getAlphabetStats();
    
    console.log(`✅ Total users in database: ${total.toLocaleString()}`);
    console.log(`✅ Alphabet distribution:`);
    alphabetStats.forEach(stat => {
      console.log(`   ${stat.letter}: ${stat.count.toLocaleString()} users`);
    });

    console.log('\n🎉 Migration completed successfully!');

  } catch (error) {
    console.error('❌ Migration failed:', error);
    process.exit(1);
  } finally {
    await db.close();
  }
}

// Run migration if executed directly
if (require.main === module) {
  runMigration();
}

export { runMigration };
