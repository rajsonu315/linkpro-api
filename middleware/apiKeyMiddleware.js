const User = require("../models/userModel");

const apiKeyMiddleware = async (req, res, next) => {
  try {
    const apiKey = req.headers["x-api-key"];

    if (!apiKey) {
      return res.status(401).json({
        success: false,
        message: "Access denied. No API key provided.",
      });
    }

    const user = await User.findByApiKey(apiKey);
    if (!user) {
      return res.status(403).json({
        success: false,
        message: "Invalid API key.",
      });
    }

    req.user = user;
    next();
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "API key validation failed.",
    });
  }
};

module.exports = apiKeyMiddleware;
