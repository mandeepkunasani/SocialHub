const express = require("express");
const mongoose = require("mongoose");
const User = require("../models/User");
const Post = require("../models/Post");
const { requireAuth, optionalAuth } = require("../middleware/auth");

const router = express.Router();
const PUBLIC_FIELDS = "name username bio profilePic followers following createdAt";

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// GET /api/users?q=search   — list / search people
router.get("/", optionalAuth, async (req, res, next) => {
  try {
    const q = (req.query.q || "").trim();
    const filter = q
      ? { $or: [{ username: new RegExp(escapeRegex(q), "i") }, { name: new RegExp(escapeRegex(q), "i") }] }
      : {};
    if (req.userId) filter._id = { $ne: req.userId };
    const users = await User.find(filter).select(PUBLIC_FIELDS).sort({ createdAt: -1 }).limit(50);
    res.json({ users });
  } catch (err) {
    next(err);
  }
});

// GET /api/users/:idOrUsername   — profile + stats
router.get("/:key", optionalAuth, async (req, res, next) => {
  try {
    const { key } = req.params;
    const user = mongoose.isValidObjectId(key)
      ? await User.findById(key).select(PUBLIC_FIELDS)
      : await User.findOne({ username: key.toLowerCase() }).select(PUBLIC_FIELDS);
    if (!user) return res.status(404).json({ message: "User not found." });
    const postCount = await Post.countDocuments({ author: user._id });
    res.json({ user, postCount });
  } catch (err) {
    next(err);
  }
});

// PUT /api/users/me   — update own profile
router.put("/me", requireAuth, async (req, res, next) => {
  try {
    const updates = {};
    for (const f of ["name", "bio", "profilePic"]) {
      if (typeof req.body[f] === "string") updates[f] = req.body[f].trim();
    }
    const user = await User.findByIdAndUpdate(req.userId, updates, {
      new: true,
      runValidators: true,
    });
    res.json({ user: user.toPublic() });
  } catch (err) {
    next(err);
  }
});

// PUT /api/users/:id/follow   — toggle follow
router.put("/:id/follow", requireAuth, async (req, res, next) => {
  try {
    const targetId = req.params.id;
    if (targetId === req.userId) {
      return res.status(400).json({ message: "You can't follow yourself." });
    }
    const target = await User.findById(targetId);
    if (!target) return res.status(404).json({ message: "User not found." });

    const isFollowing = target.followers.some((id) => id.equals(req.userId));
    const op = isFollowing ? "$pull" : "$addToSet";
    await User.updateOne({ _id: targetId }, { [op]: { followers: req.userId } });
    const me = await User.findByIdAndUpdate(
      req.userId,
      { [op]: { following: targetId } },
      { new: true }
    );
    const updated = await User.findById(targetId).select("followers");
    res.json({
      following: !isFollowing,
      followersCount: updated.followers.length,
      me: me.toPublic(),
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
