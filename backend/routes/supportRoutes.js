const express = require("express");
const crypto = require("crypto");
const SupportTicket = require("../models/SupportTicket");
const { optionalAuth } = require("../middleware/auth");
const site = require("../config/site");

const router = express.Router();

// GET /api/support   — public contact details
router.get("/", (req, res) => {
  res.json({ appName: site.appName, author: site.author, support: site.support });
});

// POST /api/support/tickets   — raise a support request
router.post("/tickets", optionalAuth, async (req, res, next) => {
  try {
    const { name = "", email = "", category = "other", message = "" } = req.body;
    if (!name.trim() || !email.trim() || !message.trim()) {
      return res.status(400).json({ message: "Name, email and message are required." });
    }
    const ticket = await SupportTicket.create({
      ticketId: "SH-" + crypto.randomBytes(3).toString("hex").toUpperCase(),
      user: req.userId,
      name,
      email,
      category,
      message,
    });
    res.status(201).json({
      ticketId: ticket.ticketId,
      message: `Thanks! Your ticket ${ticket.ticketId} has been received. We'll reply to ${ticket.email} soon.`,
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
