/**
 * Logging Middleware — Quick Test
 * Run: node test.js
 * Set your access token in the ACCESS_TOKEN variable below.
 */

const { createLogger, requestLogger } = require("./index");

const ACCESS_TOKEN = process.env.ACCESS_TOKEN || "YOUR_ACCESS_TOKEN_HERE";

async function main() {
  const logger = createLogger(ACCESS_TOKEN, "backend", "utils");

  console.log("Sending info log...");
  const r1 = await logger.info("Logging middleware initialised successfully");
  console.log("Response:", r1);

  console.log("Sending error log...");
  const r2 = await logger.error("Test error: simulated failure");
  console.log("Response:", r2);

  console.log("Sending warn log...");
  const r3 = await logger.warn("Test warning: rate limit approaching");
  console.log("Response:", r3);
}

main().catch(console.error);
