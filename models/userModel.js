const { pool } = require("../config/db");

const User = {
  async create(email, hashedPassword, apiKey) {
    const [result] = await pool.query(
      "INSERT INTO users (email, password, api_key) VALUES (?, ?, ?)",
      [email, hashedPassword, apiKey]
    );
    return result;
  },

  async findByEmail(email) {
    const [rows] = await pool.query("SELECT * FROM users WHERE email = ?", [
      email,
    ]);
    return rows[0];
  },

  async findById(id) {
    const [rows] = await pool.query("SELECT * FROM users WHERE id = ?", [id]);
    return rows[0];
  },

  async findByApiKey(apiKey) {
    const [rows] = await pool.query("SELECT * FROM users WHERE api_key = ?", [
      apiKey,
    ]);
    return rows[0];
  },

  async updateApiKey(userId, newApiKey) {
    const [result] = await pool.query(
      "UPDATE users SET api_key = ? WHERE id = ?",
      [newApiKey, userId]
    );
    return result;
  },

  async findAll() {
    const [rows] = await pool.query(
      "SELECT id, email, role, api_key, plan_limit, created_at FROM users ORDER BY created_at DESC"
    );
    return rows;
  },

  async deleteById(id) {
    const [result] = await pool.query("DELETE FROM users WHERE id = ?", [id]);
    return result;
  },

  async updatePlanLimit(userId, newLimit) {
    const [result] = await pool.query(
      "UPDATE users SET plan_limit = ? WHERE id = ?",
      [newLimit, userId]
    );
    return result;
  },

  async updateRole(userId, role) {
    const [result] = await pool.query(
      "UPDATE users SET role = ? WHERE id = ?",
      [role, userId]
    );
    return result;
  },
};

module.exports = User;
