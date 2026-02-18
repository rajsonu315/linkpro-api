const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const crypto = require("crypto");
const User = require("../models/userModel");

const generateApiKey = () => {
  return "lp_" + crypto.randomBytes(24).toString("hex");
};

const generateToken = (userId) => {
  return jwt.sign({ id: userId }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || "7d",
  });
};

// POST /api/register
const register = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Validation
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required.",
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        message: "Password must be at least 6 characters.",
      });
    }

    // Check if user already exists
    const existingUser = await User.findByEmail(email);
    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "Email already registered.",
      });
    }

    // Hash password & generate API key
    const hashedPassword = await bcrypt.hash(password, 12);
    const apiKey = generateApiKey();

    // Create user
    const result = await User.create(email, hashedPassword, apiKey);
    const token = generateToken(result.insertId);

    return res.status(201).json({
      success: true,
      message: "User registered successfully.",
      data: {
        id: result.insertId,
        email,
        role: "user",
        api_key: apiKey,
        token,
      },
    });
  } catch (error) {
    console.error("Register error:", error.message);
    if (error.code === "ER_DUP_ENTRY") {
      return res.status(409).json({
        success: false,
        message: "Email already registered.",
      });
    }
    return res.status(500).json({
      success: false,
      message: "Internal server error.",
    });
  }
};

// POST /api/login
const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Validation
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required.",
      });
    }

    // Find user
    const user = await User.findByEmail(email);
    console.log("Login user data:", JSON.stringify(user));
    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password.",
      });
    }

    // Compare password
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password.",
      });
    }

    const token = generateToken(user.id);

    return res.status(200).json({
      success: true,
      message: "Login successful.",
      data: {
        id: user.id,
        email: user.email,
        role: user.role,
        api_key: user.api_key,
        token,
      },
    });
  } catch (error) {
    console.error("Login error:", error.message);
    return res.status(500).json({
      success: false,
      message: "Internal server error.",
    });
  }
};

// POST /api/generate-key
const generateNewApiKey = async (req, res) => {
  try {
    const userId = req.user.id;
    const newApiKey = generateApiKey();

    await User.updateApiKey(userId, newApiKey);

    return res.status(200).json({
      success: true,
      message: "New API key generated successfully.",
      data: {
        api_key: newApiKey,
      },
    });
  } catch (error) {
    console.error("Generate key error:", error.message);
    return res.status(500).json({
      success: false,
      message: "Internal server error.",
    });
  }
};

module.exports = { register, login, generateNewApiKey };
