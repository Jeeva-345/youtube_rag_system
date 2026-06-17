/**
 * Express application setup.
 * Configures middleware, routes, and error handling.
 */

const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");
const errorHandler = require("./middleware/errorHandler");

// Route imports
const videoRoutes = require("./routes/videoRoutes");
const chatRoutes = require("./routes/chatRoutes");
const ragRoutes = require("./routes/ragRoutes");

const app = express();

// ── Security & Parsing ──────────────────────────────────────
app.use(helmet({ crossOriginResourcePolicy: { policy: "cross-origin" } }));
app.use(cors({
  origin: process.env.CLIENT_URL || "http://localhost:5173",
  credentials: true,
}));
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true }));

// ── Logging ─────────────────────────────────────────────────
app.use(morgan("dev"));

// ── API Routes ──────────────────────────────────────────────
app.use("/api/videos", videoRoutes);
app.use("/api/chat", chatRoutes);
app.use("/api/rag", ragRoutes);

// ── Health Check ────────────────────────────────────────────
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", service: "youtube-rag-server" });
});

// ── 404 Handler ─────────────────────────────────────────────
app.use((req, res) => {
  res.status(404).json({
    success: false,
    error: `Route not found: ${req.method} ${req.originalUrl}`,
  });
});

// ── Error Handler ───────────────────────────────────────────
app.use(errorHandler);

module.exports = app;
