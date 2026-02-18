const User = require("../models/userModel");
const Link = require("../models/linkModel");

// GET /api/admin/stats
const getDashboardStats = async (req, res) => {
  try {
    const stats = await Link.getStats();

    return res.status(200).json({
      success: true,
      message: "Dashboard stats retrieved.",
      data: stats,
    });
  } catch (error) {
    console.error("Stats error:", error.message);
    return res.status(500).json({
      success: false,
      message: "Internal server error.",
    });
  }
};

// GET /api/admin/users
const getAllUsers = async (req, res) => {
  try {
    const users = await User.findAll();

    // Get link count for each user
    const usersWithLinks = await Promise.all(
      users.map(async (user) => {
        const linkCount = await Link.countByUserId(user.id);
        return {
          ...user,
          links_created: linkCount,
        };
      })
    );

    return res.status(200).json({
      success: true,
      message: "All users retrieved.",
      data: {
        total: usersWithLinks.length,
        users: usersWithLinks,
      },
    });
  } catch (error) {
    console.error("Get users error:", error.message);
    return res.status(500).json({
      success: false,
      message: "Internal server error.",
    });
  }
};

// GET /api/admin/links
const getAllLinks = async (req, res) => {
  try {
    const links = await Link.findAll();

    return res.status(200).json({
      success: true,
      message: "All links retrieved.",
      data: {
        total: links.length,
        links: links.map((link) => ({
          ...link,
          short_url: `${process.env.BASE_URL}/${link.short_code}`,
        })),
      },
    });
  } catch (error) {
    console.error("Get all links error:", error.message);
    return res.status(500).json({
      success: false,
      message: "Internal server error.",
    });
  }
};

// GET /api/admin/users/:id
const getUserById = async (req, res) => {
  try {
    const { id } = req.params;
    const user = await User.findById(id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found.",
      });
    }

    const links = await Link.findAllByUserId(id);
    const linkCount = await Link.countByUserId(id);

    return res.status(200).json({
      success: true,
      message: "User details retrieved.",
      data: {
        id: user.id,
        email: user.email,
        role: user.role,
        api_key: user.api_key,
        plan_limit: user.plan_limit,
        links_created: linkCount,
        created_at: user.created_at,
        links: links.map((link) => ({
          ...link,
          short_url: `${process.env.BASE_URL}/${link.short_code}`,
        })),
      },
    });
  } catch (error) {
    console.error("Get user error:", error.message);
    return res.status(500).json({
      success: false,
      message: "Internal server error.",
    });
  }
};

// PUT /api/admin/users/:id/plan
const updateUserPlan = async (req, res) => {
  try {
    const { id } = req.params;
    const { plan_limit } = req.body;

    if (!plan_limit || plan_limit < 0) {
      return res.status(400).json({
        success: false,
        message: "Valid plan_limit is required.",
      });
    }

    const user = await User.findById(id);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found.",
      });
    }

    await User.updatePlanLimit(id, plan_limit);

    return res.status(200).json({
      success: true,
      message: `Plan limit updated to ${plan_limit} for ${user.email}.`,
      data: {
        id: user.id,
        email: user.email,
        old_plan_limit: user.plan_limit,
        new_plan_limit: plan_limit,
      },
    });
  } catch (error) {
    console.error("Update plan error:", error.message);
    return res.status(500).json({
      success: false,
      message: "Internal server error.",
    });
  }
};

// PUT /api/admin/users/:id/role
const updateUserRole = async (req, res) => {
  try {
    const { id } = req.params;
    const { role } = req.body;

    if (!role || !["user", "admin"].includes(role)) {
      return res.status(400).json({
        success: false,
        message: "Valid role is required (user or admin).",
      });
    }

    const user = await User.findById(id);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found.",
      });
    }

    if (user.id === req.user.id) {
      return res.status(400).json({
        success: false,
        message: "Cannot change your own role.",
      });
    }

    await User.updateRole(id, role);

    return res.status(200).json({
      success: true,
      message: `Role updated to '${role}' for ${user.email}.`,
      data: {
        id: user.id,
        email: user.email,
        old_role: user.role,
        new_role: role,
      },
    });
  } catch (error) {
    console.error("Update role error:", error.message);
    return res.status(500).json({
      success: false,
      message: "Internal server error.",
    });
  }
};

// DELETE /api/admin/users/:id
const deleteUser = async (req, res) => {
  try {
    const { id } = req.params;

    const user = await User.findById(id);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found.",
      });
    }

    if (user.id === req.user.id) {
      return res.status(400).json({
        success: false,
        message: "Cannot delete yourself.",
      });
    }

    if (user.role === "admin") {
      return res.status(400).json({
        success: false,
        message: "Cannot delete another admin. Demote first.",
      });
    }

    await User.deleteById(id);

    return res.status(200).json({
      success: true,
      message: `User '${user.email}' and all their links deleted.`,
    });
  } catch (error) {
    console.error("Delete user error:", error.message);
    return res.status(500).json({
      success: false,
      message: "Internal server error.",
    });
  }
};

// DELETE /api/admin/links/:id
const deleteLink = async (req, res) => {
  try {
    const { id } = req.params;

    const [rows] = await require("../config/db").pool.query(
      "SELECT l.*, u.email as user_email FROM links l JOIN users u ON l.user_id = u.id WHERE l.id = ?",
      [id]
    );
    const link = rows[0];

    if (!link) {
      return res.status(404).json({
        success: false,
        message: "Link not found.",
      });
    }

    await Link.deleteById(id);

    return res.status(200).json({
      success: true,
      message: `Link '${link.short_code}' deleted (owned by ${link.user_email}).`,
    });
  } catch (error) {
    console.error("Delete link error:", error.message);
    return res.status(500).json({
      success: false,
      message: "Internal server error.",
    });
  }
};

module.exports = {
  getDashboardStats,
  getAllUsers,
  getAllLinks,
  getUserById,
  updateUserPlan,
  updateUserRole,
  deleteUser,
  deleteLink,
};
