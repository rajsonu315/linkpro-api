-- =============================================
-- LinkPro API - Database Schema
-- =============================================
-- Run this file first to create the database and tables
-- Command: mysql -u root -p < schema.sql
-- =============================================

CREATE DATABASE IF NOT EXISTS linkpro_db;
USE linkpro_db;

-- Drop tables if exist (for fresh setup)
DROP TABLE IF EXISTS links;
DROP TABLE IF EXISTS users;

-- =============================================
-- Users Table
-- =============================================
-- Stores registered users with JWT auth & API key access
-- Roles: 'user' (default), 'admin' (full access)
-- plan_limit: max number of short links a user can create
-- =============================================
CREATE TABLE users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    email VARCHAR(255) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    api_key VARCHAR(255) UNIQUE NOT NULL,
    role ENUM('user', 'admin') DEFAULT 'user',
    plan_limit INT DEFAULT 1000,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =============================================
-- Links Table
-- =============================================
-- Stores shortened URLs with click tracking
-- ON DELETE CASCADE: when a user is deleted, all their links are removed
-- =============================================
CREATE TABLE links (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    original_url TEXT NOT NULL,
    short_code VARCHAR(10) UNIQUE NOT NULL,
    clicks INT DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =============================================
-- Indexes for better query performance
-- =============================================
-- Auth lookups
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_api_key ON users(api_key);
CREATE INDEX idx_users_role ON users(role);

-- Link lookups & redirect performance
CREATE INDEX idx_links_short_code ON links(short_code);
CREATE INDEX idx_links_user_id ON links(user_id);
CREATE INDEX idx_links_created_at ON links(created_at);

-- =============================================
-- Verify
-- =============================================
SELECT 'LinkPro schema created successfully!' AS status;
