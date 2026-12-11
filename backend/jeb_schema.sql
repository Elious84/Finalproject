-- JEB Incubator Database Schema for PostgreSQL/Supabase

-- Create jeb_startups table
CREATE TABLE IF NOT EXISTS jeb_startups (
    id SERIAL PRIMARY KEY,
    jeb_id INTEGER UNIQUE NOT NULL,
    name VARCHAR(255) NOT NULL,
    legal_status VARCHAR(255),
    address TEXT,
    email VARCHAR(255),
    phone VARCHAR(255),
    sector VARCHAR(255),
    maturity VARCHAR(255),
    website VARCHAR(255),
    description TEXT,
    social_media_url VARCHAR(255),
    project_status VARCHAR(255),
    needs TEXT,
    founders_data JSONB,
    has_image BOOLEAN DEFAULT FALSE,
    image_path VARCHAR(255),
    image_url VARCHAR(255),
    raw_data JSONB,
    last_synced_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_jeb_startups_jeb_id ON jeb_startups(jeb_id);
CREATE INDEX IF NOT EXISTS idx_jeb_startups_sector_maturity ON jeb_startups(sector, maturity);

-- Create jeb_investors table
CREATE TABLE IF NOT EXISTS jeb_investors (
    id SERIAL PRIMARY KEY,
    jeb_id INTEGER UNIQUE NOT NULL,
    name VARCHAR(255) NOT NULL,
    legal_status VARCHAR(255),
    address TEXT,
    email VARCHAR(255),
    phone VARCHAR(255),
    created_at_jeb TIMESTAMP,
    description TEXT,
    investor_type VARCHAR(255),
    investment_focus VARCHAR(255),
    has_image BOOLEAN DEFAULT FALSE,
    image_path VARCHAR(255),
    image_url VARCHAR(255),
    raw_data JSONB,
    last_synced_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_jeb_investors_jeb_id ON jeb_investors(jeb_id);
CREATE INDEX IF NOT EXISTS idx_jeb_investors_type_focus ON jeb_investors(investor_type, investment_focus);

-- Create jeb_partners table
CREATE TABLE IF NOT EXISTS jeb_partners (
    id SERIAL PRIMARY KEY,
    jeb_id INTEGER UNIQUE NOT NULL,
    name VARCHAR(255) NOT NULL,
    legal_status VARCHAR(255),
    address TEXT,
    email VARCHAR(255),
    phone VARCHAR(255),
    has_image BOOLEAN DEFAULT FALSE,
    image_url VARCHAR(255),
    created_at_jeb TIMESTAMP,
    description TEXT,
    partnership_type VARCHAR(255),
    raw_data JSONB,
    last_synced_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_jeb_partners_jeb_id ON jeb_partners(jeb_id);

-- Create jeb_news table
CREATE TABLE IF NOT EXISTS jeb_news (
    id SERIAL PRIMARY KEY,
    jeb_id INTEGER UNIQUE NOT NULL,
    title VARCHAR(255) NOT NULL,
    content TEXT,
    news_date DATE,
    location VARCHAR(255),
    category VARCHAR(255),
    startup_id INTEGER,
    has_image BOOLEAN DEFAULT FALSE,
    image_path VARCHAR(255),
    image_url VARCHAR(255),
    raw_data JSONB,
    last_synced_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_jeb_news_jeb_id ON jeb_news(jeb_id);
CREATE INDEX IF NOT EXISTS idx_jeb_news_category_date ON jeb_news(category, news_date);

-- Create jeb_events table
CREATE TABLE IF NOT EXISTS jeb_events (
    id SERIAL PRIMARY KEY,
    jeb_id INTEGER UNIQUE NOT NULL,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    event_date TIMESTAMP,
    location VARCHAR(255),
    event_type VARCHAR(255),
    target_audience VARCHAR(255),
    has_image BOOLEAN DEFAULT FALSE,
    image_path VARCHAR(255),
    image_url VARCHAR(255),
    raw_data JSONB,
    last_synced_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_jeb_events_jeb_id ON jeb_events(jeb_id);
CREATE INDEX IF NOT EXISTS idx_jeb_events_date_type ON jeb_events(event_date, event_type);

-- Create jeb_users table
CREATE TABLE IF NOT EXISTS jeb_users (
    id SERIAL PRIMARY KEY,
    jeb_id INTEGER UNIQUE NOT NULL,
    name VARCHAR(255) NOT NULL,
    firstname VARCHAR(255),
    email VARCHAR(255),
    password VARCHAR(255),
    role VARCHAR(255),
    founder_id INTEGER,
    investor_id INTEGER,
    has_image BOOLEAN DEFAULT FALSE,
    image_path VARCHAR(255),
    image_url VARCHAR(255),
    raw_data JSONB,
    last_synced_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_jeb_users_jeb_id ON jeb_users(jeb_id);
CREATE INDEX IF NOT EXISTS idx_jeb_users_role ON jeb_users(role, founder_id, investor_id);

-- Create jeb_sync_logs table
CREATE TABLE IF NOT EXISTS jeb_sync_logs (
    id SERIAL PRIMARY KEY,
    entity_type VARCHAR(255) NOT NULL,
    status VARCHAR(255) DEFAULT 'started' CHECK (status IN ('started', 'success', 'failed')),
    started_at TIMESTAMP NOT NULL,
    completed_at TIMESTAMP,
    records_fetched INTEGER DEFAULT 0,
    records_created INTEGER DEFAULT 0,
    records_updated INTEGER DEFAULT 0,
    records_failed INTEGER DEFAULT 0,
    error_message TEXT,
    sync_details JSONB,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_jeb_sync_logs_entity_status ON jeb_sync_logs(entity_type, status, started_at);
