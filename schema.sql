-- Web Hosting Platform Database Schema
-- Database: PostgreSQL

-- 1. Create a custom enumeration type for website status
DO $$ 
BEGIN 
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'website_status') THEN
        CREATE TYPE website_status AS ENUM ('active', 'suspended', 'pending');
    END IF;
END $$;

-- 2. Users Table
-- Stores account information for hosting clients
CREATE TABLE IF NOT EXISTS users (
    id SERIAL PRIMARY KEY,
    email VARCHAR(255) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL, -- Recommended: Store hashed passwords
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    
    -- Index for fast login lookups
    CONSTRAINT uq_users_email UNIQUE (email)
);

CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);

-- 3. Websites Table
-- Stores metadata and content for hosted websites
CREATE TABLE IF NOT EXISTS websites (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL,
    domain_name VARCHAR(255) NOT NULL UNIQUE,
    website_name VARCHAR(255) NOT NULL,
    html_content JSONB NOT NULL, -- Using JSONB for efficient storage and querying
    status website_status NOT NULL DEFAULT 'active',
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,

    -- Foreign Key Constraint
    CONSTRAINT fk_websites_user 
        FOREIGN KEY (user_id) 
        REFERENCES users(id) 
        ON DELETE CASCADE,

    -- Ensure domain name is unique
    CONSTRAINT uq_websites_domain_name UNIQUE (domain_name)
);

-- 4. Indexes for Performance
-- Index on foreign key for faster joins
CREATE INDEX IF NOT EXISTS idx_websites_user_id ON websites(user_id);

-- Index on domain name for fast routing lookups
CREATE INDEX IF NOT EXISTS idx_websites_domain_name ON websites(domain_name);

-- Index on status for administrative filtering
CREATE INDEX IF NOT EXISTS idx_websites_status ON websites(status);

-- Comments for documentation
COMMENT ON TABLE users IS 'Account information for hosting platform users';
COMMENT ON TABLE websites IS 'Information about individual websites managed by users';
COMMENT ON COLUMN websites.html_content IS 'Structured JSON representing the website layout and content';
