/**
 * index.js — Entry point for the Campus Notification System backend.
 * Starts an Express server on PORT (default 5000).
 */

require("dotenv").config();
const express = require("express");
const cors = require("cors");
const { requestLogger } = require("./middleware/requestLogger");
const notificationRoutes = require("./route/notificationRoutes");
const { getLogger } = require("./middleware/logger");

const app = express();
const PORT = process.env.PORT || 5000;
const log = getLogger("config");

// ── Global Middleware ──────────────────────────────────────────────────────────
app.use(cors({
  origin: "http://localhost:3000",
  methods: ["GET", "PATCH", "POST"],
}));
app.use(express.json());
app.use(requestLogger);

// ── Routes ─────────────────────────────────────────────────────────────────────
app.use("/api/notifications", notificationRoutes);

// ── Health Check ───────────────────────────────────────────────────────────────
app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});

// ── 404 Handler ────────────────────────────────────────────────────────────────
app.use((_req, res) => {
  res.status(404).json({ success: false, error: "Route not found" });
});

// ── Global Error Handler ───────────────────────────────────────────────────────
app.use((err, _req, res, _next) => {
  log.error(`Unhandled error: ${err.message}`);
  res.status(500).json({ success: false, error: "Internal server error" });
});

// ── Start ──────────────────────────────────────────────────────────────────────
app.listen(PORT, async () => {
  await log.info(`Backend server started on port ${PORT}`);
  console.log(`Server running at http://localhost:${PORT}`);
});
