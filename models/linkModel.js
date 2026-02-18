const { pool } = require("../config/db");

const Link = {
  async create(userId, originalUrl, shortCode) {
    const [result] = await pool.query(
      "INSERT INTO links (user_id, original_url, short_code) VALUES (?, ?, ?)",
      [userId, originalUrl, shortCode]
    );
    return result;
  },

  async findByShortCode(shortCode) {
    const [rows] = await pool.query(
      "SELECT * FROM links WHERE short_code = ?",
      [shortCode]
    );
    return rows[0];
  },

  async incrementClicks(shortCode) {
    const [result] = await pool.query(
      "UPDATE links SET clicks = clicks + 1 WHERE short_code = ?",
      [shortCode]
    );
    return result;
  },

  async countByUserId(userId) {
    const [rows] = await pool.query(
      "SELECT COUNT(*) as total FROM links WHERE user_id = ?",
      [userId]
    );
    return rows[0].total;
  },

  async findAllByUserId(userId) {
    const [rows] = await pool.query(
      "SELECT id, original_url, short_code, clicks, created_at FROM links WHERE user_id = ? ORDER BY created_at DESC",
      [userId]
    );
    return rows;
  },

  async findAll() {
    const [rows] = await pool.query(
      `SELECT l.id, l.original_url, l.short_code, l.clicks, l.created_at,
              l.user_id, u.email as user_email
       FROM links l
       JOIN users u ON l.user_id = u.id
       ORDER BY l.created_at DESC`
    );
    return rows;
  },

  async getStats() {
    const [rows] = await pool.query(
      `SELECT
        (SELECT COUNT(*) FROM users) as total_users,
        (SELECT COUNT(*) FROM links) as total_links,
        (SELECT COALESCE(SUM(clicks), 0) FROM links) as total_clicks,
        (SELECT COUNT(*) FROM users WHERE created_at >= DATE_SUB(NOW(), INTERVAL 24 HOUR)) as new_users_today,
        (SELECT COUNT(*) FROM links WHERE created_at >= DATE_SUB(NOW(), INTERVAL 24 HOUR)) as new_links_today`
    );
    return rows[0];
  },

  async deleteById(id) {
    const [result] = await pool.query("DELETE FROM links WHERE id = ?", [id]);
    return result;
  },
};

module.exports = Link;
