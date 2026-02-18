const express = require("express");
const router = express.Router();
const authMiddleware = require("../middleware/authMiddleware");
const adminMiddleware = require("../middleware/adminMiddleware");
const {
  getDashboardStats,
  getAllUsers,
  getAllLinks,
  getUserById,
  updateUserPlan,
  updateUserRole,
  deleteUser,
  deleteLink,
} = require("../controllers/adminController");

// All admin routes require JWT + admin role
router.use(authMiddleware, adminMiddleware);

// Dashboard
router.get("/stats", getDashboardStats);

// User management
router.get("/users", getAllUsers);
router.get("/users/:id", getUserById);
router.put("/users/:id/plan", updateUserPlan);
router.put("/users/:id/role", updateUserRole);
router.delete("/users/:id", deleteUser);

// Link management
router.get("/links", getAllLinks);
router.delete("/links/:id", deleteLink);

module.exports = router;
