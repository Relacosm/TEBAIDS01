/**
 * Custom Logging Middleware
 * Sends structured logs to the evaluation logging API.
 * Standard loggers (winston, morgan, etc.) are NOT used.
 */

const https = require("https");
const http = require("http");

const LOG_API_URL = "http://4.224.186.213/evaluation-service/logs";

// Valid enum values as per API spec
const VALID_STACKS = ["backend", "frontend"];
const VALID_LEVELS = ["info", "warn", "error"];
const VALID_PACKAGES = [
  // backend-only
  "controller", "db", "model", "route", "service",
  // frontend-only
  "api", "component", "hook", "page", "state", "style",
  // shared
  "auth", "config", "middleware", "utils",
];

/**
 * Core logger function — sends a log entry to the remote logging API.
 * @param {string} token   - Bearer access token
 * @param {string} stack   - "backend" | "frontend"
 * @param {string} level   - "info" | "warn" | "error"
 * @param {string} pkg     - One of the valid package names
 * @param {string} message - Human-readable log message
 * @returns {Promise<object>} API response
 */
async function sendLog(token, stack, level, pkg, message) {
  if (!VALID_STACKS.includes(stack)) {
    throw new Error(`Invalid stack "${stack}". Must be one of: ${VALID_STACKS.join(", ")}`);
  }
  if (!VALID_LEVELS.includes(level)) {
    throw new Error(`Invalid level "${level}". Must be one of: ${VALID_LEVELS.join(", ")}`);
  }
  if (!VALID_PACKAGES.includes(pkg)) {
    throw new Error(`Invalid package "${pkg}". Must be one of: ${VALID_PACKAGES.join(", ")}`);
  }

  const body = JSON.stringify({ stack, level, package: pkg, message });

  return new Promise((resolve, reject) => {
    const url = new URL(LOG_API_URL);
    const options = {
      hostname: url.hostname,
      port: url.port || 80,
      path: url.pathname,
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Content-Length": Buffer.byteLength(body),
        Authorization: `Bearer ${token}`,
      },
    };

    const protocol = url.protocol === "https:" ? https : http;
    const req = protocol.request(options, (res) => {
      let data = "";
      res.on("data", (chunk) => (data += chunk));
      res.on("end", () => {
        try {
          resolve(JSON.parse(data));
        } catch {
          resolve({ raw: data });
        }
      });
    });

    req.on("error", reject);
    req.write(body);
    req.end();
  });
}

/**
 * Creates a namespaced logger bound to a specific stack and package.
 * Usage:
 *   const logger = createLogger(token, "backend", "controller");
 *   await logger.info("Request received");
 *   await logger.error("Something broke");
 */
function createLogger(token, stack, pkg) {
  const log = (level) => (message) => sendLog(token, stack, level, pkg, message);
  return {
    info:  log("info"),
    warn:  log("warn"),
    error: log("error"),
    // Raw call for custom level
    log: (level, message) => sendLog(token, stack, level, pkg, message),
  };
}

/**
 * Express-compatible middleware factory.
 * Logs each incoming HTTP request as an "info" log.
 * Usage:
 *   app.use(requestLogger(token, "backend", "middleware"));
 */
function requestLogger(token, stack = "backend", pkg = "middleware") {
  return async (req, _res, next) => {
    const message = `[${req.method}] ${req.originalUrl || req.url}`;
    try {
      await sendLog(token, stack, "info", pkg, message);
    } catch (err) {
      // Swallow logging errors — never block the request pipeline
      console.error("[LogMiddleware] Failed to send log:", err.message);
    }
    next();
  };
}

module.exports = { sendLog, createLogger, requestLogger };
