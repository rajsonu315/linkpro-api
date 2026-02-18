const express = require("express");
require("dotenv").config();

const { initializeDatabase } = require("./config/db");
const authRoutes = require("./routes/authRoutes");
const linkRoutes = require("./routes/linkRoutes");
const adminRoutes = require("./routes/adminRoutes");
const { redirectUrl } = require("./controllers/linkController");
const rateLimiter = require("./middleware/rateLimiter");

const app = express();
const PORT = process.env.PORT || 3000;

// Global middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(rateLimiter);

// API routes
app.use("/api", authRoutes);
app.use("/api", linkRoutes);
app.use("/api/admin", adminRoutes);

// Redirect route (public)
app.get("/:shortcode", redirectUrl);

// Health check
app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "LinkPro API is running",
    version: "1.0.0",
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: "Route not found.",
  });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error("Unhandled error:", err.message);
  res.status(500).json({
    success: false,
    message: "Something went wrong.",
  });
});

// Start server
const startServer = async () => {
  await initializeDatabase();
  app.listen(PORT, () => {
    console.log(`LinkPro API running on http://localhost:${PORT}`);
    console.log(`Environment: ${process.env.NODE_ENV || "development"}`);
  });
};

startServer();
