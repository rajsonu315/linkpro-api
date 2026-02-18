const crypto = require("crypto");
const validator = require("validator");
const Link = require("../models/linkModel");

const generateShortCode = () => {
  return crypto.randomBytes(3).toString("hex"); // 6 characters
};

// POST /api/create
const createShortUrl = async (req, res) => {
  try {
    const { url } = req.body;
    const user = req.user;

    // Validate URL
    if (!url) {
      return res.status(400).json({
        success: false,
        message: "URL is required.",
      });
    }

    if (!validator.isURL(url, { require_protocol: true })) {
      return res.status(400).json({
        success: false,
        message: "Invalid URL. Must include protocol (http/https).",
      });
    }

    // Check plan limit
    const linkCount = await Link.countByUserId(user.id);
    if (linkCount >= user.plan_limit) {
      return res.status(403).json({
        success: false,
        message: `Plan limit reached. You can only create ${user.plan_limit} links. Upgrade your plan.`,
      });
    }

    // Generate unique short code
    let shortCode;
    let existing;
    do {
      shortCode = generateShortCode();
      existing = await Link.findByShortCode(shortCode);
    } while (existing);

    // Save link
    await Link.create(user.id, url, shortCode);

    const shortUrl = `${process.env.BASE_URL}/${shortCode}`;

    return res.status(201).json({
      success: true,
      message: "Short URL created successfully.",
      data: {
        original_url: url,
        short_code: shortCode,
        short_url: shortUrl,
        links_used: linkCount + 1,
        plan_limit: user.plan_limit,
      },
    });
  } catch (error) {
    console.error("Create link error:", error.message);
    return res.status(500).json({
      success: false,
      message: "Internal server error.",
    });
  }
};

// GET /:shortcode
const redirectUrl = async (req, res) => {
  try {
    const { shortcode } = req.params;

    const link = await Link.findByShortCode(shortcode);
    if (!link) {
      return res.status(404).json({
        success: false,
        message: "Short URL not found.",
      });
    }

    // Increment click count
    await Link.incrementClicks(shortcode);

    return res.redirect(301, link.original_url);
  } catch (error) {
    console.error("Redirect error:", error.message);
    return res.status(500).json({
      success: false,
      message: "Internal server error.",
    });
  }
};

// GET /api/links (bonus: list user links)
const getUserLinks = async (req, res) => {
  try {
    const links = await Link.findAllByUserId(req.user.id);

    return res.status(200).json({
      success: true,
      message: "Links retrieved successfully.",
      data: {
        total: links.length,
        plan_limit: req.user.plan_limit,
        links: links.map((link) => ({
          ...link,
          short_url: `${process.env.BASE_URL}/${link.short_code}`,
        })),
      },
    });
  } catch (error) {
    console.error("Get links error:", error.message);
    return res.status(500).json({
      success: false,
      message: "Internal server error.",
    });
  }
};

module.exports = { createShortUrl, redirectUrl, getUserLinks };
