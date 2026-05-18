/**
 * requestLogger.js — Express middleware that logs every HTTP request.
 */

const { getLogger } = require("./logger");
const log = getLogger("middleware");

async function requestLogger(req, _res, next) {
  await log.info(`[${req.method}] ${req.originalUrl}`);
  next();
}

module.exports = { requestLogger };
