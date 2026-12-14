const express = require("express");
const upload = require("../middleware/upload");
const { requireAuth } = require("../middleware/auth");

const router = express.Router();

// POST /api/upload   (form field: image)
router.post("/", requireAuth, upload.single("image"), (req, res) => {
  if (!req.file) return res.status(400).json({ message: "Choose an image to upload." });
  const base = process.env.PUBLIC_URL || `${req.protocol}://${req.get("host")}`;
  res.status(201).json({ imageUrl: `${base}/uploads/${req.file.filename}` });
});

module.exports = router;
