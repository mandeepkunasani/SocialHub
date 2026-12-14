const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const { requireAuth } = require("../middleware/auth");

const router = express.Router();

const sign = (user) => jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: "7d" });

// POST /api/auth/register
router.post("/register", async (req, res, next) => {
  try {
    const { name = "", username = "", email = "", password = "" } = req.body;
    if (!username.trim() || !email.trim() || !password) {
      return res.status(400).json({ message: "Username, email and password are required." });
    }
    if (password.length < 6) {
      return res.status(400).json({ message: "Password must be at least 6 characters." });
    }
    const exists = await User.findOne({
      $or: [{ email: email.toLowerCase().trim() }, { username: username.toLowerCase().trim() }],
    });
    if (exists) {
      const field = exists.email === email.toLowerCase().trim() ? "Email" : "Username";
      return res.status(409).json({ message: `${field} is already taken.` });
    }
    const user = await User.create({
      name,
      username,
      email,
      password: await bcrypt.hash(password, 10),
    });
    res.status(201).json({ token: sign(user), user: user.toPublic() });
  } catch (err) {
    next(err);
  }
});

// POST /api/auth/login  (email or username)
router.post("/login", async (req, res, next) => {
  try {
    const { email = "", password = "" } = req.body;
    const id = email.toLowerCase().trim();
    const user = await User.findOne({ $or: [{ email: id }, { username: id }] }).select("+password");
    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(401).json({ message: "Incorrect email/username or password." });
    }
    res.json({ token: sign(user), user: user.toPublic() });
  } catch (err) {
    next(err);
  }
});

// GET /api/auth/me
router.get("/me", requireAuth, async (req, res, next) => {
  try {
    const user = await User.findById(req.userId);
    if (!user) return res.status(404).json({ message: "Account not found." });
    res.json({ user: user.toPublic() });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
