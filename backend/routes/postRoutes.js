const express = require("express");
const Post = require("../models/Post");
const User = require("../models/User");
const { requireAuth, optionalAuth } = require("../middleware/auth");

const router = express.Router();
const AUTHOR = "name username profilePic";

const withPeople = (query) =>
  query.populate("author", AUTHOR).populate("comments.user", AUTHOR);

async function loadPost(id) {
  return withPeople(Post.findById(id));
}

// GET /api/posts?feed=all|following&author=<id>&page=1
router.get("/", optionalAuth, async (req, res, next) => {
  try {
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = 10;
    const filter = {};

    if (req.query.author) filter.author = req.query.author;
    else if (req.query.feed === "following" && req.userId) {
      const me = await User.findById(req.userId).select("following");
      filter.author = { $in: [...(me?.following || []), req.userId] };
    }

    const [posts, total] = await Promise.all([
      withPeople(Post.find(filter).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit)),
      Post.countDocuments(filter),
    ]);
    res.json({ posts, page, hasMore: page * limit < total });
  } catch (err) {
    next(err);
  }
});

// GET /api/posts/:id
router.get("/:id", optionalAuth, async (req, res, next) => {
  try {
    const post = await loadPost(req.params.id);
    if (!post) return res.status(404).json({ message: "Post not found." });
    res.json({ post });
  } catch (err) {
    next(err);
  }
});

// POST /api/posts
router.post("/", requireAuth, async (req, res, next) => {
  try {
    const content = (req.body.content || "").trim();
    const image = (req.body.image || "").trim();
    if (!content && !image) {
      return res.status(400).json({ message: "Write something or add a photo." });
    }
    const post = await Post.create({ author: req.userId, content, image });
    res.status(201).json({ post: await loadPost(post._id) });
  } catch (err) {
    next(err);
  }
});

// Owner check helper
async function ownPost(req, res) {
  const post = await Post.findById(req.params.id);
  if (!post) {
    res.status(404).json({ message: "Post not found." });
    return null;
  }
  if (!post.author.equals(req.userId)) {
    res.status(403).json({ message: "You can only change your own posts." });
    return null;
  }
  return post;
}

// PUT /api/posts/:id
router.put("/:id", requireAuth, async (req, res, next) => {
  try {
    const post = await ownPost(req, res);
    if (!post) return;
    const content = (req.body.content || "").trim();
    if (!content && !post.image) {
      return res.status(400).json({ message: "Post can't be empty." });
    }
    post.content = content;
    post.edited = true;
    await post.save();
    res.json({ post: await loadPost(post._id) });
  } catch (err) {
    next(err);
  }
});

// DELETE /api/posts/:id
router.delete("/:id", requireAuth, async (req, res, next) => {
  try {
    const post = await ownPost(req, res);
    if (!post) return;
    await post.deleteOne();
    res.json({ message: "Post deleted." });
  } catch (err) {
    next(err);
  }
});

// PUT /api/posts/:id/like   — toggle like (one per user)
router.put("/:id/like", requireAuth, async (req, res, next) => {
  try {
    const post = await Post.findById(req.params.id).select("likes");
    if (!post) return res.status(404).json({ message: "Post not found." });
    const liked = post.likes.some((id) => id.equals(req.userId));
    await Post.updateOne(
      { _id: post._id },
      { [liked ? "$pull" : "$addToSet"]: { likes: req.userId } }
    );
    const updated = await Post.findById(post._id).select("likes");
    res.json({ liked: !liked, likes: updated.likes });
  } catch (err) {
    next(err);
  }
});

// POST /api/posts/:id/comments
router.post("/:id/comments", requireAuth, async (req, res, next) => {
  try {
    const text = (req.body.text || "").trim();
    if (!text) return res.status(400).json({ message: "Comment can't be empty." });
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ message: "Post not found." });
    post.comments.push({ user: req.userId, text });
    await post.save();
    res.status(201).json({ post: await loadPost(post._id) });
  } catch (err) {
    next(err);
  }
});

// DELETE /api/posts/:id/comments/:commentId   — comment author or post owner
router.delete("/:id/comments/:commentId", requireAuth, async (req, res, next) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ message: "Post not found." });
    const comment = post.comments.id(req.params.commentId);
    if (!comment) return res.status(404).json({ message: "Comment not found." });
    if (!comment.user.equals(req.userId) && !post.author.equals(req.userId)) {
      return res.status(403).json({ message: "You can't delete this comment." });
    }
    comment.deleteOne();
    await post.save();
    res.json({ post: await loadPost(post._id) });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
