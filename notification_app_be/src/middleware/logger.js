/**
 * logger.js — Backend-specific wrapper around the logging_middleware.
 * Provides named loggers for each backend package.
 */

const { createLogger, sendLog } = require("../../../logging_middleware/index");
const { getAuthToken } = require("../auth/tokenManager");

/**
 * Get a logger instance bound to a specific backend package.
 * Lazily fetches the token on first use.
 * @param {string} pkg - One of: controller, db, model, route, service, middleware, utils, auth, config
 */
function getLogger(pkg) {
  return {
    info: async (msg) => {
      try {
        const token = await getAuthToken();
        await sendLog(token, "backend", "info", pkg, msg);
      } catch (e) { console.error(`[Logger:${pkg}] info failed:`, e.message); }
    },
    warn: async (msg) => {
      try {
        const token = await getAuthToken();
        await sendLog(token, "backend", "warn", pkg, msg);
      } catch (e) { console.error(`[Logger:${pkg}] warn failed:`, e.message); }
    },
    error: async (msg) => {
      try {
        const token = await getAuthToken();
        await sendLog(token, "backend", "error", pkg, msg);
      } catch (e) { console.error(`[Logger:${pkg}] error failed:`, e.message); }
    },
  };
}

module.exports = { getLogger };
