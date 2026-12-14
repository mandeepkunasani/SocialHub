/**
 * SocialHub API
 * Made by Kunasani Mandeep — support: mandeepkunasani@gmail.com · +91 95734 62444
 */
require("dotenv").config();
const path = require("path");
const fs = require("fs");
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");
const multer = require("multer");
const site = require("./config/site");

for (const key of ["MONGO_URI", "JWT_SECRET"]) {
  if (!process.env[key]) {
    console.error(`Missing ${key} in backend/.env (see .env.example)`);
    process.exit(1);
  }
}

const app = express();

app.use(helmet({ crossOriginResourcePolicy: { policy: "cross-origin" } }));
app.use(
  cors({
    origin: (process.env.CLIENT_URL || "http://localhost:5173").split(",").map((s) => s.trim()),
  })
);
app.use(express.json({ limit: "1mb" }));

// Stop brute-force login / spam sign-ups
app.use(
  "/api/auth",
  rateLimit({ windowMs: 15 * 60 * 1000, limit: 50, standardHeaders: true, legacyHeaders: false })
);

// Routes
app.use("/api/auth", require("./routes/authRoutes"));
app.use("/api/users", require("./routes/userRoutes"));
app.use("/api/posts", require("./routes/postRoutes"));
app.use("/api/upload", require("./routes/uploadRoutes"));
app.use("/api/support", require("./routes/supportRoutes"));

const uploadsDir = path.join(__dirname, "uploads");
fs.mkdirSync(uploadsDir, { recursive: true });
app.use("/uploads", express.static(uploadsDir, { maxAge: "7d" }));

app.get("/api/health", (req, res) =>
  res.json({ status: "ok", app: site.appName, madeBy: site.author })
);

// Serve the built frontend in production (frontend/dist)
const dist = path.join(__dirname, "..", "frontend", "dist");
if (fs.existsSync(dist)) {
  app.use(express.static(dist));
  app.get(/^\/(?!api|uploads).*/, (req, res) => res.sendFile(path.join(dist, "index.html")));
}

// 404 for unknown API routes
app.use("/api", (req, res) => res.status(404).json({ message: "Route not found." }));

// Central error handler
// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  if (err instanceof multer.MulterError) {
    const msg = err.code === "LIMIT_FILE_SIZE" ? "Image must be 5 MB or smaller." : err.message;
    return res.status(400).json({ message: msg });
  }
  if (err.name === "ValidationError") {
    return res.status(400).json({ message: Object.values(err.errors)[0].message });
  }
  if (err.name === "CastError") return res.status(400).json({ message: "Invalid id." });
  if (err.code === 11000) return res.status(409).json({ message: "That value is already taken." });
  if (err.message?.startsWith("Only JPG")) return res.status(400).json({ message: err.message });
  console.error(err);
  res.status(500).json({
    message: `Something went wrong. Contact ${site.support.email} if it keeps happening.`,
  });
});

const PORT = process.env.PORT || 8000;

mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log(`MongoDB connected (${mongoose.connection.db.databaseName})`);
    app.listen(PORT, () => console.log(`${site.appName} API running on http://localhost:${PORT}`));
  })
  .catch((err) => {
    console.error("MongoDB connection failed:", err.message);
    process.exit(1);
  });

module.exports = app;
