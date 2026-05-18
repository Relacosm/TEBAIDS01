/**
 * logger.ts — Frontend logging middleware
 * Sends logs to the evaluation logging API via the backend proxy.
 * No standard logging libraries used.
 */

const LOG_API = "http://4.224.186.213/evaluation-service/logs";

type Stack = "frontend";
type Level = "info" | "warn" | "error";
type FEPackage =
  | "api" | "component" | "hook" | "page" | "state" | "style"
  | "auth" | "config" | "middleware" | "utils";

async function sendLog(
  token: string,
  level: Level,
  pkg: FEPackage,
  message: string
): Promise<void> {
  try {
    await fetch(LOG_API, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ stack: "frontend" as Stack, level, package: pkg, message }),
    });
  } catch {
    // Swallow — never block UI for logging failures
  }
}

export function createFELogger(token: string, pkg: FEPackage) {
  return {
    info:  (msg: string) => sendLog(token, "info",  pkg, msg),
    warn:  (msg: string) => sendLog(token, "warn",  pkg, msg),
    error: (msg: string) => sendLog(token, "error", pkg, msg),
  };
}
