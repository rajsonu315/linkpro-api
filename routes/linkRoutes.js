const express = require("express");
const router = express.Router();
const { createShortUrl, getUserLinks } = require("../controllers/linkController");
const apiKeyMiddleware = require("../middleware/apiKeyMiddleware");

// Protected routes (requires API key)
router.post("/create", apiKeyMiddleware, createShortUrl);
router.get("/links", apiKeyMiddleware, getUserLinks);

module.exports = router;
