#  SanadTech Backend - High-Performance User Listing API

A production-ready Node.js/TypeScript REST API with PostgreSQL, designed for efficient pagination of 10M+ users using cursor-based pagination strategy.

##  Architecture Overview

**Tech Stack:**
- **Runtime:** Node.js with TypeScript
- **Framework:** Express.js
- **Database:** PostgreSQL with pg driver
- **Pattern:** Layered architecture (API → Service → Repository → Database)

##  Project Structure

```
backend/
├──  Configuration
│   ├── package.json          # Dependencies & scripts
│   ├── tsconfig.json         # TypeScript configuration
│   ├── .env.example          # Environment template
│   └── .env                  # Environment variables (gitignored)
│
└──  src/
    ├──  Database Layer
    │   ├── database.ts       # Connection pool (singleton)
    │   └── migrations/
    │       └── 001_create_users_table.sql
    │
    ├──  Data Access Layer
    │   └── userRepository.ts # PostgreSQL queries
    │
    ├──  Business Logic Layer
    │   └── userService.ts    # Validation & business rules
    │
    ├──  API Layer
    │   └── server.ts         # Express routes & middleware
    │
    └──  Utilities
        ├── types.ts          # TypeScript interfaces
        ├── migrate.ts        # Database setup script
        └── reset.ts          # Database reset script
```

##  Getting Started

### Prerequisites

- Node.js 18+ 
- PostgreSQL 12+
- npm or yarn

### Installation

1. **Install dependencies:**
```bash
npm install
```

2. **Configure environment:**
```bash
cp .env.example .env
# Edit .env with your database credentials
```

3. **Setup database:**
```bash
# Create PostgreSQL database
createdb sanadtech

# Run migrations and load data
npm run migrate
```

4. **Start development server:**
```bash
npm run dev
```

Server will start at `http://localhost:3001`

##  Configuration

### Environment Variables

```bash
# Database Configuration
DB_HOST=localhost
DB_PORT=5432
DB_NAME=sanadtech
DB_USER=postgres
DB_PASSWORD=postgres

# Server Configuration
PORT=3001
NODE_ENV=development

# Connection Pool Settings
DB_POOL_MAX=20              # Maximum connections
DB_POOL_MIN=2               # Minimum connections
DB_POOL_IDLE_TIMEOUT=30000  # Idle timeout (ms)
```

##  API Endpoints

### 1. Health Check

**Endpoint:** `GET /api/health`

**Description:** Check server and database status

**Response:**
```json
{
  "status": "ok",
  "timestamp": "2026-01-03T12:00:00.000Z",
  "totalUsers": 10000000,
  "database": {
    "connected": true,
    "pool": {
      "totalCount": 5,
      "idleCount": 3,
      "waitingCount": 0
    }
  }
}
```

### 2. Get Users (Paginated)

**Endpoint:** `GET /api/users`

**Query Parameters:**
- `cursor` (number, optional): Starting position (default: 0)
- `limit` (number, optional): Results per page (default: 50, max: 200)
- `startsWith` (string, optional): Filter by first letter (A-Z)

**Examples:**
```bash
# Get first 50 users
GET /api/users?limit=50

# Get next page using cursor
GET /api/users?cursor=50&limit=50

# Filter by letter 'A'
GET /api/users?startsWith=A&limit=50

# Combined: filter + pagination
GET /api/users?startsWith=A&cursor=125&limit=50
```

**Response:**
```json
{
  "data": [
    { "id": 1, "username": "alice_smith" },
    { "id": 2, "username": "andrew_jones" }
  ],
  "nextCursor": 50,
  "hasMore": true,
  "totalCount": 15230
}
```

### 3. Alphabet Statistics

**Endpoint:** `GET /api/alphabet-stats`

**Description:** Get user count distribution by first letter

**Response:**
```json
[
  { "letter": "A", "count": 15230 },
  { "letter": "B", "count": 12481 },
  { "letter": "C", "count": 13892 }
]
```

##  Database Schema

### Users Table

```sql
CREATE TABLE users (
    id SERIAL PRIMARY KEY,              -- Auto-increment ID (cursor)
    username VARCHAR(255) NOT NULL,     -- User's name
    first_letter CHAR(1) GENERATED,     -- Computed: first letter (A-Z)
    created_at TIMESTAMP DEFAULT NOW()  -- Creation timestamp
);
```

### Performance Indexes

```sql
-- B-tree index for sorting & cursor pagination
CREATE INDEX idx_users_username ON users(username);

-- Composite index for filtered queries (letter + cursor)
CREATE INDEX idx_users_letter_id ON users(first_letter, id);
```

**Why these indexes?**
- `idx_users_username`: O(log n) lookup for cursor position
- `idx_users_letter_id`: Fast filtering by letter with pagination support

##  Data Flow

```
Client Request
    ↓
Express Route (server.ts)
    ↓ Validates query parameters
UserService (userService.ts)
    ↓ Business logic + validation
UserRepository (userRepository.ts)
    ↓ Executes SQL queries
Database Connection Pool (database.ts)
    ↓ Manages connections
PostgreSQL Database
    ↓
Response flows back through layers
```

##  Available Scripts

### Development
```bash
npm run dev          # Start development server with ts-node
npm run watch        # Auto-restart on file changes
```

### Production
```bash
npm run build        # Compile TypeScript to dist/
npm start            # Run compiled JavaScript
```

### Database Management
```bash
npm run migrate        # Create schema + load data from file
npm run migrate:reset  # Drop all tables and reset database
```

##  Key Features

### 1. Cursor-Based Pagination

**Why not OFFSET?**

```sql
-- ❌ OFFSET (slow at high values)
SELECT * FROM users OFFSET 1000000 LIMIT 50;  -- Scans 1M rows!

-- ✅ CURSOR (always fast)
SELECT * FROM users WHERE id > 1000000 LIMIT 50;  -- Direct index seek!
```

**Performance Comparison:**
- OFFSET at 1M records: ~2000ms
- Cursor at any position: ~10-20ms

### 2. Connection Pooling

- **Singleton pattern** - Single pool instance across application
- **Configurable size** - Min 2, max 20 connections (adjustable)
- **Automatic reconnection** - Handles connection failures
- **Performance logging** - Query execution times in dev mode

### 3. Optimized SQL Queries

**Without filter (all users):**
```sql
SELECT id, username
FROM users
WHERE id > $cursor
ORDER BY id
LIMIT $limit + 1
```

**With letter filter:**
```sql
SELECT id, username
FROM users
WHERE first_letter = $letter AND id > $cursor
ORDER BY id
LIMIT $limit + 1
```

**Why `LIMIT + 1`?**  
Fetch one extra record to determine `hasMore` without a separate COUNT query.

### 4. Parallel Query Execution

```typescript
const [dataResult, countResult] = await Promise.all([
  db.query(dataQuery),    // Fetch users
  db.query(countQuery)    // Get total count
]);
```
Both queries execute simultaneously for faster response times.








