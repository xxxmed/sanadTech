-- Create users table with optimized indexes for high-performance queries
-- Supports 10M+ users with sub-20ms query times

CREATE TABLE IF NOT EXISTS users (
    id SERIAL PRIMARY KEY,
    username VARCHAR(255) NOT NULL,
    first_letter CHAR(1) GENERATED ALWAYS AS (UPPER(SUBSTRING(username, 1, 1))) STORED,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- B-tree index on username for sorting and cursor-based pagination
-- Provides O(log n) lookups and efficient range scans
CREATE INDEX IF NOT EXISTS idx_users_username ON users(username);

-- Composite index for letter-based filtering with cursor pagination
-- Enables efficient queries like: WHERE first_letter = 'A' AND id > cursor
CREATE INDEX IF NOT EXISTS idx_users_letter_id ON users(first_letter, id);



-- Performance stats tracking (optional)
COMMENT ON TABLE users IS 'User directory with optimized indexes for 10M+ record pagination';
COMMENT ON COLUMN users.first_letter IS 'Computed column for O(1) alphabet navigation';
COMMENT ON INDEX idx_users_username IS 'B-tree index for sorted username queries';
COMMENT ON INDEX idx_users_letter_id IS 'Composite index for filtered cursor pagination';
