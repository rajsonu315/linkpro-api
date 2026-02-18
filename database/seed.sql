-- =============================================
-- LinkPro API - Seed Data
-- =============================================
-- Run after schema.sql
-- Command: mysql -u root -p linkpro_db < seed.sql
-- =============================================
-- NOTE: Passwords are hashed using bcrypt (12 rounds)
-- All seed users have password: "password123"
-- =============================================

USE linkpro_db;

-- =============================================
-- Seed Users
-- =============================================
-- Password for all users: password123
-- bcrypt hash of "password123" with 12 rounds:
-- $2a$12$rFJFhdTGnj0bLPBELb/4c.4VLxS4Mhz20epyi9COtV/4ec8kuwJTi

INSERT INTO users (email, password, api_key, role, plan_limit) VALUES
-- Admin user (full access, 10000 link limit)
('admin@linkpro.com',
 '$2a$12$rFJFhdTGnj0bLPBELb/4c.4VLxS4Mhz20epyi9COtV/4ec8kuwJTi',
 'lp_admin_a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6',
 'admin', 10000),

-- Regular user (standard plan, 1000 links)
('test@gmail.com',
 '$2a$12$rFJFhdTGnj0bLPBELb/4c.4VLxS4Mhz20epyi9COtV/4ec8kuwJTi',
 'lp_test_x7y8z9a0b1c2x7y8z9a0b1c2x7y8z9a0b1c2x7y8z9a0b1c2',
 'user', 1000),

-- Demo user (limited plan, 500 links)
('demo@example.com',
 '$2a$12$rFJFhdTGnj0bLPBELb/4c.4VLxS4Mhz20epyi9COtV/4ec8kuwJTi',
 'lp_demo_m3n4o5p6q7r8m3n4o5p6q7r8m3n4o5p6q7r8m3n4o5p6q7r8',
 'user', 500),

-- Free tier user (minimal plan, 100 links)
('free@example.com',
 '$2a$12$rFJFhdTGnj0bLPBELb/4c.4VLxS4Mhz20epyi9COtV/4ec8kuwJTi',
 'lp_free_j1k2l3m4n5o6j1k2l3m4n5o6j1k2l3m4n5o6j1k2l3m4n5o6',
 'user', 100);

-- =============================================
-- Seed Links for admin@linkpro.com (user_id = 1)
-- =============================================
INSERT INTO links (user_id, original_url, short_code, clicks) VALUES
(1, 'https://www.google.com', 'ggl123', 1520),
(1, 'https://github.com/topics/trending', 'git456', 890),
(1, 'https://stackoverflow.com/questions', 'stk789', 2340),
(1, 'https://www.youtube.com/feed/trending', 'ytb012', 5670),
(1, 'https://x.com/home', 'twt345', 450),
(1, 'https://docs.github.com/en/rest', 'ghapi1', 312),
(1, 'https://developer.mozilla.org/en-US/docs/Web/JavaScript', 'mdn001', 189);

-- =============================================
-- Seed Links for test@gmail.com (user_id = 2)
-- =============================================
INSERT INTO links (user_id, original_url, short_code, clicks) VALUES
(2, 'https://www.facebook.com', 'fb6789', 3200),
(2, 'https://www.linkedin.com/feed', 'lnk012', 780),
(2, 'https://www.netflix.com/browse', 'nfx345', 1900),
(2, 'https://chat.openai.com', 'gpt001', 4500),
(2, 'https://www.figma.com/files/recents', 'fig001', 620);

-- =============================================
-- Seed Links for demo@example.com (user_id = 3)
-- =============================================
INSERT INTO links (user_id, original_url, short_code, clicks) VALUES
(3, 'https://www.amazon.com', 'amz678', 4120),
(3, 'https://www.reddit.com/r/programming', 'rdt901', 1560),
(3, 'https://medium.com/tag/technology', 'med001', 870);

-- =============================================
-- Seed Links for free@example.com (user_id = 4)
-- =============================================
INSERT INTO links (user_id, original_url, short_code, clicks) VALUES
(4, 'https://www.wikipedia.org', 'wki001', 230),
(4, 'https://www.spotify.com', 'spt001', 145);

-- =============================================
-- Verify seed data
-- =============================================
SELECT '--- SEED USERS ---' AS '';
SELECT id, email, role, api_key, plan_limit, created_at FROM users;

SELECT '--- SEED LINKS ---' AS '';
SELECT l.id, u.email, u.role, l.original_url, l.short_code, l.clicks
FROM links l
JOIN users u ON l.user_id = u.id
ORDER BY l.user_id, l.id;

SELECT CONCAT(
    'Seed complete! Users: ', (SELECT COUNT(*) FROM users),
    ' | Links: ', (SELECT COUNT(*) FROM links),
    ' | Total Clicks: ', (SELECT COALESCE(SUM(clicks), 0) FROM links)
) AS status;
